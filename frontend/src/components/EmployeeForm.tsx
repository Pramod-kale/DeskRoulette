import { useState } from 'preact/hooks';

interface EmployeeFormProps {
  onClose: () => void;
  onSubmit: (name: string, role: string, isDefault: boolean) => Promise<void>;
}

export function EmployeeForm({ onClose, onSubmit }: EmployeeFormProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    setLoading(true);
    try {
      await onSubmit(name.trim(), role.trim(), isDefault);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ background: 'rgba(0, 0, 0, 0.7)' }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div class="w-full max-w-md card">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Add Employee</h2>
          <button class="btn btn-ghost p-1.5" onClick={onClose}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Name</label>
              <input type="text" class="input" placeholder="John Doe" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} autoFocus />
            </div>

            <div>
              <label class="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Role</label>
              <input type="text" class="input" placeholder="Developer" value={role} onInput={(e) => setRole((e.target as HTMLInputElement).value)} />
            </div>

            <div class="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--bg-surface)' }}>
              <input type="checkbox" id="isDefault" checked={isDefault} onChange={(e) => setIsDefault((e.target as HTMLInputElement).checked)} class="w-4 h-4 rounded" style={{ accentColor: 'var(--accent)' }} />
              <div>
                <label for="isDefault" class="text-sm font-medium cursor-pointer" style={{ color: 'var(--text-primary)' }}>Permanent Employee</label>
                <p class="text-xs" style={{ color: 'var(--text-muted)' }}>Always allocated, skips rotation</p>
              </div>
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button type="button" class="btn btn-secondary flex-1" onClick={onClose}>Cancel</button>
            <button type="submit" class="btn btn-primary flex-1" disabled={loading || !name.trim() || !role.trim()}>
              {loading ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
