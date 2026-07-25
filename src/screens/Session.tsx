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

const CONFIRM_COLORS = ['#65a30d', '#84cc16', '#a3e635'];
const FLAG_COLORS = ['#c2410c', '#ea580c', '#fb923c'];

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
        <p className="text-stone-300">This checklist has no items yet.</p>
        <button
          type="button"
          onClick={() => onDone(false)}
          className="rounded-full bg-stone-800 px-5 py-2 text-white"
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
          className="text-sm text-stone-400 active:scale-95"
        >
          Cancel
        </button>
        <p className="text-sm font-medium text-stone-300">{profileName}</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex gap-1.5">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={false}
            animate={{
              backgroundColor: i < results.length ? '#84cc16' : '#292524',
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
      {allClear && <Burst trigger={1} colors={['#65a30d', '#84cc16', '#facc15', '#ea580c', '#eab308']} count={26} spread={220} />}

      <div className="relative flex items-center justify-center">
        {!allClear && (
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-20 w-20 rounded-full bg-orange-500/40"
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
        <p className="mt-1 text-sm text-stone-400">
          {confirmed} confirmed
          {flagged.length > 0 ? `, ${flagged.length} flagged` : ''}
        </p>
      </div>

      {flagged.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="w-full rounded-2xl border border-orange-500/30 bg-orange-500/5 p-4 text-left"
        >
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-orange-400">
            Go double-check
          </p>
          <ul className="flex flex-col gap-1 text-sm text-orange-200">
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
        className="mt-4 w-full rounded-2xl bg-amber-500 py-4 font-medium text-stone-950"
      >
        Done
      </motion.button>
    </div>
  );
}
