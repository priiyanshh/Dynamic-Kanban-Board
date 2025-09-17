import { qs } from './utils.js';
import { addTask, removeTask } from './state.js';
import { renderBoard } from './dom.js';
import { bindDragEvents } from './dnd.js';

function onAdd(e) {
  e.preventDefault();
  const title = qs('#task-title').value;
  const description = qs('#task-desc').value;
  if (!title.trim()) return;

  addTask({ title, description });
  // Reset the form inputs
  qs('#task-form').reset();
  renderBoard();
}

function bindForm() {
  const form = qs('#task-form');
  form.addEventListener('submit', onAdd);
}

function bindDelete() {
  // Event delegation for delete button
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="delete"]');
    if (!btn) return;
    const card = btn.closest('.card');
    if (!card) return;
    const id = card.getAttribute('data-task-id');
    removeTask(id);
    renderBoard();
  });
}

function start() {
  bindForm();
  bindDelete();
  bindDragEvents(document);
  renderBoard();
}

document.addEventListener('DOMContentLoaded', start);