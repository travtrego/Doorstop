import { useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { todayLocal, uid } from '../storage';
import type { HistoryResult, ItemStatus } from '../types';
import SwipeCard from '../components/SwipeCard';

interface Props {
  profileId: string;
  onDone: () => void;
}

export default function Session({ profileId, onDone }: Props) {
  const { state, completeSession } = useStore();
  const profile = state.profiles.find((p) => p.id === profileId);
  const items = useMemo(
    () =>
      (profile?.itemIds ?? [])
        .map((id) => state.items.find((i) => i.id === id))
        .filter((i): i is NonNullable<typeof i> => Boolean(i)),
    [profile?.itemIds, state.items],
  );

  const [results, setResults] = useState<HistoryResult[]>([]);
  const savedRef = useRef(false);

  if (!profile || items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-slate-300">This checklist has no items yet.</p>
        <button type="button" onClick={onDone} className="rounded-full bg-slate-800 px-5 py-2 text-white">
          Back
        </button>
      </div>
    );
  }

  const profileName = profile.name;
  const finished = results.length === items.length;

  function handleSwiped(status: ItemStatus) {
    const item = items[results.length];
    const next = [...results, { itemId: item.id, label: item.label, status }];
    setResults(next);
    if (next.length === items.length && !savedRef.current) {
      savedRef.current = true;
      completeSession({
        id: uid(),
        profileId,
        profileName,
        date: todayLocal(),
        completedAt: Date.now(),
        results: next,
      });
    }
  }

  return (
    <div className="flex flex-1 flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="mb-6 flex items-center justify-between">
        <button type="button" onClick={onDone} className="text-sm text-slate-400 active:scale-95">
          Cancel
        </button>
        <p className="text-sm font-medium text-slate-300">{profileName}</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex gap-1.5">
        {items.map((item, i) => (
          <div
            key={item.id}
            className={`h-1.5 flex-1 rounded-full ${i < results.length ? 'bg-emerald-500' : 'bg-slate-800'}`}
          />
        ))}
      </div>

      {finished ? (
        <Summary profileName={profileName} results={results} onDone={onDone} />
      ) : (
        <SwipeCard
          key={items[results.length].id}
          label={items[results.length].label}
          index={results.length}
          total={items.length}
          onSwiped={handleSwiped}
        />
      )}
    </div>
  );
}

function Summary({
  profileName,
  results,
  onDone,
}: {
  profileName: string;
  results: HistoryResult[];
  onDone: () => void;
}) {
  const flagged = results.filter((r) => r.status === 'flagged');
  const confirmed = results.length - flagged.length;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <div className="text-5xl">{flagged.length === 0 ? '✅' : '⚠️'}</div>
      <div>
        <h2 className="text-2xl font-semibold text-white">{profileName} — done</h2>
        <p className="mt-1 text-sm text-slate-400">
          {confirmed} confirmed
          {flagged.length > 0 ? `, ${flagged.length} flagged` : ''}
        </p>
      </div>

      {flagged.length > 0 && (
        <div className="w-full rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-left">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-amber-400">
            Go double-check
          </p>
          <ul className="flex flex-col gap-1 text-sm text-amber-200">
            {flagged.map((r) => (
              <li key={r.itemId}>• {r.label}</li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={onDone}
        className="mt-4 w-full rounded-2xl bg-emerald-500 py-4 font-medium text-slate-950 active:scale-95"
      >
        Done
      </button>
    </div>
  );
}
