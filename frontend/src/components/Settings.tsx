import { useState } from 'preact/hooks';
import type { Config } from '../types';

interface SettingsProps {
  config: Config;
  onClose: () => void;
  onUpdate: (updates: Partial<Config & { password?: string }>) => Promise<void>;
}

export function Settings({ config, onClose, onUpdate }: SettingsProps) {
  const [totalSeats, setTotalSeats] = useState(config.totalSeats);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updates: Partial<Config & { password?: string }> = { totalSeats };
      if (password.trim()) updates.password = password.trim();
      await onUpdate(updates);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ background: 'rgba(0, 0, 0, 0.7)' }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div class="w-full max-w-md card">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Settings</h2>
          <button class="btn btn-ghost p-1.5" onClick={onClose}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Total Office Seats</label>
              <input type="number" class="input" min="1" value={totalSeats} onInput={(e) => setTotalSeats(parseInt((e.target as HTMLInputElement).value) || 1)} />
              <p class="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Maximum employees that can be in office per week</p>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>New Password</label>
              <input type="password" class="input" placeholder="Leave blank to keep current" value={password} onInput={(e) => setPassword((e.target as HTMLInputElement).value)} />
              <p class="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Enter new password to change it</p>
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button type="button" class="btn btn-secondary flex-1" onClick={onClose}>Cancel</button>
            <button type="submit" class="btn btn-primary flex-1" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
