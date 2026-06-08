import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const EMPLOYEES_PATH = join(__dirname, 'employees.json');
const TIMELINE_PATH = join(__dirname, 'timeline.json');
const CONFIG_PATH = join(__dirname, 'config.json');

const readJSON = (path) => JSON.parse(readFileSync(path, 'utf-8'));
const writeJSON = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2));

export const employees = {
  getAll: () => readJSON(EMPLOYEES_PATH),
  getById: (id) => readJSON(EMPLOYEES_PATH).find(e => e.id === id),
  create: (employee) => {
    const all = readJSON(EMPLOYEES_PATH);
    all.push(employee);
    writeJSON(EMPLOYEES_PATH, all);
    return employee;
  },
  update: (id, updates) => {
    const all = readJSON(EMPLOYEES_PATH);
    const idx = all.findIndex(e => e.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...updates };
    writeJSON(EMPLOYEES_PATH, all);
    return all[idx];
  },
  delete: (id) => {
    const all = readJSON(EMPLOYEES_PATH);
    const filtered = all.filter(e => e.id !== id);
    if (filtered.length === all.length) return false;
    writeJSON(EMPLOYEES_PATH, filtered);
    return true;
  }
};

export const timeline = {
  getAll: () => readJSON(TIMELINE_PATH),
  getByWeekId: (weekId) => readJSON(TIMELINE_PATH).find(t => t.weekId === weekId),
  getRange: (offset = 0, limit = 4) => {
    const all = readJSON(TIMELINE_PATH).sort((a, b) => a.weekId.localeCompare(b.weekId));
    const currentWeek = getCurrentWeekId();
    const currentIdx = all.findIndex(t => t.weekId >= currentWeek);
    const startIdx = Math.max(0, (currentIdx === -1 ? all.length : currentIdx) + offset);
    return all.slice(startIdx, startIdx + limit);
  },
  upsert: (entry) => {
    const all = readJSON(TIMELINE_PATH);
    const idx = all.findIndex(t => t.weekId === entry.weekId);
    if (idx === -1) {
      all.push(entry);
    } else {
      all[idx] = { ...all[idx], ...entry };
    }
    writeJSON(TIMELINE_PATH, all);
    return entry;
  },
  bulkUpsert: (entries) => {
    const all = readJSON(TIMELINE_PATH);
    entries.forEach(entry => {
      const idx = all.findIndex(t => t.weekId === entry.weekId);
      if (idx === -1) all.push(entry);
      else all[idx] = { ...all[idx], ...entry };
    });
    writeJSON(TIMELINE_PATH, all);
    return entries;
  }
};

export const config = {
  get: () => readJSON(CONFIG_PATH),
  update: (updates) => {
    const current = readJSON(CONFIG_PATH);
    const updated = { ...current, ...updates };
    writeJSON(CONFIG_PATH, updated);
    return updated;
  }
};

export function getCurrentWeekId() {
  const now = new Date();
  const year = now.getFullYear();
  const oneJan = new Date(year, 0, 1);
  const days = Math.floor((now - oneJan) / 86400000);
  const weekNum = Math.ceil((days + oneJan.getDay() + 1) / 7);
  return `${year}-W${String(weekNum).padStart(2, '0')}`;
}

export function getWeekDates(weekId) {
  const [year, week] = weekId.split('-W').map(Number);
  const jan1 = new Date(year, 0, 1);
  const daysOffset = (week - 1) * 7 - jan1.getDay() + 1;
  const startDate = new Date(year, 0, 1 + daysOffset);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);
  return { startDate: startDate.toISOString().split('T')[0], endDate: endDate.toISOString().split('T')[0] };
}

export function generateWeekIds(count = 4, offset = 0) {
  const weeks = [];
  const now = new Date();
  for (let i = offset; i < offset + count; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i * 7);
    const year = d.getFullYear();
    const oneJan = new Date(year, 0, 1);
    const days = Math.floor((d - oneJan) / 86400000);
    const weekNum = Math.ceil((days + oneJan.getDay() + 1) / 7);
    weeks.push(`${year}-W${String(weekNum).padStart(2, '0')}`);
  }
  return [...new Set(weeks)];
}
