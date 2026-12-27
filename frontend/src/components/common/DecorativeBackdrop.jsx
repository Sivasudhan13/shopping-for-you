import { motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

const FLOATING_FLOWERS = [
  { emoji: '🌸', top: '6%', left: '4%', delay: 0, size: 'text-2xl' },
  { emoji: '🪷', top: '14%', right: '5%', delay: 0.6, size: 'text-3xl' },
  { emoji: '🌺', top: '32%', left: '2%', delay: 1.1, size: 'text-2xl' },
  { emoji: '🌼', top: '48%', right: '3%', delay: 0.4, size: 'text-2xl' },
  { emoji: '🌸', top: '68%', left: '3%', delay: 0.9, size: 'text-3xl' },
  { emoji: '✨', top: '82%', right: '6%', delay: 0.2, size: 'text-2xl' },
];

export function KolamMandala({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="100"
        cy="100"
        r="86"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      <circle cx="100" cy="100" r="62" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="24" stroke="currentColor" strokeWidth="1.5" />
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 30} 100 100)`}>
          <path
            d="M100 16 C112 36, 112 56, 100 72 C88 56, 88 36, 100 16 Z"
            stroke="currentColor"
            strokeWidth="1.3"
            fill="currentColor"
            fillOpacity="0.08"
          />
          <circle cx="100" cy="10" r="2.5" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

function JhumkaSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 80 120" fill="none" aria-hidden="true" className={className}>
      {/* Hook & Stud */}
      <circle cx="40" cy="14" r="6" stroke="currentColor" strokeWidth="2.5" fill="currentColor" fillOpacity="0.18" />
      <line x1="40" y1="20" x2="40" y2="30" stroke="currentColor" strokeWidth="2.5" />
      {/* Bell Dome */}
      <path
        d="M20 64 C20 40, 60 40, 60 64 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <line x1="18" y1="64" x2="62" y2="64" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Pearl Drops */}
      {[22, 31, 40, 49, 58].map((x, idx) => (
        <g key={x}>
          <line x1={x} y1="64" x2={x} y2={idx === 2 ? 84 : 76} stroke="currentColor" strokeWidth="1.8" />
          <circle cx={x} cy={idx === 2 ? 88 : 80} r="3.5" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

function ChainNecklaceSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 120 100" fill="none" aria-hidden="true" className={className}>
      <path
        d="M15 15 C30 70, 90 70, 105 15"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
      <path
        d="M26 18 C40 58, 80 58, 94 18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Pendant */}
      <path
        d="M60 57 L68 72 L60 85 L52 72 Z"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="currentColor"
        fillOpacity="0.2"
      />
      <circle cx="60" cy="91" r="3" fill="currentColor" />
    </svg>
  );
}

export function FloralVineDivider({ label = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, scaleX: 0.7 }}
      whileInView={{ opacity: 1, scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-center gap-3 select-none"
      aria-hidden="true"
    >
      <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-primary/40 to-primary/70 rounded-full" />
      <motion.span
        initial={{ rotate: -25, scale: 0.6 }}
        whileInView={{ rotate: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-lg sm:text-xl"
      >
        🌿🌸
      </motion.span>
      {label && (
        <span className="text-[11px] font-bold uppercase tracking-widest text-primary-dark px-2">
          {label}
        </span>
      )}
      <motion.span
        initial={{ rotate: 25, scale: 0.6 }}
        whileInView={{ rotate: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-lg sm:text-xl"
      >
        🌺🌿
      </motion.span>
      <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-primary/40 to-primary/70 rounded-full" />
    </motion.div>
  );
}

export default function DecorativeBackdrop() {
  const { settings } = useStore();
  const enabled = settings?.appearance?.showDecorativeAnimations !== false;

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Rotating Kolam Mandalas */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        className="absolute -top-24 -left-24 w-72 h-72 text-primary/15"
      >
        <KolamMandala className="w-full h-full" />
      </motion.div>

      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
        className="absolute top-[42%] -right-28 w-80 h-80 text-secondary/35"
      >
        <KolamMandala className="w-full h-full" />
      </motion.div>

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 100, repeat: Infinity, ease: 'linear' }}
        className="absolute -bottom-24 left-[12%] w-64 h-64 text-primary/15"
      >
        <KolamMandala className="w-full h-full" />
      </motion.div>

      {/* Swaying Jhumkas (Jimikki), Earrings (Kammal) & Chain Necklace */}
      <motion.div
        animate={{ rotate: [-6, 6, -6], y: [0, 6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="hidden md:block absolute top-24 right-10 w-16 h-24 text-primary/30"
      >
        <JhumkaSvg className="w-full h-full" />
      </motion.div>

      <motion.div
        animate={{ rotate: [5, -5, 5], y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="hidden md:block absolute top-[58%] left-6 w-14 h-20 text-primary/25"
      >
        <JhumkaSvg className="w-full h-full" />
      </motion.div>

      <motion.div
        animate={{ y: [-6, 6, -6], scale: [1, 1.04, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:block absolute top-[26%] right-6 w-24 h-20 text-primary/25"
      >
        <ChainNecklaceSvg className="w-full h-full" />
      </motion.div>

      {/* Floating Flowers & Sparkles */}
      {FLOATING_FLOWERS.map((f, idx) => (
        <motion.span
          key={idx}
          initial={{ y: 0, opacity: 0.2 }}
          animate={{
            y: [-8, 10, -8],
            rotate: [-6, 6, -6],
            opacity: [0.22, 0.42, 0.22],
          }}
          transition={{
            duration: 5 + idx,
            delay: f.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ top: f.top, left: f.left, right: f.right }}
          className={`absolute ${f.size} select-none hidden sm:block`}
        >
          {f.emoji}
        </motion.span>
      ))}
    </div>
  );
}
