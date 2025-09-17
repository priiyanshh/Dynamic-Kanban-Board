import { el, qs } from './utils.js';
import { getState, STATUSES } from './state.js';

function formatTime(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  } catch {
    return '';
  }
}

export function createTaskCard(task) {
  const card = el('article', { class: 'card', draggable: 'true', 'data-task-id': task.id });
  const title = el('div', { class: 'card-title', text: task.title });
  const desc = task.description ? el('div', { class: 'card-desc', text: task.description }) : null;
  const footer = el('div', { class: 'card-footer' }, [
    el('span', { class: 'small muted', text: formatTime(task.createdAt) }),
    el('div', { class: 'card-actions' }, [
      el('button', { class: 'icon-btn', 'data-action': 'delete', title: 'Delete' }, 'Delete')
    ])
  ]);
  card.append(title, desc, footer);
  return card;
}

export function renderBoard() {
  const { tasks } = getState();
  for (const status of STATUSES) {
    const zone = qs(`.column-dropzone[data-status="${status}"]`);
    if (!zone) continue;
    // Clear
    zone.innerHTML = '';
    // Fill
    tasks[status].forEach(task => {
      zone.appendChild(createTaskCard(task));
    });
  }
}