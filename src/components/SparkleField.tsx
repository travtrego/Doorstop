import { motion } from 'framer-motion';

const COLORS = ['#ff5fa2', '#3fd0ff', '#ffd23f', '#a3e635'];

const SPARKLES = [
  { top: '6%', left: '30%', size: 14, delay: 0 },
  { top: '15%', left: '55%', size: 10, delay: 0.8 },
  { top: '27%', left: '20%', size: 12, delay: 1.4 },
  { top: '35%', left: '68%', size: 9, delay: 0.4 },
  { top: '48%', left: '40%', size: 13, delay: 1.8 },
  { top: '62%', left: '22%', size: 10, delay: 0.6 },
  { top: '74%', left: '60%', size: 14, delay: 1.2 },
  { top: '88%', left: '35%', size: 11, delay: 0.2 },
];

function Sparkle({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z"
        fill={color}
        stroke="#141414"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SparkleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40">
      {SPARKLES.map((s, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: s.top, left: s.left }}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.7, 1.15, 0.7], rotate: [0, 25, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        >
          <Sparkle size={s.size} color={COLORS[i % COLORS.length]} />
        </motion.div>
      ))}
    </div>
  );
}
