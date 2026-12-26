import type { Usage } from "@earendil-works/pi-ai";

export const GOAL_ENTRY = "goal-state";

export type GoalStatus = "active" | "paused" | "blocked" | "complete" | "budget_limited";
export type GoalRunKind = "user" | "continuation" | "budget";

export interface GoalState {
	id: string;
	objective: string;
	status: GoalStatus;
	tokenBudget: number | null;
	tokensUsed: number;
	continuationCount: number;
	continuationDeferred: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface GoalEnvelope {
	version: 1;
	goal: GoalState | null;
}

export type GoalCommand =
	| { type: "status" }
	| { type: "start"; objective: string; tokenBudget: number | null }
	| { type: "pause" }
	| { type: "resume" }
	| { type: "clear" }
	| { type: "budget"; tokenBudget: number | null };

export interface GoalBoundaryInput {
	outcome: "completed" | "aborted" | "error";
	hasPendingMessages: boolean;
	runKind: GoalRunKind;
	runGoalId?: string;
	toolCallCount: number;
	now: string;
}

export interface GoalBoundaryResult {
	action: "continue" | "defer" | "budget_limit" | "none";
	goal: GoalState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function isNonNegativeInteger(value: unknown): value is number {
	return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isTimestamp(value: unknown): value is string {
	return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isGoalStatus(value: unknown): value is GoalStatus {
	return ["active", "paused", "blocked", "complete", "budget_limited"].includes(String(value));
}

function parseBudget(value: unknown): number | null {
	if (value === null) return null;
	if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
		throw new Error("Goal token budget must be a positive integer or null.");
	}
	return value;
}

function parseBudgetText(value: string): number {
	if (!/^[1-9][0-9]*$/.test(value)) throw new Error("Goal budget must be a positive integer.");
	const budget = Number(value);
	if (!Number.isSafeInteger(budget)) throw new Error("Goal budget must be a safe positive integer.");
	return budget;
}

export function createGoal(objective: string, tokenBudget: number | null, id: string, now: string): GoalState {
	const trimmed = objective.trim();
	if (!trimmed) throw new Error("A goal objective is required.");
	if (!id.trim()) throw new Error("A goal id is required.");
	if (!isTimestamp(now)) throw new Error("A valid goal timestamp is required.");
	return {
		id,
		objective: trimmed,
		status: "active",
		tokenBudget: parseBudget(tokenBudget),
		tokensUsed: 0,
		continuationCount: 0,
		continuationDeferred: false,
		createdAt: now,
		updatedAt: now,
	};
}

export function parseGoalCommand(args: string): GoalCommand {
	const input = args.trim();
	if (!input || input === "status") return { type: "status" };
	if (input === "pause" || input === "resume" || input === "clear") return { type: input };
	if (input === "budget" || input === "--budget" || input === "--budget=") {
		throw new Error("Goal budget must be a positive integer.");
	}
	if (input === "budget none") return { type: "budget", tokenBudget: null };
	if (input.startsWith("budget ")) {
		return { type: "budget", tokenBudget: parseBudgetText(input.slice("budget ".length).trim()) };
	}
	const budgetMatch = input.match(/^--budget(?:=|\s+)([^\s]+)(?:\s+([\s\S]+))?$/);
	if (budgetMatch) {
		const tokenBudget = parseBudgetText(budgetMatch[1] ?? "");
		const objective = budgetMatch[2]?.trim() ?? "";
		if (!objective) throw new Error("A goal objective is required after --budget.");
		return { type: "start", objective, tokenBudget };
	}
	return { type: "start", objective: input, tokenBudget: null };
}

export function setGoalStatus(goal: GoalState, status: GoalStatus, now: string): GoalState {
	return {
		...goal,
		status,
		continuationDeferred: status === "active" ? false : goal.continuationDeferred,
		updatedAt: now,
	};
}

export function setTokenBudget(goal: GoalState, tokenBudget: number | null, now: string): GoalState {
	return { ...goal, tokenBudget: parseBudget(tokenBudget), updatedAt: now };
}

export function addGoalUsage(goal: GoalState, usage: Usage, now: string): GoalState {
	const delta = [usage.input, usage.output, usage.cacheWrite]
		.map((value) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0)
		.reduce((total, value) => total + value, 0);
	return { ...goal, tokensUsed: goal.tokensUsed + delta, updatedAt: now };
}

export function remainingTokens(goal: GoalState): number | undefined {
	if (goal.tokenBudget === null) return undefined;
	return Math.max(0, goal.tokenBudget - goal.tokensUsed);
}

export function isBudgetExceeded(goal: GoalState): boolean {
	return goal.tokenBudget !== null && goal.tokensUsed >= goal.tokenBudget;
}

export function evaluateGoalBoundary(goal: GoalState, input: GoalBoundaryInput): GoalBoundaryResult {
	if (input.outcome !== "completed" || input.hasPendingMessages || goal.status !== "active") {
		return { action: "none", goal };
	}
	if (isBudgetExceeded(goal)) {
		return { action: "budget_limit", goal: setGoalStatus(goal, "budget_limited", input.now) };
	}
	if (input.runKind === "continuation" && input.runGoalId === goal.id && input.toolCallCount === 0) {
		return {
			action: "defer",
			goal: { ...goal, continuationDeferred: true, updatedAt: input.now },
		};
	}
	return {
		action: "continue",
		goal: {
			...goal,
			continuationCount: goal.continuationCount + 1,
			continuationDeferred: false,
			updatedAt: input.now,
		},
	};
}

function parseGoal(value: unknown): GoalState | undefined {
	if (!isRecord(value)) return undefined;
	if (typeof value.id !== "string" || !value.id.trim()) return undefined;
	if (typeof value.objective !== "string" || !value.objective.trim()) return undefined;
	if (!isGoalStatus(value.status)) return undefined;
	if (value.tokenBudget !== null && (!isNonNegativeInteger(value.tokenBudget) || value.tokenBudget <= 0)) return undefined;
	if (!isNonNegativeInteger(value.tokensUsed)) return undefined;
	if (!isNonNegativeInteger(value.continuationCount)) return undefined;
	if (typeof value.continuationDeferred !== "boolean") return undefined;
	if (!isTimestamp(value.createdAt) || !isTimestamp(value.updatedAt)) return undefined;
	return {
		id: value.id,
		objective: value.objective,
		status: value.status,
		tokenBudget: value.tokenBudget,
		tokensUsed: value.tokensUsed,
		continuationCount: value.continuationCount,
		continuationDeferred: value.continuationDeferred,
		createdAt: value.createdAt,
		updatedAt: value.updatedAt,
	};
}

export function restoreGoal(entries: readonly unknown[]): GoalState | undefined {
	for (let index = entries.length - 1; index >= 0; index -= 1) {
		const entry = entries[index];
		if (!isRecord(entry) || entry.type !== "custom" || entry.customType !== GOAL_ENTRY) continue;
		if (!isRecord(entry.data) || entry.data.version !== 1 || !("goal" in entry.data)) continue;
		if (entry.data.goal === null) return undefined;
		const restored = parseGoal(entry.data.goal);
		if (restored) return restored;
	}
	return undefined;
}

export function formatGoalStatus(goal: GoalState): string {
	const budget = goal.tokenBudget === null ? `${goal.tokensUsed} tokens` : `${goal.tokensUsed}/${goal.tokenBudget} tokens`;
	const deferral = goal.continuationDeferred ? "; continuation deferred" : "";
	return [
		`Goal ${goal.status}: ${goal.objective}`,
		`${budget}; ${goal.continuationCount} automatic continuations${deferral}`,
	].join("\n");
}

function budgetLines(goal: GoalState): string {
	return [
		`Tokens used: ${goal.tokensUsed}`,
		`Token budget: ${goal.tokenBudget ?? "none"}`,
		`Tokens remaining: ${remainingTokens(goal) ?? "unbounded"}`,
	].join("\n");
}

export function buildGoalSystemPrompt(goal: GoalState): string {
	return [
		"<active_goal>",
		"Continue working toward this user-defined objective across turns:",
		goal.objective,
		"",
		budgetLines(goal),
		"",
		"Use the current worktree and external state as authoritative evidence.",
		"Make concrete progress. Do not narrow the objective or claim completion from intent or partial progress.",
		"Before completion, audit every requirement against current files, command output, tests, artifacts, or runtime behavior.",
		"Call update_goal with status complete only after current evidence proves every requirement.",
		"Call update_goal with status blocked only when the same genuine blocker repeats for at least three consecutive goal turns.",
		"Do not mark the goal blocked for difficulty, slow work, uncertainty, or a first-time blocker.",
		"Do not pause, resume, or clear the goal through tools. Those controls belong to the user.",
		"Use get_goal to retrieve the full objective when needed.",
		"</active_goal>",
	].join("\n");
}

export function buildContinuationPrompt(goal: GoalState): string {
	return [
		"Continue working toward the active goal. Ending this turn does not shrink the objective.",
		"",
		"<goal_objective>",
		goal.objective,
		"</goal_objective>",
		"",
		budgetLines(goal),
		"",
		"Inspect current authoritative state before relying on earlier context.",
		"Classify the previous goal turn as progress, a verified wait, or no progress. Take the next safe action.",
		"A verified wait must confirm a specific live process, session, job, or tool handle.",
		"Audit every requirement before completion. Use update_goal only after proof of completion or the blocked threshold.",
		"The blocked threshold is three consecutive goal turns with the same genuine blocker.",
		"Leave the goal active when evidence is incomplete or work remains.",
	].join("\n");
}

export function buildBudgetPrompt(goal: GoalState): string {
	return [
		"The active goal reached its token budget.",
		"",
		"<goal_objective>",
		goal.objective,
		"</goal_objective>",
		"",
		budgetLines(goal),
		"",
		"The goal is budget_limited. Do not start new substantive work.",
		"Summarize verified progress, remaining work or blockers, and the next useful step.",
		"Do not mark the goal complete unless current evidence already proves completion.",
	].join("\n");
}
