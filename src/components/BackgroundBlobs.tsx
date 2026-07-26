import { motion } from 'framer-motion';

const BLOBS = [
  { top: '-15%', left: '-15%', size: 320, color: 'bg-fuchsia-600/25', dx: 30, dy: 20, duration: 14 },
  { top: '55%', left: '70%', size: 340, color: 'bg-lime-500/20', dx: -25, dy: 25, duration: 17 },
  { top: '-10%', left: '55%', size: 260, color: 'bg-amber-500/20', dx: 20, dy: -20, duration: 12 },
  { top: '75%', left: '-10%', size: 280, color: 'bg-cyan-500/15', dx: -20, dy: -25, duration: 16 },
  { top: '35%', left: '30%', size: 300, color: 'bg-fuchsia-500/10', dx: 15, dy: 15, duration: 20 },
];

export default function BackgroundBlobs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {BLOBS.map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-3xl ${b.color}`}
          style={{ top: b.top, left: b.left, width: b.size, height: b.size }}
          animate={{ x: [0, b.dx, 0], y: [0, b.dy, 0] }}
          transition={{ duration: b.duration, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}
