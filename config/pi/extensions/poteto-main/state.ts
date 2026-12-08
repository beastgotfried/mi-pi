export interface TodoItem {
	id: number;
	text: string;
	done: boolean;
}

export interface TodoState {
	todos: TodoItem[];
	nextId: number;
}

export interface TodoAction {
	action: "list" | "set" | "add" | "toggle" | "clear";
	items?: string[];
	text?: string;
	id?: number;
}

export interface TodoUpdate {
	state: TodoState;
	error?: string;
}

export function initialTodoState(): TodoState {
	return { todos: [], nextId: 1 };
}

export function reduceTodos(state: TodoState, action: TodoAction): TodoUpdate {
	switch (action.action) {
		case "list":
			return { state };
		case "set": {
			const todos = (action.items ?? []).filter((text) => text.trim()).map((text, index) => ({
				id: index + 1,
				text: text.trim(),
				done: false,
			}));
			return { state: { todos, nextId: todos.length + 1 } };
		}
		case "add": {
			const text = action.text?.trim();
			if (!text) return { state, error: "Text is required for add." };
			const todos = [...state.todos, { id: state.nextId, text, done: false }];
			return { state: { todos, nextId: state.nextId + 1 } };
		}
		case "toggle": {
			if (action.id === undefined) return { state, error: "An id is required for toggle." };
			if (!state.todos.some((item) => item.id === action.id)) {
				return { state, error: `Todo #${action.id} was not found.` };
			}
			const todos = state.todos.map((item) => item.id === action.id ? { ...item, done: !item.done } : item);
			return { state: { todos, nextId: state.nextId } };
		}
		case "clear":
			return { state: initialTodoState() };
	}
}

export function formatTodos(state: TodoState): string {
	if (state.todos.length === 0) return "No Poteto checklist items.";
	return state.todos.map((item) => `[${item.done ? "x" : " "}] #${item.id}: ${item.text}`).join("\n");
}

export function mainModeInstructions(skillPath: string): string {
	return [
		"Poteto is your default engineering workflow for every substantive task.",
		"Do not wait for a skill command or a separate workflow request.",
		"For a simple question, answer directly without task ceremony.",
		`For other tasks, read ${skillPath} before implementation and select its matching playbook.`,
		"Use pstack_todo to record the playbook steps and their completion state.",
		"Read each principle skill before applying that principle.",
		"Use bounded pi-subagents delegation under the operator's standing policy when it provides clear value.",
		"Keep one writer per checkout or worktree and use fresh read-only reviewers for acceptance.",
		"Verify the real behavior before declaring completion.",
	].join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

export function restoreMode(entries: readonly unknown[]): boolean {
	let enabled = true;
	for (const entry of entries) {
		if (!isRecord(entry) || entry.type !== "custom" || entry.customType !== "poteto-main-mode") continue;
		if (!isRecord(entry.data) || typeof entry.data.enabled !== "boolean") continue;
		enabled = entry.data.enabled;
	}
	return enabled;
}

export function parseTodoState(value: unknown): TodoState | undefined {
	if (!isRecord(value) || !isRecord(value.state)) return undefined;
	const state = value.state;
	if (!Array.isArray(state.todos) || typeof state.nextId !== "number" || !Number.isInteger(state.nextId)) return undefined;
	if (state.nextId < 1) return undefined;
	const todos: TodoItem[] = [];
	for (const item of state.todos) {
		if (!isRecord(item) || typeof item.id !== "number" || !Number.isInteger(item.id) || item.id < 1) return undefined;
		if (typeof item.text !== "string" || typeof item.done !== "boolean") return undefined;
		todos.push({ id: item.id, text: item.text, done: item.done });
	}
	return { todos, nextId: state.nextId };
}
