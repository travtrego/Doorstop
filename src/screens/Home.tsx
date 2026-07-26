import { motion } from 'framer-motion';
import { useStore } from '../store';
import { todayLocal } from '../storage';
import { checkedToday, computeStreak } from '../selectors';
import Burst from '../components/Burst';
import DoorMascot from '../components/DoorMascot';

interface Props {
  celebrateTrigger: number;
  onStartSession: (profileId: string) => void;
  onManage: () => void;
  onHistory: () => void;
}

const PROFILE_GRADIENTS = [
  'from-fuchsia-500 to-lime-400',
  'from-amber-400 to-cyan-400',
  'from-lime-400 to-fuchsia-500',
  'from-cyan-400 to-amber-400',
];

export default function Home({ celebrateTrigger, onStartSession, onManage, onHistory }: Props) {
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
            className="rounded-full border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-slate-300 active:scale-95"
          >
            History
          </button>
          <button
            type="button"
            onClick={onManage}
            className="rounded-full border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-slate-300 active:scale-95"
          >
            Manage
          </button>
        </div>
      </header>

      <div className="mt-6 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-amber-400 to-lime-400 p-[1.5px] shadow-lg shadow-fuchsia-500/10">
        <motion.div
          key={celebrateTrigger}
          initial={celebrateTrigger > 0 ? { scale: 0.85 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
          className="relative flex items-center gap-3 rounded-[15px] bg-teal-950 px-4 py-3"
        >
          {celebrateTrigger > 0 && (
            <Burst
              trigger={celebrateTrigger}
              colors={['#84cc16', '#ec4899', '#facc15', '#2dd4bf']}
              count={20}
              spread={130}
            />
          )}
          <motion.div
            className="text-3xl"
            animate={
              streak > 0
                ? { rotate: [-4, 4, -4], scale: [1, 1.1, 1] }
                : { rotate: 0, scale: 1 }
            }
            transition={streak > 0 ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : undefined}
          >
            {streak > 0 ? '🔥' : '🚪'}
          </motion.div>
          <div>
            <p className="text-sm font-medium text-white">
              {streak > 0 ? `${streak} day streak` : 'No streak yet'}
            </p>
            <p className="text-xs text-slate-400">
              {doneToday ? 'Checked today — you\'re good.' : 'Not checked yet today.'}
            </p>
          </div>
        </motion.div>
      </div>

      <div className="mt-8 flex flex-1 flex-col">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-500">
          Heading out
        </h2>

        {state.profiles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-teal-800 p-6 text-center text-sm text-slate-400">
            No checklists yet.{' '}
            <button type="button" onClick={onManage} className="text-fuchsia-400 underline">
              Create one
            </button>
            .
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {state.profiles.map((profile, i) => (
              <div
                key={profile.id}
                className={`rounded-2xl bg-gradient-to-r p-[1.5px] ${PROFILE_GRADIENTS[i % PROFILE_GRADIENTS.length]}`}
              >
                <motion.button
                  type="button"
                  disabled={profile.itemIds.length === 0}
                  onClick={() => onStartSession(profile.id)}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="flex w-full items-center justify-between rounded-[15px] bg-teal-950 px-5 py-4 text-left disabled:opacity-40"
                >
                  <div>
                    <p className="font-medium text-white">{profile.name}</p>
                    <p className="text-xs text-slate-400">
                      {profile.itemIds.length} item{profile.itemIds.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <span className="text-xl text-slate-500">→</span>
                </motion.button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 opacity-70">
          <DoorMascot size={90} />
          <p className="text-xs text-slate-500">Ready when you are.</p>
        </div>
      </div>
    </div>
  );
}
