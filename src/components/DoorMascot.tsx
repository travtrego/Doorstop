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
      animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.g
        animate={{ opacity: [0.4, 1, 0.4], rotate: [0, 20, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, delay: 0.2 }}
        style={{ transformOrigin: '24px 30px' }}
      >
        <path
          d="M24 20 L27 27 L34 30 L27 33 L24 40 L21 33 L14 30 L21 27 Z"
          fill="#ffd23f"
          stroke="#141414"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.g>
      <motion.g
        animate={{ opacity: [0.3, 1, 0.3], rotate: [0, -20, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}
        style={{ transformOrigin: '176px 56px' }}
      >
        <path
          d="M176 47 L179 54 L186 56 L179 59 L176 66 L173 59 L166 56 L173 54 Z"
          fill="#a3e635"
          stroke="#141414"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.g>
      <motion.g
        animate={{ opacity: [0.3, 1, 0.3], rotate: [0, 20, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: 1 }}
        style={{ transformOrigin: '160px 205px' }}
      >
        <path
          d="M160 197 L163 204 L170 206 L163 209 L160 216 L157 209 L150 206 L157 204 Z"
          fill="#ff5fa2"
          stroke="#141414"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.g>

      <rect x="42" y="32" width="116" height="186" rx="14" fill="#3fd0ff" transform="translate(6 6)" />
      <rect x="42" y="32" width="116" height="186" rx="14" fill="#ffffff" stroke="#141414" strokeWidth="7" />

      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
        transition={{ duration: 4, repeat: Infinity, times: [0, 0.92, 0.95, 0.98, 1] }}
        style={{ transformOrigin: '100px 110px' }}
      >
        <circle cx="80" cy="110" r="9" fill="#141414" />
        <circle cx="120" cy="110" r="9" fill="#141414" />
      </motion.g>
      <path
        d="M76 138 Q100 160 124 138"
        stroke="#141414"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />

      <circle cx="64" cy="126" r="9" fill="#ff5fa2" opacity="0.6" />
      <circle cx="136" cy="126" r="9" fill="#ff5fa2" opacity="0.6" />

      <circle cx="140" cy="172" r="11" fill="#ffd23f" stroke="#141414" strokeWidth="4" />

      <rect x="52" y="222" width="96" height="16" rx="8" fill="#a3e635" stroke="#141414" strokeWidth="4" />
    </motion.svg>
  );
}
