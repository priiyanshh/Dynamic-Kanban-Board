import { nowId } from './utils.js';
import { load, save } from './storage.js';

// Status columns
export const STATUSES = ['todo', 'in-progress', 'done'];

// In-memory state
let state = {
  tasks: {
    'todo': [],
    'in-progress': [],
    'done': []
  }
};

// Initialize from storage on import
(function init() {
  const fromStorage = load();
  if (fromStorage && fromStorage.tasks) {
    // Validate structure; be defensive
    state.tasks = {
      'todo': Array.isArray(fromStorage.tasks['todo']) ? fromStorage.tasks['todo'] : [],
      'in-progress': Array.isArray(fromStorage.tasks['in-progress']) ? fromStorage.tasks['in-progress'] : [],
      'done': Array.isArray(fromStorage.tasks['done']) ? fromStorage.tasks['done'] : []
    };
  }
})();

function persist() { save(state); }

export function getState() {
  // Return a deep-ish clone to avoid accidental external mutation
  return JSON.parse(JSON.stringify(state));
}

export function addTask({ title, description }) {
  const task = {
    id: nowId(),
    title: title.trim(),
    description: (description || '').trim(),
    createdAt: Date.now()
  };
  state.tasks['todo'].unshift(task);
  persist();
  return task;
}

export function moveTask(taskId, toStatus) {
  if (!STATUSES.includes(toStatus)) return null;
  let found = null;
  for (const status of STATUSES) {
    const idx = state.tasks[status].findIndex(t => t.id === taskId);
    if (idx !== -1) {
      [found] = state.tasks[status].splice(idx, 1);
      break;
    }
  }
  if (!found) return null;
  state.tasks[toStatus].unshift(found);
  persist();
  return found;
}

export function removeTask(taskId) {
  for (const status of STATUSES) {
    const idx = state.tasks[status].findIndex(t => t.id === taskId);
    if (idx !== -1) {
      const [removed] = state.tasks[status].splice(idx, 1);
      persist();
      return removed;
    }
  }
  return null;
}