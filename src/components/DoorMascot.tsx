import { motion } from 'framer-motion';

interface Props {
  size?: number;
}

export default function DoorMascot({ size = 140 }: Props) {
  return (
    <motion.svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 200 240"
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.circle
        cx="24"
        cy="30"
        r="5"
        fill="#facc15"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 1.8, repeat: Infinity, delay: 0.2 }}
      />
      <motion.circle
        cx="176"
        cy="60"
        r="4"
        fill="#84cc16"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}
      />
      <motion.circle
        cx="160"
        cy="205"
        r="4"
        fill="#ec4899"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2, repeat: Infinity, delay: 1 }}
      />

      <rect x="40" y="30" width="120" height="190" rx="18" fill="#f5f5f4" />
      <rect
        x="40"
        y="30"
        width="120"
        height="190"
        rx="18"
        fill="none"
        stroke="#0c2c28"
        strokeOpacity="0.08"
        strokeWidth="4"
      />

      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
        transition={{ duration: 4, repeat: Infinity, times: [0, 0.92, 0.95, 0.98, 1] }}
        style={{ transformOrigin: '100px 110px' }}
      >
        <circle cx="80" cy="110" r="8" fill="#0c2c28" />
        <circle cx="120" cy="110" r="8" fill="#0c2c28" />
      </motion.g>
      <path d="M78 140 Q100 158 122 140" stroke="#0c2c28" strokeWidth="6" strokeLinecap="round" fill="none" />

      <circle cx="66" cy="128" r="7" fill="#ec4899" opacity="0.35" />
      <circle cx="134" cy="128" r="7" fill="#ec4899" opacity="0.35" />

      <circle cx="140" cy="170" r="10" fill="#d946ef" />

      <rect x="55" y="222" width="90" height="14" rx="7" fill="#84cc16" opacity="0.8" />
    </motion.svg>
  );
}
