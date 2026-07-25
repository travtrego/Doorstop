import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import type { PanInfo } from 'framer-motion';

interface Props {
  label: string;
  index: number;
  total: number;
  onSwiped: (status: 'confirmed' | 'flagged') => void;
}

const THRESHOLD = 110;

export default function SwipeCard({ label, index, total, onSwiped }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-14, 14]);
  const confirmOpacity = useTransform(x, [20, 120], [0, 1]);
  const flagOpacity = useTransform(x, [-120, -20], [1, 0]);

  function fling(status: 'confirmed' | 'flagged') {
    const target = status === 'confirmed' ? 600 : -600;
    void animate(x, target, { duration: 0.25, ease: 'easeIn' }).then(() => onSwiped(status));
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > THRESHOLD || info.velocity.x > 700) {
      fling('confirmed');
    } else if (info.offset.x < -THRESHOLD || info.velocity.x < -700) {
      fling('flagged');
    } else {
      void animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 });
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <motion.div
        style={{ x, rotate }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={1}
        onDragEnd={handleDragEnd}
        className="relative flex flex-1 cursor-grab touch-none select-none flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center shadow-xl active:cursor-grabbing"
      >
        <motion.div
          style={{ opacity: confirmOpacity }}
          className="absolute top-6 left-6 rotate-[-12deg] rounded-lg border-4 border-emerald-400 px-3 py-1 text-lg font-bold tracking-wide text-emerald-400"
        >
          CONFIRMED
        </motion.div>
        <motion.div
          style={{ opacity: flagOpacity }}
          className="absolute top-6 right-6 rotate-[12deg] rounded-lg border-4 border-amber-400 px-3 py-1 text-lg font-bold tracking-wide text-amber-400"
        >
          NOT SURE
        </motion.div>
        <p className="text-xs uppercase tracking-widest text-slate-500">
          {index + 1} / {total}
        </p>
        <p className="mt-6 text-3xl font-semibold text-white">{label}</p>
        <p className="mt-8 text-xs text-slate-500">Swipe right to confirm, left if you're not sure</p>
      </motion.div>

      <div className="mt-6 flex gap-4">
        <button
          type="button"
          onClick={() => fling('flagged')}
          className="flex-1 rounded-2xl border border-amber-500/40 bg-amber-500/10 py-4 font-medium text-amber-300 active:scale-95"
        >
          Not sure
        </button>
        <button
          type="button"
          onClick={() => fling('confirmed')}
          className="flex-1 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 py-4 font-medium text-emerald-300 active:scale-95"
        >
          Confirmed
        </button>
      </div>
    </div>
  );
}
