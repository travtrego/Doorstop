import { useStore } from '../store';
import { todayLocal } from '../storage';
import { checkedToday, computeStreak } from '../selectors';

interface Props {
  onStartSession: (profileId: string) => void;
  onManage: () => void;
  onHistory: () => void;
}

export default function Home({ onStartSession, onManage, onHistory }: Props) {
  const { state } = useStore();
  const today = todayLocal();
  const streak = computeStreak(state.history, today);
  const doneToday = checkedToday(state.history, today);

  return (
    <div className="flex flex-1 flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Doorstop</h1>
          <p className="text-sm text-slate-400">Did I actually do that?</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onHistory}
            className="rounded-full border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-300 active:scale-95"
          >
            History
          </button>
          <button
            type="button"
            onClick={onManage}
            className="rounded-full border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-300 active:scale-95"
          >
            Manage
          </button>
        </div>
      </header>

      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-3">
        <div className="text-3xl">{streak > 0 ? '🔥' : '🚪'}</div>
        <div>
          <p className="text-sm font-medium text-white">
            {streak > 0 ? `${streak} day streak` : 'No streak yet'}
          </p>
          <p className="text-xs text-slate-400">
            {doneToday ? 'Checked today — you\'re good.' : 'Not checked yet today.'}
          </p>
        </div>
      </div>

      <div className="mt-8 flex-1">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-500">
          Heading out
        </h2>

        {state.profiles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
            No checklists yet.{' '}
            <button type="button" onClick={onManage} className="text-emerald-400 underline">
              Create one
            </button>
            .
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {state.profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                disabled={profile.itemIds.length === 0}
                onClick={() => onStartSession(profile.id)}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-5 py-4 text-left active:scale-[0.98] disabled:opacity-40"
              >
                <div>
                  <p className="font-medium text-white">{profile.name}</p>
                  <p className="text-xs text-slate-400">
                    {profile.itemIds.length} item{profile.itemIds.length === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="text-xl text-slate-500">→</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
