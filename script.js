const STORAGE_KEY = 'todoapp.todos';

let todos = [];
let dragId = null;
let listEl;
let formEl;
let inputEl;

function createTodo(text) {
  return {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    completed: false
  };
}

function addTodo(todoList, text) {
  const trimmed = text.trim();
  if (!trimmed) return todoList;
  return [...todoList, createTodo(trimmed)];
}

function toggleTodo(todoList, id) {
  return todoList.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
}

function editTodo(todoList, id, text) {
  const trimmed = text.trim();
  if (!trimmed) return todoList;
  return todoList.map((todo) => (todo.id === id ? { ...todo, text: trimmed } : todo));
}

function deleteTodo(todoList, id) {
  return todoList.filter((todo) => todo.id !== id);
}

function reorderTodos(todoList, fromId, toId) {
  const fromIndex = todoList.findIndex((todo) => todo.id === fromId);
  const toIndex = todoList.findIndex((todo) => todo.id === toId);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return todoList;
  const updated = [...todoList];
  const [moved] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, moved);
  return updated;
}

function persist() {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function hydrate() {
  if (typeof window === 'undefined') return;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      todos = parsed;
    }
  } catch (error) {
    console.warn('Unable to parse saved todos', error);
  }
}

function render() {
  if (!listEl) return;

  if (!todos.length) {
    listEl.innerHTML = '<li class="empty-state">No todos yet. Add one to get started.</li>';
    return;
  }

  listEl.innerHTML = todos
    .map(
      (todo) => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" draggable="true" data-id="${todo.id}">
          <input type="checkbox" ${todo.completed ? 'checked' : ''} data-action="toggle" aria-label="Toggle todo" />
          <span class="todo-text">${todo.text}</span>
          <div class="todo-actions">
            <button class="edit-btn" type="button" data-action="edit">Edit</button>
            <button class="delete-btn" type="button" data-action="delete">Delete</button>
          </div>
        </li>
      `
    )
    .join('');
}

function updateAndRender(nextTodos) {
  todos = nextTodos;
  render();
  persist();
}

function handleListClick(event) {
  const actionButton = event.target.closest('button[data-action]');
  const checkbox = event.target.closest('input[data-action="toggle"]');

  if (checkbox) {
    const item = checkbox.closest('.todo-item');
    const id = item?.dataset.id;
    if (id) {
      updateAndRender(toggleTodo(todos, id));
    }
    return;
  }

  if (!actionButton) return;

  const item = actionButton.closest('.todo-item');
  const id = item?.dataset.id;
  if (!id) return;

  const action = actionButton.dataset.action;
  if (action === 'delete') {
    updateAndRender(deleteTodo(todos, id));
  }

  if (action === 'edit') {
    const todo = todos.find((entry) => entry.id === id);
    if (!todo) return;
    const updatedText = window.prompt('Edit todo', todo.text);
    if (updatedText === null) return;
    updateAndRender(editTodo(todos, id, updatedText));
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const value = inputEl.value;
  const nextTodos = addTodo(todos, value);
  if (nextTodos.length === todos.length) {
    inputEl.value = '';
    inputEl.focus();
    return;
  }
  updateAndRender(nextTodos);
  inputEl.value = '';
  inputEl.focus();
}

function handleDragStart(event) {
  const item = event.target.closest('.todo-item');
  if (!item) return;
  dragId = item.dataset.id;
  item.classList.add('dragging');
  event.dataTransfer?.setData('text/plain', dragId);
}

function handleDragOver(event) {
  if (!event.target.closest('.todo-item')) return;
  event.preventDefault();
}

function handleDrop(event) {
  const targetItem = event.target.closest('.todo-item');
  const targetId = targetItem?.dataset.id;
  if (!dragId || !targetId || dragId === targetId) return;
  event.preventDefault();
  updateAndRender(reorderTodos(todos, dragId, targetId));
  dragId = null;
}

function handleDragEnd(event) {
  const item = event.target.closest('.todo-item');
  item?.classList.remove('dragging');
  dragId = null;
}

function init() {
  if (typeof document === 'undefined') return;

  listEl = document.getElementById('todo-list');
  formEl = document.getElementById('todo-form');
  inputEl = document.getElementById('todo-input');

  if (!listEl || !formEl || !inputEl) return;

  hydrate();
  render();

  formEl.addEventListener('submit', handleFormSubmit);
  listEl.addEventListener('click', handleListClick);
  listEl.addEventListener('dragstart', handleDragStart);
  listEl.addEventListener('dragover', handleDragOver);
  listEl.addEventListener('drop', handleDrop);
  listEl.addEventListener('dragend', handleDragEnd);
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', init);
}

export { addTodo, toggleTodo, editTodo, deleteTodo, reorderTodos };