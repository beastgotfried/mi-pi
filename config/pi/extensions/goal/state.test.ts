import assert from "node:assert/strict";
import test from "node:test";
import {
	addGoalUsage,
	buildBudgetPrompt,
	buildContinuationPrompt,
	buildGoalSystemPrompt,
	createGoal,
	evaluateGoalBoundary,
	formatGoalStatus,
	GOAL_ENTRY,
	isBudgetExceeded,
	parseGoalCommand,
	remainingTokens,
	restoreGoal,
	setGoalStatus,
	setTokenBudget,
	type GoalState,
} from "./state.ts";

const NOW = "2026-12-18T00:00:00.000Z";
const LATER = "2026-12-18T00:01:00.000Z";

function goal(overrides: Partial<GoalState> = {}): GoalState {
	return {
		...createGoal("Finish the migration and prove parity", null, "goal-1", NOW),
		...overrides,
	};
}

test("Goal commands preserve objectives and parse lifecycle controls", () => {
	assert.deepEqual(parseGoalCommand(""), { type: "status" });
	assert.deepEqual(parseGoalCommand("status"), { type: "status" });
	assert.deepEqual(parseGoalCommand("pause"), { type: "pause" });
	assert.deepEqual(parseGoalCommand("resume"), { type: "resume" });
	assert.deepEqual(parseGoalCommand("clear"), { type: "clear" });
	assert.deepEqual(parseGoalCommand("budget none"), { type: "budget", tokenBudget: null });
	assert.deepEqual(parseGoalCommand("budget 25000"), { type: "budget", tokenBudget: 25000 });
	assert.deepEqual(parseGoalCommand("Finish every migration gate"), {
		type: "start",
		objective: "Finish every migration gate",
		tokenBudget: null,
	});
	assert.deepEqual(parseGoalCommand("--budget 50000 Finish every migration gate"), {
		type: "start",
		objective: "Finish every migration gate",
		tokenBudget: 50000,
	});
	assert.deepEqual(parseGoalCommand("--budget=50000 Finish every migration gate"), {
		type: "start",
		objective: "Finish every migration gate",
		tokenBudget: 50000,
	});
	assert.throws(() => parseGoalCommand("budget"), /positive integer|budget/i);
	assert.throws(() => parseGoalCommand("--budget"), /positive integer|budget/i);
	assert.throws(() => parseGoalCommand("budget zero"), /positive integer/);
	assert.throws(() => parseGoalCommand("--budget 10"), /objective/);
});

test("Goal state persists on the active branch and clear survives restoration", () => {
	const active = createGoal("Prove the real behavior", 1000, "goal-1", NOW);
	const paused = setGoalStatus(active, "paused", LATER);
	const resumed = setGoalStatus(paused, "active", LATER);
	assert.equal(resumed.status, "active");
	assert.equal(resumed.continuationDeferred, false);
	assert.deepEqual(restoreGoal([
		{ type: "custom", customType: GOAL_ENTRY, data: { version: 1, goal: active } },
		{ type: "custom", customType: GOAL_ENTRY, data: { version: 1, goal: paused } },
	]), paused);
	assert.equal(restoreGoal([
		{ type: "custom", customType: GOAL_ENTRY, data: { version: 1, goal: active } },
		{ type: "custom", customType: GOAL_ENTRY, data: { version: 1, goal: null } },
	]), undefined);
	assert.equal(restoreGoal([{ type: "custom", customType: "other", data: { version: 1, goal: active } }]), undefined);
});

test("Invalid persisted goals and budgets are rejected at the boundary", () => {
	assert.throws(() => createGoal("  ", null, "goal-1", NOW), /objective/);
	assert.throws(() => createGoal("Work", 0, "goal-1", NOW), /positive/);
	assert.equal(restoreGoal([
		{ type: "custom", customType: GOAL_ENTRY, data: { version: 1, goal: { ...goal(), tokensUsed: -1 } } },
	]), undefined);
	assert.equal(restoreGoal([
		{ type: "custom", customType: GOAL_ENTRY, data: { version: 1, goal: { ...goal(), status: "running" } } },
	]), undefined);
});

test("Token accounting excludes cache reads and clamps remaining budget", () => {
	const used = addGoalUsage(goal({ tokenBudget: 100 }), {
		input: 20,
		output: 30,
		cacheRead: 900,
		cacheWrite: 10,
		totalTokens: 960,
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
	}, LATER);
	assert.equal(used.tokensUsed, 60);
	assert.equal(remainingTokens(used), 40);
	assert.equal(isBudgetExceeded(used), false);
	const exhausted = addGoalUsage(used, {
		input: 0,
		output: 50,
		cacheRead: 0,
		cacheWrite: 0,
		totalTokens: 50,
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
	}, LATER);
	assert.equal(exhausted.tokensUsed, 110);
	assert.equal(remainingTokens(exhausted), 0);
	assert.equal(isBudgetExceeded(exhausted), true);
	assert.equal(remainingTokens(setTokenBudget(exhausted, null, LATER)), undefined);
});

test("Only active goals continue from clean, unqueued boundaries", () => {
	const active = goal();
	const continued = evaluateGoalBoundary(active, {
		outcome: "completed",
		hasPendingMessages: false,
		runKind: "user",
		runGoalId: active.id,
		toolCallCount: 0,
		now: LATER,
	});
	assert.equal(continued.action, "continue");
	assert.equal(continued.goal.continuationCount, 1);
	assert.equal(continued.goal.continuationDeferred, false);

	for (const status of ["paused", "blocked", "complete", "budget_limited"] as const) {
		assert.equal(evaluateGoalBoundary(goal({ status }), {
			outcome: "completed",
			hasPendingMessages: false,
			runKind: "user",
			runGoalId: "goal-1",
			toolCallCount: 1,
			now: LATER,
		}).action, "none");
	}
	assert.equal(evaluateGoalBoundary(active, {
		outcome: "completed",
		hasPendingMessages: true,
		runKind: "user",
		runGoalId: active.id,
		toolCallCount: 1,
		now: LATER,
	}).action, "none");
	assert.equal(evaluateGoalBoundary(active, {
		outcome: "error",
		hasPendingMessages: false,
		runKind: "user",
		runGoalId: active.id,
		toolCallCount: 1,
		now: LATER,
	}).action, "none");
});

test("A tool-free continuation defers the next automatic turn", () => {
	const active = goal({ continuationCount: 1 });
	const result = evaluateGoalBoundary(active, {
		outcome: "completed",
		hasPendingMessages: false,
		runKind: "continuation",
		runGoalId: active.id,
		toolCallCount: 0,
		now: LATER,
	});
	assert.equal(result.action, "defer");
	assert.equal(result.goal.status, "active");
	assert.equal(result.goal.continuationDeferred, true);
	assert.equal(result.goal.continuationCount, 1);
	const resumed = setGoalStatus(result.goal, "active", LATER);
	assert.equal(resumed.continuationDeferred, false);
});

test("Tool activity permits another continuation and exhaustion selects budget stop", () => {
	const active = goal({ continuationCount: 1 });
	assert.equal(evaluateGoalBoundary(active, {
		outcome: "completed",
		hasPendingMessages: false,
		runKind: "continuation",
		runGoalId: active.id,
		toolCallCount: 1,
		now: LATER,
	}).action, "continue");
	const exhausted = goal({ tokenBudget: 50, tokensUsed: 50 });
	const result = evaluateGoalBoundary(exhausted, {
		outcome: "completed",
		hasPendingMessages: false,
		runKind: "continuation",
		runGoalId: exhausted.id,
		toolCallCount: 1,
		now: LATER,
	});
	assert.equal(result.action, "budget_limit");
	assert.equal(result.goal.status, "budget_limited");
});

test("Prompts keep the objective, evidence audit, blocked audit, and budget visible", () => {
	const active = goal({ tokenBudget: 100, tokensUsed: 25 });
	const system = buildGoalSystemPrompt(active);
	const continuation = buildContinuationPrompt(active);
	const budget = buildBudgetPrompt(active);
	assert.match(system, /Finish the migration and prove parity/);
	assert.match(system, /update_goal/);
	assert.match(system, /three consecutive/i);
	assert.match(continuation, /Tokens used: 25/);
	assert.match(continuation, /Tokens remaining: 75/);
	assert.match(continuation, /current authoritative state/i);
	assert.match(budget, /do not start new substantive work/i);
	assert.match(formatGoalStatus(active), /25\/100 tokens/);
});
