import { motion } from 'framer-motion';

type Shape = 'circle' | 'star' | 'square';

const STICKERS: { top: string; left: string; size: number; color: string; shape: Shape; rotate: number; duration: number }[] = [
  { top: '4%', left: '78%', size: 46, color: '#ff5fa2', shape: 'star', rotate: 12, duration: 9 },
  { top: '10%', left: '8%', size: 34, color: '#3fd0ff', shape: 'circle', rotate: -10, duration: 11 },
  { top: '22%', left: '85%', size: 28, color: '#ffd23f', shape: 'square', rotate: 20, duration: 8 },
  { top: '40%', left: '4%', size: 40, color: '#a3e635', shape: 'star', rotate: -15, duration: 12 },
  { top: '58%', left: '88%', size: 36, color: '#ff8a3d', shape: 'circle', rotate: 8, duration: 10 },
  { top: '68%', left: '6%', size: 30, color: '#ff5fa2', shape: 'square', rotate: -18, duration: 9 },
  { top: '82%', left: '80%', size: 44, color: '#3fd0ff', shape: 'star', rotate: 22, duration: 13 },
  { top: '92%', left: '15%', size: 32, color: '#ffd23f', shape: 'circle', rotate: -8, duration: 10 },
];

function Shape({ shape, size, color }: { shape: Shape; size: number; color: string }) {
  if (shape === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path
          d="M12 1l2.6 7.2H22l-6 4.8 2.3 7.5-6.3-4.6L5.7 20.5 8 13 2 8.2h7.4z"
          fill={color}
          stroke="#141414"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (shape === 'square') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <rect x="2" y="2" width="20" height="20" rx="4" fill={color} stroke="#141414" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" fill={color} stroke="#141414" strokeWidth="1.6" />
    </svg>
  );
}

export default function BackgroundBlobs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
      {STICKERS.map((s, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: s.top, left: s.left }}
          animate={{ rotate: [0, s.rotate, 0], y: [0, -10, 0] }}
          transition={{ duration: s.duration, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Shape shape={s.shape} size={s.size} color={s.color} />
        </motion.div>
      ))}
    </div>
  );
}
