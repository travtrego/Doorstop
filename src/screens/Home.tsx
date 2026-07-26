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

const PROFILE_COLORS = ['bg-brutal-pink', 'bg-brutal-blue', 'bg-brutal-yellow', 'bg-brutal-lime'];

export default function Home({ celebrateTrigger, onStartSession, onManage, onHistory }: Props) {
  const { state } = useStore();
  const today = todayLocal();
  const streak = computeStreak(state.history, today);
  const doneToday = checkedToday(state.history, today);

  return (
    <div className="flex flex-1 flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-tight text-ink">Doorstop</h1>
          <p className="text-sm font-medium text-ink/60">Did I actually do that?</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onHistory}
            className="rounded-full border-[3px] border-ink bg-white px-3 py-2 text-sm font-bold text-ink shadow-[3px_3px_0_0_#141414] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            History
          </button>
          <button
            type="button"
            onClick={onManage}
            className="rounded-full border-[3px] border-ink bg-white px-3 py-2 text-sm font-bold text-ink shadow-[3px_3px_0_0_#141414] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            Manage
          </button>
        </div>
      </header>

      <motion.div
        key={celebrateTrigger}
        initial={celebrateTrigger > 0 ? { scale: 0.85 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        className="relative mt-6 flex items-center gap-3 rounded-2xl border-[3px] border-ink bg-brutal-yellow px-4 py-3 shadow-[5px_5px_0_0_#141414]"
      >
        {celebrateTrigger > 0 && (
          <Burst
            trigger={celebrateTrigger}
            colors={['#ff5fa2', '#3fd0ff', '#a3e635', '#141414']}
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
          <p className="text-sm font-bold text-ink">
            {streak > 0 ? `${streak} day streak` : 'No streak yet'}
          </p>
          <p className="text-xs font-medium text-ink/70">
            {doneToday ? 'Checked today — you\'re good.' : 'Not checked yet today.'}
          </p>
        </div>
      </motion.div>

      <div className="mt-8 flex flex-1 flex-col">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink/50">Heading out</h2>

        {state.profiles.length === 0 ? (
          <div className="rounded-2xl border-[3px] border-dashed border-ink p-6 text-center text-sm font-medium text-ink/60">
            No checklists yet.{' '}
            <button type="button" onClick={onManage} className="font-bold text-ink underline decoration-brutal-pink decoration-4 underline-offset-2">
              Create one
            </button>
            .
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {state.profiles.map((profile, i) => (
              <motion.button
                key={profile.id}
                type="button"
                disabled={profile.itemIds.length === 0}
                onClick={() => onStartSession(profile.id)}
                whileTap={{ x: 4, y: 4, boxShadow: '0px 0px 0 0 #141414' }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className={`flex w-full items-center justify-between rounded-2xl border-[3px] border-ink px-5 py-4 text-left shadow-[5px_5px_0_0_#141414] disabled:opacity-40 ${PROFILE_COLORS[i % PROFILE_COLORS.length]}`}
              >
                <div>
                  <p className="font-bold text-ink">{profile.name}</p>
                  <p className="text-xs font-medium text-ink/70">
                    {profile.itemIds.length} item{profile.itemIds.length === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="text-xl text-ink">→</span>
              </motion.button>
            ))}
          </div>
        )}

        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 opacity-80">
          <DoorMascot size={90} />
          <p className="text-xs font-bold text-ink/50">Ready when you are.</p>
        </div>
      </div>
    </div>
  );
}
