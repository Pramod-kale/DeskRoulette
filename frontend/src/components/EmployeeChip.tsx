import type { Employee } from '../types';
import { cn } from '../lib/utils';

interface EmployeeChipProps {
  employee: Employee;
  compact?: boolean;
}

export function EmployeeChip({ employee, compact }: EmployeeChipProps) {
  const initials = employee.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  
  return (
    <div class={cn('flex items-center gap-2', !compact && 'p-2 rounded-lg')} style={{ background: compact ? 'transparent' : 'var(--bg-surface)' }}>
      <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0" style={{ background: employee.isDefault ? 'rgba(16, 185, 129, 0.2)' : 'rgba(139, 92, 246, 0.2)', color: employee.isDefault ? 'var(--success)' : 'var(--accent)' }}>
        {initials}
      </div>
      <div class="min-w-0 flex-1">
        <div class="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{employee.name}</div>
        <div class="text-xs truncate flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
          {employee.role}
          {employee.isDefault && <span style={{ color: 'var(--success)' }}>(P)</span>}
        </div>
      </div>
    </div>
  );
}
