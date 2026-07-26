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

const CONFIRM_COLORS = ['#a3e635', '#3fd0ff', '#141414'];
const FLAG_COLORS = ['#ff8a3d', '#ff5fa2', '#141414'];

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
        <p className="font-medium text-ink/70">This checklist has no items yet.</p>
        <button
          type="button"
          onClick={() => onDone(false)}
          className="rounded-full border-[3px] border-ink bg-white px-5 py-2 font-bold text-ink shadow-[3px_3px_0_0_#141414]"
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
          className="text-sm font-bold text-ink active:scale-95"
        >
          Cancel
        </button>
        <p className="font-display text-sm text-ink">{profileName}</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex gap-1.5">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={false}
            animate={{
              backgroundColor: i < results.length ? '#a3e635' : '#ffffff',
              scaleY: i === results.length - 1 ? [1, 1.8, 1] : 1,
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className="h-2 flex-1 rounded-full border-2 border-ink"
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
      {allClear && (
        <Burst trigger={1} colors={['#ff5fa2', '#3fd0ff', '#ffd23f', '#a3e635', '#141414']} count={26} spread={220} />
      )}

      <div className="relative flex items-center justify-center">
        {!allClear && (
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-20 w-20 rounded-full bg-brutal-orange/50"
          />
        )}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
          className="relative flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-ink bg-white text-5xl shadow-[5px_5px_0_0_#141414]"
        >
          {allClear ? '✅' : '⚠️'}
        </motion.div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-ink">{profileName} — done</h2>
        <p className="mt-1 text-sm font-medium text-ink/60">
          {confirmed} confirmed
          {flagged.length > 0 ? `, ${flagged.length} flagged` : ''}
        </p>
      </div>

      {flagged.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="w-full rounded-2xl border-[3px] border-ink bg-brutal-orange p-4 text-left shadow-[4px_4px_0_0_#141414]"
        >
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink">Go double-check</p>
          <ul className="flex flex-col gap-1 text-sm font-medium text-ink">
            {flagged.map((r) => (
              <li key={r.itemId}>• {r.label}</li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.button
        type="button"
        onClick={onDone}
        whileTap={{ x: 4, y: 4, boxShadow: '0px 0px 0 0 #141414' }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        className="mt-4 w-full rounded-2xl border-[3px] border-ink bg-brutal-blue py-4 font-display text-ink shadow-[5px_5px_0_0_#141414]"
      >
        Done
      </motion.button>
    </div>
  );
}
