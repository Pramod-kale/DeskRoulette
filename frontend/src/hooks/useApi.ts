import { useState, useCallback } from 'preact/hooks';
import type { Employee, TimelineResponse, Config } from '../types';

const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...options.headers }
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  return res.json();
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!getToken());

  const login = useCallback(async (password: string) => {
    const { token } = await apiFetch<{ token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ password }) });
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
    return true;
  }, []);

  const logout = useCallback(async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  }, []);

  return { isAuthenticated, login, logout };
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Employee[]>('/employees');
      setEmployees(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const addEmployee = useCallback(async (name: string, role: string, isDefault: boolean) => {
    const emp = await apiFetch<Employee>('/employees', { method: 'POST', body: JSON.stringify({ name, role, isDefault }) });
    setEmployees(prev => [...prev, emp]);
    return emp;
  }, []);

  const updateEmployee = useCallback(async (id: string, updates: Partial<Employee>) => {
    const emp = await apiFetch<Employee>(`/employees/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
    setEmployees(prev => prev.map(e => e.id === id ? emp : e));
    return emp;
  }, []);

  const deleteEmployee = useCallback(async (id: string) => {
    await apiFetch(`/employees/${id}`, { method: 'DELETE' });
    setEmployees(prev => prev.filter(e => e.id !== id));
  }, []);

  return { employees, loading, fetchEmployees, addEmployee, updateEmployee, deleteEmployee };
}

export function useTimeline() {
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchTimeline = useCallback(async (offset = 0) => {
    setLoading(true);
    try {
      const data = await apiFetch<TimelineResponse>(`/timeline?offset=${offset}`);
      setTimeline(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const generateAllocations = useCallback(async (weekCount = 4, startOffset = 0) => {
    setLoading(true);
    try {
      const data = await apiFetch<TimelineResponse>('/timeline/generate', { method: 'POST', body: JSON.stringify({ weekCount, startOffset }) });
      setTimeline(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateWeek = useCallback(async (weekId: string, allocatedEmployees: string[]) => {
    const entry = await apiFetch<TimelineResponse['weeks'][0]>(`/timeline/${weekId}`, { method: 'PATCH', body: JSON.stringify({ allocatedEmployees }) });
    setTimeline(prev => prev ? { ...prev, weeks: prev.weeks.map(w => w.weekId === weekId ? entry : w) } : null);
  }, []);

  return { timeline, loading, fetchTimeline, generateAllocations, updateWeek };
}

export function useConfig() {
  const [config, setConfig] = useState<Config | null>(null);

  const fetchConfig = useCallback(async () => {
    const data = await apiFetch<Config>('/config');
    setConfig(data);
  }, []);

  const updateConfig = useCallback(async (updates: Partial<Config & { password?: string }>) => {
    const data = await apiFetch<Config>('/config', { method: 'PATCH', body: JSON.stringify(updates) });
    setConfig(data);
  }, []);

  return { config, fetchConfig, updateConfig };
}
