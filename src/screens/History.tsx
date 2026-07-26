import { useStore } from '../store';
import { todayLocal } from '../storage';
import { computeStreak } from '../selectors';
import { emojiForLabel } from '../emoji';
import DoorMascot from '../components/DoorMascot';

interface Props {
  onBack: () => void;
}

function formatDate(dateStr: string, today: string): string {
  if (dateStr === today) return 'Today';
  const d = new Date(`${dateStr}T00:00:00`);
  const yesterday = new Date(`${today}T00:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`) {
    return 'Yesterday';
  }
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function History({ onBack }: Props) {
  const { state } = useStore();
  const today = todayLocal();
  const streak = computeStreak(state.history, today);

  return (
    <div className="flex flex-1 flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="mb-6 flex items-center justify-between">
        <button type="button" onClick={onBack} className="text-sm text-slate-400 active:scale-95">
          ← Back
        </button>
        <p className="text-sm font-medium text-slate-300">History</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-teal-800 bg-teal-950/60 px-4 py-3">
        <div className="text-3xl">{streak > 0 ? '🔥' : '🚪'}</div>
        <div>
          <p className="text-sm font-medium text-white">
            {streak > 0 ? `${streak} day streak` : 'No streak yet'}
          </p>
          <p className="text-xs text-slate-400">{state.history.length} total checks logged</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {state.history.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-3 py-8 text-center">
            <DoorMascot size={110} />
            <p className="text-sm text-slate-500">
              Nothing checked yet. Run through a checklist and it'll show up here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {state.history.map((entry) => {
              const flagged = entry.results.filter((r) => r.status === 'flagged').length;
              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-teal-800 bg-teal-950 px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-white">{entry.profileName}</p>
                    <p className="text-xs text-slate-500">{formatDate(entry.date, today)}</p>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {entry.results.length - flagged} confirmed
                    {flagged > 0 ? `, ${flagged} flagged` : ''}
                    {' · '}
                    {new Date(entry.completedAt).toLocaleTimeString(undefined, {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {entry.results.map((r) => (
                      <span
                        key={r.itemId}
                        className={`text-base ${r.status === 'flagged' ? 'opacity-100' : 'opacity-50'}`}
                        title={r.label}
                      >
                        {emojiForLabel(r.label)}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="flex flex-col items-center gap-2 py-6 opacity-70">
              <DoorMascot size={80} />
              <p className="text-xs text-slate-500">That's the whole trail.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
