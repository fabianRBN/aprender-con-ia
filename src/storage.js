import { createState, hydrate, snapshot } from './model.js';
export const STORAGE_KEY = 'aprender-con-ia-demo-v1';
export let storageAvailable = true;
export function loadState() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return hydrate(raw ? JSON.parse(raw) : null); }
  catch { storageAvailable = false; return createState(); }
}
export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot(state))); storageAvailable = true; return true; }
  catch { storageAvailable = false; return false; }
}
export function clearState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { storageAvailable = false; }
  return createState();
}
