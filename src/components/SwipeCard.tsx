import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { emojiForLabel } from '../emoji';

interface Props {
  label: string;
  index: number;
  total: number;
  onSwiped: (status: 'confirmed' | 'flagged') => void;
}

const THRESHOLD = 110;

export default function SwipeCard({ label, index, total, onSwiped }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-22, 22]);
  const scale = useTransform(x, [-250, 0, 250], [1.03, 1, 1.03]);
  const confirmOpacity = useTransform(x, [15, 110], [0, 1]);
  const confirmScale = useTransform(x, [15, 110], [0.5, 1.25]);
  const flagOpacity = useTransform(x, [-110, -15], [1, 0]);
  const flagScale = useTransform(x, [-110, -15], [1.25, 0.5]);
  const washOpacity = useTransform(x, [-200, -20, 0, 20, 200], [0.6, 0, 0, 0, 0.6]);
  const washColor = useTransform(x, (v) => (v > 0 ? 'rgb(163,230,53)' : 'rgb(255,138,61)'));

  function buzz(pattern: number | number[]) {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  }

  function fling(status: 'confirmed' | 'flagged') {
    buzz(status === 'confirmed' ? 18 : [12, 40, 12]);
    const targetX = status === 'confirmed' ? 900 : -900;
    void animate(x, targetX, { duration: 0.35, ease: 'easeIn' }).then(() => onSwiped(status));
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > THRESHOLD || info.velocity.x > 700) {
      fling('confirmed');
    } else if (info.offset.x < -THRESHOLD || info.velocity.x < -700) {
      fling('flagged');
    } else {
      void animate(x, 0, { type: 'spring', stiffness: 500, damping: 26 });
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <motion.div
        style={{ x, rotate, scale }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={1}
        onDragEnd={handleDragEnd}
        initial={{ scale: 0.9, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="relative flex flex-1 cursor-grab touch-none select-none flex-col items-center justify-center overflow-hidden rounded-3xl border-[3px] border-ink bg-white p-8 text-center shadow-[7px_7px_0_0_#141414] active:cursor-grabbing"
      >
        <motion.div
          style={{ opacity: washOpacity, backgroundColor: washColor }}
          className="pointer-events-none absolute inset-0"
        />

        <motion.div
          style={{ opacity: confirmOpacity, scale: confirmScale }}
          className="absolute top-6 left-6 rotate-[-12deg] rounded-lg border-[3px] border-ink bg-brutal-lime px-3 py-1 text-lg font-display tracking-wide text-ink shadow-[3px_3px_0_0_#141414]"
        >
          CONFIRMED
        </motion.div>
        <motion.div
          style={{ opacity: flagOpacity, scale: flagScale }}
          className="absolute top-6 right-6 rotate-[12deg] rounded-lg border-[3px] border-ink bg-brutal-orange px-3 py-1 text-lg font-display tracking-wide text-ink shadow-[3px_3px_0_0_#141414]"
        >
          NOT SURE
        </motion.div>

        <p className="text-xs font-bold uppercase tracking-widest text-ink/40">
          {index + 1} / {total}
        </p>
        <div className="mt-6 text-5xl">{emojiForLabel(label)}</div>
        <p className="mt-4 text-3xl font-display text-ink">{label}</p>
        <p className="mt-8 text-xs font-medium text-ink/40">
          Swipe right to confirm, left if you're not sure
        </p>
      </motion.div>

      <div className="mt-6 flex gap-4">
        <motion.button
          type="button"
          onClick={() => fling('flagged')}
          whileTap={{ x: 3, y: 3, boxShadow: '0px 0px 0 0 #141414' }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="flex-1 rounded-2xl border-[3px] border-ink bg-brutal-orange py-4 font-bold text-ink shadow-[4px_4px_0_0_#141414]"
        >
          Not sure
        </motion.button>
        <motion.button
          type="button"
          onClick={() => fling('confirmed')}
          whileTap={{ x: -3, y: 3, boxShadow: '0px 0px 0 0 #141414' }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="flex-1 rounded-2xl border-[3px] border-ink bg-brutal-lime py-4 font-bold text-ink shadow-[4px_4px_0_0_#141414]"
        >
          Confirmed
        </motion.button>
      </div>
    </div>
  );
}
