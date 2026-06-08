import { useState } from 'preact/hooks';
import type { TimelineEntry, Employee } from '../types';
import { formatWeekRange, getWeekNumber, cn } from '../lib/utils';
import { EmployeeChip } from './EmployeeChip';

interface WeekColumnProps {
  week: TimelineEntry;
  employees: Map<string, Employee>;
  allEmployees: Employee[];
  isCurrent: boolean;
  seats: number;
  onUpdate: (employeeIds: string[]) => void;
}

export function WeekColumn({ week, employees, allEmployees, isCurrent, seats, onUpdate }: WeekColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set(week.allocatedEmployees));
  const allocated = week.allocatedEmployees.map(id => employees.get(id)).filter(Boolean) as Employee[];

  const handleToggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else if (next.size < seats) next.add(id);
    setSelected(next);
  };

  const handleSave = () => {
    onUpdate(Array.from(selected));
    setIsEditing(false);
  };

  const handleCancel = () => {
    setSelected(new Set(week.allocatedEmployees));
    setIsEditing(false);
  };

  return (
    <div class={cn('card flex flex-col h-full', isCurrent && 'ring-2')} style={{ ...(isCurrent && { '--tw-ring-color': 'var(--accent)' }) }}>
      <div class="flex items-center justify-between mb-3">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Week {getWeekNumber(week.weekId)}</span>
            {isCurrent && <span class="badge badge-default text-xs">Current</span>}
            {week.isManualOverride && <span class="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>Edited</span>}
          </div>
          <span class="text-xs" style={{ color: 'var(--text-muted)' }}>{formatWeekRange(week.startDate, week.endDate)}</span>
        </div>
        {!isEditing ? (
          <button class="btn btn-ghost p-1.5" onClick={() => setIsEditing(true)} title="Edit allocation">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        ) : (
          <div class="flex gap-1">
            <button class="btn btn-ghost p-1.5" onClick={handleCancel}>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <button class="btn btn-primary p-1.5" onClick={handleSave}>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div class="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
        {isEditing ? `${selected.size}/${seats} selected` : `${allocated.length}/${seats} allocated`}
      </div>

      <div class="flex-1 overflow-y-auto scrollbar-thin space-y-2">
        {isEditing ? (
          <>
            {allEmployees.map(emp => (
              <div key={emp.id} class={cn('flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors', selected.has(emp.id) ? 'bg-opacity-20' : '')} style={{ background: selected.has(emp.id) ? 'var(--bg-surface-hover)' : 'transparent' }} onClick={() => handleToggle(emp.id)}>
                <input type="checkbox" checked={selected.has(emp.id)} class="w-4 h-4 rounded" style={{ accentColor: 'var(--accent)' }} />
                <EmployeeChip employee={emp} compact />
              </div>
            ))}
          </>
        ) : (
          <>
            {allocated.length === 0 ? (
              <div class="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>No allocations</div>
            ) : (
              allocated.map(emp => <EmployeeChip key={emp.id} employee={emp} />)
            )}
          </>
        )}
      </div>
    </div>
  );
}
