import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { todayLocal, uid } from '../storage';
import type { HistoryResult, ItemStatus } from '../types';
import SwipeCard from '../components/SwipeCard';
import Burst from '../components/Burst';

interface Props {
  profileId: string;
  onDone: (completed: boolean) => void;
}

const CONFIRM_COLORS = ['#10b981', '#34d399', '#6ee7b7'];
const FLAG_COLORS = ['#f59e0b', '#fbbf24', '#fcd34d'];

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
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [burstStatus, setBurstStatus] = useState<ItemStatus>('confirmed');
  const savedRef = useRef(false);

  if (!profile || items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-slate-300">This checklist has no items yet.</p>
        <button
          type="button"
          onClick={() => onDone(false)}
          className="rounded-full bg-slate-800 px-5 py-2 text-white"
        >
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
    setBurstStatus(status);
    setBurstTrigger((t) => t + 1);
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
        <button
          type="button"
          onClick={() => onDone(false)}
          className="text-sm text-slate-400 active:scale-95"
        >
          Cancel
        </button>
        <p className="text-sm font-medium text-slate-300">{profileName}</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex gap-1.5">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={false}
            animate={{
              backgroundColor: i < results.length ? '#10b981' : '#1e293b',
              scaleY: i === results.length - 1 ? [1, 1.8, 1] : 1,
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className="h-1.5 flex-1 rounded-full"
          />
        ))}
      </div>

      <div className="relative flex flex-1 flex-col">
        <Burst
          trigger={burstTrigger}
          colors={burstStatus === 'confirmed' ? CONFIRM_COLORS : FLAG_COLORS}
        />
        {finished ? (
          <Summary profileName={profileName} results={results} onDone={() => onDone(true)} />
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
  const allClear = flagged.length === 0;

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-6 text-center">
      {allClear && <Burst trigger={1} colors={['#10b981', '#34d399', '#facc15', '#38bdf8', '#f472b6']} count={26} spread={220} />}

      <div className="relative flex items-center justify-center">
        {!allClear && (
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-20 w-20 rounded-full bg-amber-500/40"
          />
        )}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
          className="relative text-5xl"
        >
          {allClear ? '✅' : '⚠️'}
        </motion.div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-white">{profileName} — done</h2>
        <p className="mt-1 text-sm text-slate-400">
          {confirmed} confirmed
          {flagged.length > 0 ? `, ${flagged.length} flagged` : ''}
        </p>
      </div>

      {flagged.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="w-full rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-left"
        >
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-amber-400">
            Go double-check
          </p>
          <ul className="flex flex-col gap-1 text-sm text-amber-200">
            {flagged.map((r) => (
              <li key={r.itemId}>• {r.label}</li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.button
        type="button"
        onClick={onDone}
        whileTap={{ scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        className="mt-4 w-full rounded-2xl bg-emerald-500 py-4 font-medium text-slate-950"
      >
        Done
      </motion.button>
    </div>
  );
}
