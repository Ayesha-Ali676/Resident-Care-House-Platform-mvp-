// ─── In-Memory Data Store ─────────────────────────────────────────────────────
// Simple JSON-file-backed store for demo purposes.
// On startup, loads from data.json. On every write, persists back.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data.json');

const defaultData = {
  users: [],
  residents: [],
  healthLogs: [],
  alerts: [],
  notes: [],
};

let store = { ...defaultData };

export function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      store = JSON.parse(raw);
      console.log('📦 Data store loaded from data.json');
    } else {
      console.log('📦 No data.json found, using empty store');
    }
  } catch (err) {
    console.error('⚠️  Error loading data store:', err.message);
  }
}

export function saveStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('⚠️  Error saving data store:', err.message);
  }
}

export function getCollection(name) {
  if (!store[name]) store[name] = [];
  return store[name];
}

export function setCollection(name, data) {
  store[name] = data;
  saveStore();
}

export function addToCollection(name, item) {
  if (!store[name]) store[name] = [];
  store[name].push(item);
  saveStore();
  return item;
}

export function updateInCollection(name, id, updates) {
  const col = getCollection(name);
  const idx = col.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  col[idx] = { ...col[idx], ...updates, updatedAt: new Date().toISOString() };
  saveStore();
  return col[idx];
}

export function removeFromCollection(name, id) {
  const col = getCollection(name);
  const idx = col.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  col.splice(idx, 1);
  saveStore();
  return true;
}

export function findInCollection(name, predicate) {
  return getCollection(name).filter(predicate);
}

export function findOneInCollection(name, predicate) {
  return getCollection(name).find(predicate) || null;
}

export function resetStore() {
  store = { ...defaultData, users: [], residents: [], healthLogs: [], alerts: [], notes: [] };
  saveStore();
}

export default store;
