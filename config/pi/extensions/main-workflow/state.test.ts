import assert from "node:assert/strict";
import test from "node:test";
import {
	formatTodos,
	initialTodoState,
	mainModeInstructions,
	parseTodoState,
	reduceTodos,
	restoreMode,
} from "./state.ts";

test("Main workflow is enabled by default and restores an explicit choice", () => {
	assert.equal(restoreMode([]), true);
	assert.equal(restoreMode([{ type: "custom", customType: "main-workflow-mode", data: { enabled: false } }]), false);
	assert.equal(restoreMode([
		{ type: "custom", customType: "main-workflow-mode", data: { enabled: false } },
		{ type: "custom", customType: "main-workflow-mode", data: { enabled: true } },
	]), true);
	assert.equal(restoreMode([{ type: "custom", customType: "other", data: { enabled: false } }]), true);
});

test("The default prompt requires automatic routing without a skill command", () => {
	const prompt = mainModeInstructions("/tmp/main/SKILL.md");
	assert.match(prompt, /main engineering workflow/);
	assert.match(prompt, /Do not wait for a skill command/);
	assert.match(prompt, /\/tmp\/main\/SKILL\.md/);
	assert.match(prompt, /Verify the real behavior/);
});

test("Checklist set, add, toggle, list, and clear preserve coherent state", () => {
	let state = initialTodoState();
	state = reduceTodos(state, { action: "set", items: [" Reproduce defect ", "Verify repair"] }).state;
	assert.deepEqual(state, {
		todos: [
			{ id: 1, text: "Reproduce defect", done: false },
			{ id: 2, text: "Verify repair", done: false },
		],
		nextId: 3,
	});
	state = reduceTodos(state, { action: "add", text: "Commit milestone" }).state;
	assert.equal(state.nextId, 4);
	state = reduceTodos(state, { action: "toggle", id: 1 }).state;
	assert.equal(state.todos[0]?.done, true);
	assert.match(formatTodos(state), /\[x\] #1: Reproduce defect/);
	state = reduceTodos(state, { action: "clear" }).state;
	assert.deepEqual(state, initialTodoState());
});

test("Invalid checklist actions do not discard existing work", () => {
	const state = reduceTodos(initialTodoState(), { action: "add", text: "Keep this" }).state;
	assert.equal(reduceTodos(state, { action: "add", text: " " }).state, state);
	assert.equal(reduceTodos(state, { action: "toggle", id: 99 }).state, state);
	assert.equal(reduceTodos(state, { action: "toggle" }).error, "An id is required for toggle.");
});

test("Persisted checklist data is validated at the session boundary", () => {
	const state = reduceTodos(initialTodoState(), { action: "add", text: "Verify" }).state;
	assert.deepEqual(parseTodoState({ state }), state);
	assert.equal(parseTodoState({ state: { todos: [{ id: -1, text: "bad", done: false }], nextId: 2 } }), undefined);
	assert.equal(parseTodoState({ state: { todos: [], nextId: 0 } }), undefined);
	assert.equal(parseTodoState(null), undefined);
});
