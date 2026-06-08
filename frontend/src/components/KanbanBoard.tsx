import type { TimelineResponse, Employee } from '../types';
import { WeekColumn } from './WeekColumn';

interface KanbanBoardProps {
  timeline: TimelineResponse | null;
  employees: Employee[];
  seats: number;
  weekOffset: number;
  onOffsetChange: (offset: number) => void;
  onGenerate: () => void;
  onWeekUpdate: (weekId: string, employeeIds: string[]) => void;
}

export function KanbanBoard({ timeline, employees, seats, weekOffset, onOffsetChange, onGenerate, onWeekUpdate }: KanbanBoardProps) {
  if (!timeline) {
    return (
      <div class="flex items-center justify-center h-64">
        <div class="animate-pulse text-sm" style={{ color: 'var(--text-muted)' }}>Loading...</div>
      </div>
    );
  }

  const employeeMap = new Map(employees.map(e => [e.id, e]));

  return (
    <div class="h-full flex flex-col">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-4">
          <button class="btn btn-secondary" onClick={() => onOffsetChange(weekOffset - 4)}>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>
          <button class="btn btn-secondary" onClick={() => onOffsetChange(weekOffset + 4)}>
            Next
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-sm" style={{ color: 'var(--text-muted)' }}>{seats} seats available</span>
          <button class="btn btn-primary" onClick={onGenerate}>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Generate
          </button>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-4 flex-1">
        {timeline.weeks.map(week => (
          <WeekColumn key={week.weekId} week={week} employees={employeeMap} allEmployees={employees} isCurrent={week.weekId === timeline.currentWeek} seats={seats} onUpdate={(employeeIds) => onWeekUpdate(week.weekId, employeeIds)} />
        ))}
      </div>
    </div>
  );
}
