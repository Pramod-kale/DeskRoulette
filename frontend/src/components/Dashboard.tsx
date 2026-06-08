import { useEffect, useState } from 'preact/hooks';
import { useEmployees, useTimeline, useConfig } from '../hooks/useApi';
import { KanbanBoard } from './KanbanBoard';
import { EmployeeMinimap } from './EmployeeMinimap';
import { EmployeeForm } from './EmployeeForm';
import { Settings } from './Settings';

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const { employees, fetchEmployees, addEmployee, updateEmployee, deleteEmployee } = useEmployees();
  const { timeline, fetchTimeline, generateAllocations, updateWeek } = useTimeline();
  const { config, fetchConfig, updateConfig } = useConfig();
  const [weekOffset, setWeekOffset] = useState(0);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchTimeline(weekOffset);
    fetchConfig();
  }, []);

  useEffect(() => {
    fetchTimeline(weekOffset);
  }, [weekOffset]);

  const handleGenerate = async () => {
    await generateAllocations(4, weekOffset);
  };

  const handleWeekUpdate = async (weekId: string, employeeIds: string[]) => {
    await updateWeek(weekId, employeeIds);
  };

  return (
    <div class="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <header class="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 class="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>desk Roulette</h1>
        </div>
        <div class="flex items-center gap-2">
          <button class="btn btn-ghost" onClick={() => setShowSettings(true)}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <button class="btn btn-ghost" onClick={onLogout}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      <div class="flex flex-1 overflow-hidden">
        <aside class="w-64 border-r p-4 overflow-y-auto scrollbar-thin" style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
          <EmployeeMinimap employees={employees} timeline={timeline} onAddClick={() => setShowEmployeeForm(true)} onToggleDefault={(id, isDefault) => updateEmployee(id, { isDefault })} onDelete={deleteEmployee} />
        </aside>

        <main class="flex-1 p-6 overflow-auto">
          <KanbanBoard timeline={timeline} employees={employees} seats={config?.totalSeats || 5} weekOffset={weekOffset} onOffsetChange={setWeekOffset} onGenerate={handleGenerate} onWeekUpdate={handleWeekUpdate} />
        </main>
      </div>

      {showEmployeeForm && (
        <EmployeeForm onClose={() => setShowEmployeeForm(false)} onSubmit={async (name, role, isDefault) => { await addEmployee(name, role, isDefault); setShowEmployeeForm(false); }} />
      )}

      {showSettings && config && (
        <Settings config={config} onClose={() => setShowSettings(false)} onUpdate={async (updates) => { await updateConfig(updates); setShowSettings(false); }} />
      )}
    </div>
  );
}
