import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
	formatTodos,
	initialTodoState,
	mainModeInstructions,
	parseTodoState,
	reduceTodos,
	restoreMode,
	type TodoState,
} from "./state.ts";

const MODE_ENTRY = "main-workflow-mode";
const TODO_TOOL = "pstack_todo";
const skillPath = resolve(dirname(fileURLToPath(import.meta.url)), "../../skills/main-workflow/SKILL.md");

export default function mainWorkflow(pi: ExtensionAPI) {
	let enabled = true;
	let todoState = initialTodoState();

	const restore = (ctx: ExtensionContext) => {
		enabled = restoreMode(ctx.sessionManager.getBranch());
		todoState = initialTodoState();
		for (const entry of ctx.sessionManager.getBranch()) {
			if (entry.type !== "message" || entry.message.role !== "toolResult" || entry.message.toolName !== TODO_TOOL) continue;
			const restored = parseTodoState(entry.message.details);
			if (restored) todoState = restored;
		}
		if (ctx.mode === "tui") ctx.ui.setStatus("main-workflow", enabled ? "workflow: main" : undefined);
	};

	pi.on("session_start", async (_event, ctx) => restore(ctx));
	pi.on("session_tree", async (_event, ctx) => restore(ctx));

	pi.on("before_agent_start", (event) => {
		if (enabled) {
			event.systemPromptOptions.sections.main_workflow = mainModeInstructions(skillPath);
		} else {
			delete event.systemPromptOptions.sections.main_workflow;
		}
	});

	pi.registerCommand("main-workflow", {
		description: "Show or change the default main workflow. Usage: /main-workflow [status|on|off]",
		handler: async (args, ctx) => {
			const action = args.trim().toLowerCase() || "status";
			if (action === "on" || action === "off") {
				enabled = action === "on";
				pi.appendEntry(MODE_ENTRY, { enabled });
				ctx.ui.setStatus("main-workflow", enabled ? "workflow: main" : undefined);
			} else if (action !== "status") {
				ctx.ui.notify("Usage: /main-workflow [status|on|off]", "error");
				return;
			}
			ctx.ui.notify(`Main workflow is ${enabled ? "enabled" : "disabled"}.`, "info");
		},
	});

	pi.registerTool({
		name: TODO_TOOL,
		label: "Workflow checklist",
		description: "Maintain the current workflow playbook checklist. Use set for playbook steps, add for one step, toggle to change completion, list to inspect, or clear at handoff.",
		promptSnippet: "Track the active workflow playbook and its verification steps",
		promptGuidelines: ["Use pstack_todo for substantive tasks instead of an untracked mental checklist."],
		executionMode: "sequential",
		parameters: Type.Object({
			action: Type.Union([
				Type.Literal("list"),
				Type.Literal("set"),
				Type.Literal("add"),
				Type.Literal("toggle"),
				Type.Literal("clear"),
			]),
			items: Type.Optional(Type.Array(Type.String(), { description: "Complete ordered checklist for set" })),
			text: Type.Optional(Type.String({ description: "One checklist item for add" })),
			id: Type.Optional(Type.Number({ description: "Checklist item number for toggle" })),
		}),
		async execute(_toolCallId, params) {
			const result = reduceTodos(todoState, params);
			todoState = result.state;
			return {
				content: [{ type: "text", text: result.error ?? formatTodos(todoState) }],
				details: { state: todoState, error: result.error },
				isError: result.error !== undefined,
			};
		},
	});
}
