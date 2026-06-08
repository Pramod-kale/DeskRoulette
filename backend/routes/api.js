import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { employees, timeline, config, getCurrentWeekId, getWeekDates, generateWeekIds } from '../database/db.js';
import { authMiddleware, verifyPassword, createSession, destroySession, hashPassword } from '../middleware/auth.js';

const router = Router();

router.post('/auth/login', async (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });
  const valid = await verifyPassword(password);
  if (!valid) return res.status(401).json({ error: 'Invalid password' });
  const token = createSession();
  res.json({ token });
});

router.post('/auth/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) destroySession(token);
  res.json({ success: true });
});

router.get('/employees', authMiddleware, (req, res) => {
  res.json(employees.getAll());
});

router.post('/employees', authMiddleware, (req, res) => {
  const { name, role, isDefault = false } = req.body;
  if (!name || !role) return res.status(400).json({ error: 'Name and role required' });
  const employee = { id: uuidv4(), name, role, isDefault, createdAt: new Date().toISOString() };
  employees.create(employee);
  res.status(201).json(employee);
});

router.patch('/employees/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { name, role, isDefault } = req.body;
  const updated = employees.update(id, { ...(name && { name }), ...(role && { role }), ...(isDefault !== undefined && { isDefault }) });
  if (!updated) return res.status(404).json({ error: 'Employee not found' });
  res.json(updated);
});

router.delete('/employees/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const deleted = employees.delete(id);
  if (!deleted) return res.status(404).json({ error: 'Employee not found' });
  res.json({ success: true });
});

router.get('/timeline', authMiddleware, (req, res) => {
  const offset = parseInt(req.query.offset) || 0;
  const limit = parseInt(req.query.limit) || 4;
  const weekIds = generateWeekIds(limit, offset);
  const allTimeline = timeline.getAll();
  const result = weekIds.map(weekId => {
    const existing = allTimeline.find(t => t.weekId === weekId);
    if (existing) return existing;
    const dates = getWeekDates(weekId);
    return { weekId, ...dates, allocatedEmployees: [], isManualOverride: false };
  });
  res.json({ weeks: result, currentWeek: getCurrentWeekId() });
});

router.post('/timeline/generate', authMiddleware, (req, res) => {
  const { weekCount = 4, startOffset = 0 } = req.body;
  const allEmployees = employees.getAll();
  const cfg = config.get();
  const weekIds = generateWeekIds(weekCount, startOffset);
  const allTimeline = timeline.getAll();
  const history = {};
  allTimeline.forEach(t => t.allocatedEmployees.forEach(id => { history[id] = (history[id] || 0) + 1; }));
  const entries = weekIds.map(weekId => {
    const existing = allTimeline.find(t => t.weekId === weekId);
    if (existing?.isManualOverride) return existing;
    const allocated = allocateWeek(allEmployees, cfg.totalSeats, history);
    allocated.forEach(id => { history[id] = (history[id] || 0) + 1; });
    const dates = getWeekDates(weekId);
    return { weekId, ...dates, allocatedEmployees: allocated, isManualOverride: false };
  });
  timeline.bulkUpsert(entries);
  res.json({ weeks: entries, currentWeek: getCurrentWeekId() });
});

router.patch('/timeline/:weekId', authMiddleware, (req, res) => {
  const { weekId } = req.params;
  const { allocatedEmployees } = req.body;
  if (!allocatedEmployees) return res.status(400).json({ error: 'allocatedEmployees required' });
  const dates = getWeekDates(weekId);
  const entry = { weekId, ...dates, allocatedEmployees, isManualOverride: true };
  timeline.upsert(entry);
  res.json(entry);
});

router.get('/config', authMiddleware, (req, res) => {
  const cfg = config.get();
  res.json({ totalSeats: cfg.totalSeats });
});

router.patch('/config', authMiddleware, async (req, res) => {
  const { totalSeats, password } = req.body;
  const updates = {};
  if (totalSeats !== undefined) updates.totalSeats = totalSeats;
  if (password) updates.passwordHash = await hashPassword(password);
  const updated = config.update(updates);
  res.json({ totalSeats: updated.totalSeats });
});

function allocateWeek(allEmployees, seats, history) {
  const defaultEmps = allEmployees.filter(e => e.isDefault);
  const rotatingEmps = allEmployees.filter(e => !e.isDefault);
  const remainingSeats = Math.max(0, seats - defaultEmps.length);
  const sorted = [...rotatingEmps].sort((a, b) => (history[a.id] || 0) - (history[b.id] || 0));
  const selected = sorted.slice(0, remainingSeats);
  return [...defaultEmps, ...selected].map(e => e.id);
}

export default router;
