import { qs, qsa } from './utils.js';
import { moveTask, STATUSES } from './state.js';
import { renderBoard } from './dom.js';

const MIME = 'text/kanban-task-id';

function isDropzone(el) {
  return el && el.classList && el.classList.contains('column-dropzone');
}

function findDropzone(el) {
  while (el && el !== document.body) {
    if (isDropzone(el)) return el;
    el = el.parentElement;
  }
  return null;
}

export function bindDragEvents(root = document) {
  // Delegate dragstart on cards
  root.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const id = card.getAttribute('data-task-id');
    e.dataTransfer.setData(MIME, id);
    e.dataTransfer.effectAllowed = 'move';
    // Allow Firefox to show drag image properly
    if (e.dataTransfer.setDragImage) {
      const crt = card.cloneNode(true);
      crt.style.position = 'absolute';
      crt.style.top = '-9999px';
      document.body.appendChild(crt);
      e.dataTransfer.setDragImage(crt, 10, 10);
      setTimeout(() => document.body.removeChild(crt), 0);
    }
  });

  // Dragover to allow drop
  root.addEventListener('dragover', (e) => {
    const zone = findDropzone(e.target);
    if (!zone) return;
    e.preventDefault();
    zone.classList.add('drag-over');
    e.dataTransfer.dropEffect = 'move';
  });

  root.addEventListener('dragleave', (e) => {
    const zone = findDropzone(e.target);
    if (!zone) return;
    zone.classList.remove('drag-over');
  });

  // Handle drop
  root.addEventListener('drop', (e) => {
    const zone = findDropzone(e.target);
    if (!zone) return;
    e.preventDefault();
    zone.classList.remove('drag-over');

    const id = e.dataTransfer.getData(MIME);
    const toStatus = zone.getAttribute('data-status');

    if (id && STATUSES.includes(toStatus)) {
      moveTask(id, toStatus);
      renderBoard();
    }
  });
}