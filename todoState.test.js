import test from 'node:test';
import assert from 'node:assert/strict';
import { addTodo, toggleTodo, editTodo, deleteTodo, reorderTodos } from './script.js';

test('addTodo adds a trimmed todo item', () => {
  const todos = addTodo([], '  Buy milk  ');
  assert.equal(todos.length, 1);
  assert.equal(todos[0].text, 'Buy milk');
  assert.equal(todos[0].completed, false);
});

test('toggleTodo flips the completed state', () => {
  const todos = addTodo([], 'Write tests');
  const next = toggleTodo(todos, todos[0].id);
  assert.equal(next[0].completed, true);
});

test('editTodo updates the existing todo text', () => {
  const todos = addTodo([], 'Old text');
  const next = editTodo(todos, todos[0].id, 'New text');
  assert.equal(next[0].text, 'New text');
});

test('deleteTodo removes the matching todo', () => {
  const todos = [
    { id: '1', text: 'One', completed: false },
    { id: '2', text: 'Two', completed: false }
  ];
  const next = deleteTodo(todos, '1');
  assert.deepEqual(next.map(todo => todo.id), ['2']);
});

test('reorderTodos moves an item to a new position', () => {
  const todos = [
    { id: '1', text: 'One', completed: false },
    { id: '2', text: 'Two', completed: false },
    { id: '3', text: 'Three', completed: false }
  ];
  const next = reorderTodos(todos, '1', '3');
  assert.deepEqual(next.map(todo => todo.id), ['2', '3', '1']);
});
