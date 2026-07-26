import { motion } from 'framer-motion';

const COLORS = ['#ec4899', '#84cc16', '#facc15', '#2dd4bf'];

const SPARKLES = [
  { top: '6%', left: '12%', size: 6, delay: 0 },
  { top: '9%', left: '82%', size: 4, delay: 0.4 },
  { top: '15%', left: '45%', size: 5, delay: 0.8 },
  { top: '22%', left: '90%', size: 3, delay: 1.2 },
  { top: '28%', left: '8%', size: 4, delay: 1.6 },
  { top: '34%', left: '65%', size: 6, delay: 0.2 },
  { top: '41%', left: '25%', size: 3, delay: 0.6 },
  { top: '47%', left: '85%', size: 5, delay: 1 },
  { top: '53%', left: '5%', size: 4, delay: 1.4 },
  { top: '59%', left: '55%', size: 3, delay: 1.8 },
  { top: '65%', left: '75%', size: 6, delay: 0.3 },
  { top: '71%', left: '18%', size: 4, delay: 0.7 },
  { top: '78%', left: '40%', size: 5, delay: 1.1 },
  { top: '84%', left: '88%', size: 3, delay: 1.5 },
  { top: '90%', left: '10%', size: 4, delay: 1.9 },
  { top: '95%', left: '60%', size: 5, delay: 0.5 },
];

export default function SparkleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPARKLES.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            background: COLORS[i % COLORS.length],
          }}
          animate={{ opacity: [0.15, 0.9, 0.15], scale: [0.8, 1.3, 0.8] }}
          transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}
