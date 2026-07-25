import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
}

interface Props {
  /** Increment to fire a new burst; 0 means "never fired". */
  trigger: number;
  colors: string[];
  count?: number;
  spread?: number;
}

export default function Burst({ trigger, colors, count = 16, spread = 150 }: Props) {
  if (trigger === 0) return null;

  const particles: Particle[] = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    return {
      id: i,
      angle,
      distance: spread * (0.6 + Math.random() * 0.5),
      size: 6 + Math.random() * 7,
      color: colors[i % colors.length],
    };
  });

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible">
      <AnimatePresence>
        <motion.div key={trigger} className="relative h-0 w-0">
          {particles.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos(p.angle) * p.distance,
                y: Math.sin(p.angle) * p.distance,
                opacity: 0,
                scale: 0.3,
              }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                width: p.size,
                height: p.size,
                borderRadius: '9999px',
                background: p.color,
                marginLeft: -p.size / 2,
                marginTop: -p.size / 2,
              }}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
