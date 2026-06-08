import type { Employee, TimelineResponse } from '../types';

interface EmployeeMinimapProps {
  employees: Employee[];
  timeline: TimelineResponse | null;
  onAddClick: () => void;
  onToggleDefault: (id: string, isDefault: boolean) => void;
  onDelete: (id: string) => void;
}

export function EmployeeMinimap({ employees, timeline, onAddClick, onToggleDefault, onDelete }: EmployeeMinimapProps) {
  const defaultCount = employees.filter(e => e.isDefault).length;
  const rotatingCount = employees.length - defaultCount;
  const currentWeekAllocations = new Set(timeline?.weeks.find(w => w.weekId === timeline.currentWeek)?.allocatedEmployees || []);

  return (
    <div class="h-full flex flex-col">
      <div class="mb-4">
        <h2 class="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Team Overview</h2>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="p-2 rounded-lg" style={{ background: 'var(--bg-surface)' }}>
            <div class="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{employees.length}</div>
            <div class="text-xs" style={{ color: 'var(--text-muted)' }}>Total</div>
          </div>
          <div class="p-2 rounded-lg" style={{ background: 'var(--bg-surface)' }}>
            <div class="text-lg font-semibold" style={{ color: 'var(--success)' }}>{defaultCount}</div>
            <div class="text-xs" style={{ color: 'var(--text-muted)' }}>Permanent</div>
          </div>
          <div class="p-2 rounded-lg" style={{ background: 'var(--bg-surface)' }}>
            <div class="text-lg font-semibold" style={{ color: 'var(--accent)' }}>{rotatingCount}</div>
            <div class="text-xs" style={{ color: 'var(--text-muted)' }}>Rotating</div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between mb-3">
        <h3 class="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Employees</h3>
        <button class="btn btn-primary text-xs py-1 px-2" onClick={onAddClick}>
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Add
        </button>
      </div>

      <div class="flex-1 overflow-y-auto scrollbar-thin space-y-1">
        {employees.length === 0 ? (
          <div class="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No employees yet</div>
        ) : (
          employees.map(emp => {
            const isInOffice = currentWeekAllocations.has(emp.id);
            const initials = emp.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
            return (
              <div key={emp.id} class="flex items-center gap-2 p-2 rounded-lg group hover:bg-opacity-50" style={{ background: 'var(--bg-surface)' }}>
                <div class="relative">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium" style={{ background: emp.isDefault ? 'rgba(16, 185, 129, 0.2)' : 'rgba(139, 92, 246, 0.2)', color: emp.isDefault ? 'var(--success)' : 'var(--accent)' }}>
                    {initials}
                  </div>
                  {isInOffice && <div class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2" style={{ background: 'var(--success)', borderColor: 'var(--bg-surface)' }} title="In office this week" />}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{emp.name}</div>
                  <div class="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{emp.role}</div>
                </div>
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button class="p-1 rounded hover:bg-black/20" title={emp.isDefault ? 'Make rotating' : 'Make permanent'} onClick={() => onToggleDefault(emp.id, !emp.isDefault)}>
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: emp.isDefault ? 'var(--success)' : 'var(--text-muted)' }}>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <button class="p-1 rounded hover:bg-black/20" title="Delete" onClick={() => onDelete(emp.id)}>
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--error)' }}>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
