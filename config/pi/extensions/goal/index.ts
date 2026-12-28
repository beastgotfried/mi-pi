import { randomUUID } from "node:crypto";
import type { AssistantMessage } from "@earendil-works/pi-ai";
import type {
	ExtensionAPI,
	ExtensionContext,
	SessionBoundaryDraft,
} from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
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
	restoreGoal,
	setGoalStatus,
	setTokenBudget,
	type GoalEnvelope,
	type GoalRunKind,
	type GoalState,
} from "./state.ts";

const CONTINUATION_MESSAGE = "goal-continuation";
const BUDGET_MESSAGE = "goal-budget-limit";

function timestamp(): string {
	return new Date().toISOString();
}

function envelope(goal: GoalState | null): GoalEnvelope {
	return { version: 1, goal };
}

export default function goalExtension(pi: ExtensionAPI) {
	let goal: GoalState | undefined;
	let runKind: GoalRunKind = "user";
	let runGoalId: string | undefined;
	let runToolCallCount = 0;
	let pendingRunKind: GoalRunKind | undefined;
	let lastRunErrored = false;

	function updateStatus(ctx: ExtensionContext): void {
		if (!goal) {
			ctx.ui.setStatus("goal", undefined);
			return;
		}
		const budget = goal.tokenBudget === null ? `${goal.tokensUsed}` : `${goal.tokensUsed}/${goal.tokenBudget}`;
		const deferred = goal.continuationDeferred ? " deferred" : "";
		ctx.ui.setStatus("goal", `goal:${goal.status} ${budget}${deferred}`);
	}

	function persist(ctx: ExtensionContext): void {
		pi.appendEntry(GOAL_ENTRY, envelope(goal ?? null));
		updateStatus(ctx);
	}

	function stateEntry(value: GoalState): SessionBoundaryDraft {
		return { type: "custom", customType: GOAL_ENTRY, data: envelope(value) };
	}

	function messageEntry(customType: string, content: string): SessionBoundaryDraft {
		return { type: "custom_message", customType, content, display: false };
	}

	function sendContinuation(): void {
		if (!goal || goal.status !== "active") return;
		pendingRunKind = "continuation";
		pi.sendMessage({
			customType: CONTINUATION_MESSAGE,
			content: buildContinuationPrompt(goal),
			display: false,
		}, { triggerTurn: true });
	}

	function restore(ctx: ExtensionContext): void {
		goal = restoreGoal(ctx.sessionManager.getBranch());
		runKind = "user";
		runGoalId = undefined;
		runToolCallCount = 0;
		pendingRunKind = undefined;
		lastRunErrored = false;
		updateStatus(ctx);
	}

	pi.on("session_start", (_event, ctx) => {
		restore(ctx);
		if (goal?.status === "active" && !goal.continuationDeferred) sendContinuation();
	});
	pi.on("session_tree", (_event, ctx) => restore(ctx));

	pi.on("before_agent_start", (event) => {
		runKind = pendingRunKind ?? "user";
		pendingRunKind = undefined;
		runGoalId = goal?.id;
		runToolCallCount = 0;
		if (goal?.status === "active") {
			event.systemPromptOptions.sections.goal = buildGoalSystemPrompt(goal);
		} else if (goal?.status === "budget_limited") {
			event.systemPromptOptions.sections.goal = buildBudgetPrompt(goal);
		} else {
			delete event.systemPromptOptions.sections.goal;
		}
	});

	pi.on("agent_start", () => {
		if (!pendingRunKind) return;
		runKind = pendingRunKind;
		pendingRunKind = undefined;
		runGoalId = goal?.id;
		runToolCallCount = 0;
	});

	pi.on("tool_execution_end", (event) => {
		if (runGoalId !== goal?.id) return;
		if (event.toolName !== "get_goal" && event.toolName !== "update_goal") runToolCallCount += 1;
	});

	pi.on("message_end", (event, ctx) => {
		if (event.message.role !== "assistant" || runGoalId !== goal?.id || !goal) return;
		goal = addGoalUsage(goal, event.message.usage, timestamp());
		persist(ctx);
	});

	pi.on("tool_result", (event, ctx) => {
		if (!event.usage || runGoalId !== goal?.id || !goal) return;
		goal = addGoalUsage(goal, event.usage, timestamp());
		persist(ctx);
	});

	pi.on("turn_end", (event) => {
		if (!goal || goal.status !== "active" || runGoalId !== goal.id) return;
		if (event.outcome !== "completed" || !isBudgetExceeded(goal)) return;
		goal = setGoalStatus(goal, "budget_limited", timestamp());
		pendingRunKind = "budget";
		return {
			entries: [
				...event.entries,
				stateEntry(goal),
				messageEntry(BUDGET_MESSAGE, buildBudgetPrompt(goal)),
			],
			continue: true,
		};
	});

	pi.on("agent_end", (event) => {
		const lastAssistant = [...event.messages].reverse().find((message): message is AssistantMessage => message.role === "assistant");
		lastRunErrored = lastAssistant?.stopReason === "error";
	});

	pi.on("agent_before_settle", (event, ctx) => {
		if (!goal) return;
		const result = evaluateGoalBoundary(goal, {
			outcome: event.outcome,
			hasPendingMessages: ctx.hasPendingMessages(),
			runKind,
			runGoalId,
			toolCallCount: runToolCallCount,
			now: timestamp(),
		});
		if (result.action === "none") return;

		goal = result.goal;
		updateStatus(ctx);
		const entries = [...event.entries, stateEntry(goal)];
		if (result.action === "defer") {
			ctx.ui.notify("Goal continuation deferred after a tool-free turn. Use /goal resume to continue.", "warning");
			return { entries };
		}

		const isBudgetStop = result.action === "budget_limit";
		pendingRunKind = isBudgetStop ? "budget" : "continuation";
		entries.push(messageEntry(
			isBudgetStop ? BUDGET_MESSAGE : CONTINUATION_MESSAGE,
			isBudgetStop ? buildBudgetPrompt(goal) : buildContinuationPrompt(goal),
		));
		return { entries, continue: true };
	});

	pi.on("agent_settled", (event, ctx) => {
		if (goal?.status === "active" && (event.aborted || lastRunErrored)) {
			goal = setGoalStatus(goal, event.aborted ? "paused" : "blocked", timestamp());
			persist(ctx);
			ctx.ui.notify(event.aborted ? "Goal paused after interruption." : "Goal blocked after a provider error.", "warning");
		}
		runGoalId = undefined;
		runToolCallCount = 0;
		pendingRunKind = undefined;
	});

	pi.registerCommand("goal", {
		description: "Run a persistent session goal. Usage: /goal [--budget N] <objective> | status | pause | resume | clear | budget N|none",
		handler: async (args, ctx) => {
			let command: ReturnType<typeof parseGoalCommand>;
			try {
				command = parseGoalCommand(args);
			} catch (error) {
				ctx.ui.notify(error instanceof Error ? error.message : String(error), "error");
				return;
			}

			switch (command.type) {
				case "status":
					ctx.ui.notify(goal ? formatGoalStatus(goal) : "No goal is set. Use /goal <objective>.", "info");
					return;
				case "start": {
					if (goal) {
						ctx.ui.notify("A goal already exists. Use /goal clear before starting another goal.", "error");
						return;
					}
					try {
						goal = createGoal(command.objective, command.tokenBudget, randomUUID(), timestamp());
					} catch (error) {
						ctx.ui.notify(error instanceof Error ? error.message : String(error), "error");
						return;
					}
					persist(ctx);
					ctx.ui.notify("Goal active. Pi will continue until completion, a stop condition, or interruption.", "info");
					if (ctx.isIdle()) {
						pi.sendUserMessage(goal.objective);
					} else {
						pi.sendUserMessage(goal.objective, { deliverAs: "followUp" });
					}
					return;
				}
				case "pause": {
					if (!goal) {
						ctx.ui.notify("No goal is set.", "error");
						return;
					}
					if (goal.status !== "active") {
						ctx.ui.notify(`Goal is ${goal.status}. Only an active goal can pause.`, "warning");
						return;
					}
					goal = setGoalStatus(goal, "paused", timestamp());
					persist(ctx);
					ctx.ui.notify("Goal paused.", "info");
					return;
				}
				case "resume": {
					if (!goal) {
						ctx.ui.notify("No goal is set.", "error");
						return;
					}
					if (goal.status === "complete") {
						ctx.ui.notify("A complete goal cannot resume. Clear it before starting another goal.", "warning");
						return;
					}
					if (goal.status === "budget_limited") {
						ctx.ui.notify("Set a larger budget with /goal budget N, or remove it with /goal budget none.", "warning");
						return;
					}
					goal = setGoalStatus(goal, "active", timestamp());
					persist(ctx);
					ctx.ui.notify("Goal active.", "info");
					if (ctx.isIdle()) sendContinuation();
					return;
				}
				case "clear":
					goal = undefined;
					persist(ctx);
					ctx.ui.notify("Goal cleared.", "info");
					return;
				case "budget": {
					if (!goal) {
						ctx.ui.notify("No goal is set.", "error");
						return;
					}
					try {
						goal = setTokenBudget(goal, command.tokenBudget, timestamp());
					} catch (error) {
						ctx.ui.notify(error instanceof Error ? error.message : String(error), "error");
						return;
					}
					persist(ctx);
					const resumeHint = goal.status === "budget_limited" && !isBudgetExceeded(goal)
						? " Use /goal resume to continue."
						: "";
					ctx.ui.notify(`Goal budget updated.${resumeHint}`, "info");
					return;
				}
			}
		},
	});

	pi.registerTool({
		name: "get_goal",
		label: "Get goal",
		description: "Return the current session goal, lifecycle status, token usage, and continuation state.",
		promptSnippet: "Inspect the active session goal",
		parameters: Type.Object({}),
		async execute() {
			return {
				content: [{ type: "text", text: goal ? formatGoalStatus(goal) : "No goal is set." }],
				details: { goal: goal ?? null },
			};
		},
	});

	pi.registerTool({
		name: "update_goal",
		label: "Update goal",
		description: "Mark the active goal complete after an evidence audit, or blocked after three consecutive turns with the same genuine blocker.",
		promptSnippet: "Complete or block the active session goal after its audit passes",
		promptGuidelines: [
			"Use update_goal only after the active goal completion audit or three-turn blocked audit passes.",
		],
		executionMode: "sequential",
		parameters: Type.Object({
			status: Type.Union([Type.Literal("complete"), Type.Literal("blocked")]),
		}),
		async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
			if (!goal || (goal.status !== "active" && goal.status !== "budget_limited")) {
				return {
					content: [{ type: "text", text: "No active goal can be updated." }],
					details: { goal: goal ?? null },
					isError: true,
				};
			}
			goal = setGoalStatus(goal, params.status, timestamp());
			persist(ctx);
			return {
				content: [{ type: "text", text: `Goal ${goal.status}. ${formatGoalStatus(goal)}` }],
				details: { goal },
			};
		},
	});
}
