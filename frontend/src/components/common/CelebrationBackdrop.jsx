import { motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

function SnowflakeSvg({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <g stroke="#38BDF8" strokeWidth="2" strokeLinecap="round">
        <line x1="16" y1="2" x2="16" y2="30" />
        <line x1="2" y1="16" x2="30" y2="16" />
        <line x1="6" y1="6" x2="26" y2="26" />
        <line x1="26" y1="6" x2="6" y2="26" />
        <path d="M12 6 L16 10 L20 6" />
        <path d="M12 26 L16 22 L20 26" />
        <path d="M6 12 L10 16 L6 20" />
        <path d="M26 12 L22 16 L26 20" />
      </g>
    </svg>
  );
}

function SantaSleighSvg({ className = 'w-44 h-20' }) {
  return (
    <svg viewBox="0 0 220 90" fill="none" className={className} aria-hidden="true">
      {/* Reindeer */}
      <g transform="translate(135, 22)">
        <ellipse cx="32" cy="30" rx="16" ry="9" fill="#92400E" />
        <circle cx="48" cy="20" r="7" fill="#92400E" />
        <circle cx="54" cy="20" r="2.5" fill="#EF4444" />
        <path d="M45 13 L42 3 M45 8 L49 5 M50 13 L53 3" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="38" x2="18" y2="52" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="40" y1="38" x2="46" y2="50" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      {/* Reins */}
      <path d="M100 45 Q130 50 165 44" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
      {/* Sleigh */}
      <path d="M25 58 C25 45, 88 45, 96 58 L90 70 L32 70 Z" fill="#DC2626" />
      <path d="M18 76 C35 76, 95 76, 108 68" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="42" y1="70" x2="42" y2="75" stroke="#FBBF24" strokeWidth="2.5" />
      <line x1="78" y1="70" x2="78" y2="74" stroke="#FBBF24" strokeWidth="2.5" />
      {/* Santa */}
      <circle cx="58" cy="38" r="9" fill="#FDE68A" />
      <path d="M48 34 C50 22, 66 22, 68 34 Z" fill="#DC2626" />
      <circle cx="69" cy="28" r="3" fill="#FFFFFF" />
      <path d="M50 42 C53 48, 63 48, 66 42 Z" fill="#FFFFFF" />
      <rect x="46" y="45" width="24" height="14" rx="5" fill="#DC2626" />
    </svg>
  );
}

function DiwaliRocketSvg({ className = 'w-12 h-20' }) {
  return (
    <svg viewBox="0 0 60 100" fill="none" className={className} aria-hidden="true">
      <path d="M30 8 L44 32 L16 32 Z" fill="#EF4444" />
      <rect x="21" y="32" width="18" height="34" rx="3" fill="#F59E0B" />
      <rect x="21" y="42" width="18" height="6" fill="#EC4899" />
      <path d="M25 66 L30 92 L35 66 Z" fill="#FBBF24" />
      <circle cx="30" cy="8" r="4" fill="#FDE047" />
    </svg>
  );
}

function DiyaSvg({ className = 'w-14 h-12' }) {
  return (
    <svg viewBox="0 0 80 60" fill="none" className={className} aria-hidden="true">
      <path d="M40 6 C46 16, 48 24, 40 28 C32 24, 34 16, 40 6 Z" fill="#F59E0B" />
      <path d="M40 12 C43 18, 44 23, 40 26 C36 23, 37 18, 40 12 Z" fill="#FEF08A" />
      <path d="M12 32 Q40 54 68 32 Q54 44 40 44 Q26 44 12 32 Z" fill="#B45309" />
      <ellipse cx="40" cy="32" rx="28" ry="6" fill="#D97706" />
    </svg>
  );
}

function PongalPotSvg({ className = 'w-24 h-24' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      {/* Sugarcane Left & Right */}
      <line x1="22" y1="18" x2="22" y2="108" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
      <line x1="98" y1="18" x2="98" y2="108" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
      <path d="M22 25 Q8 14 4 24" stroke="#22C55E" strokeWidth="3" fill="none" />
      <path d="M98 25 Q112 14 116 24" stroke="#22C55E" strokeWidth="3" fill="none" />
      {/* Clay Pot */}
      <ellipse cx="60" cy="84" rx="28" ry="24" fill="#B45309" />
      <path d="M36 62 L84 62 L78 72 L42 72 Z" fill="#92400E" />
      {/* Overflowing Pongal Foam */}
      <path d="M40 62 C42 46, 78 46, 80 62 C85 68, 76 74, 70 68 C64 74, 56 74, 50 68 C44 74, 35 68, 40 62 Z" fill="#FEFCE8" />
    </svg>
  );
}

function EidMoonSvg({ className = 'w-20 h-20' }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <path
        d="M58 14 C35 16, 18 35, 20 58 C22 80, 42 94, 65 90 C46 86, 36 68, 38 48 C40 31, 48 20, 58 14 Z"
        fill="#FBBF24"
      />
      <polygon points="72,30 75,38 83,38 77,43 79,51 72,46 65,51 67,43 61,38 69,38" fill="#FDE047" />
    </svg>
  );
}

function ChurchSvg({ className = 'w-24 h-28' }) {
  return (
    <svg viewBox="0 0 120 140" fill="none" className={className} aria-hidden="true">
      <line x1="60" y1="8" x2="60" y2="28" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <line x1="52" y1="16" x2="68" y2="16" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 56 L60 28 L80 56 Z" fill="#EC4899" fillOpacity="0.45" />
      <rect x="42" y="56" width="36" height="68" fill="#F9A8D4" fillOpacity="0.35" />
      <path d="M20 76 L42 64 L42 124 L20 124 Z" fill="#F9A8D4" fillOpacity="0.28" />
      <path d="M78 64 L100 76 L100 124 L78 124 Z" fill="#F9A8D4" fillOpacity="0.28" />
      <path d="M52 124 L52 98 C52 90, 68 90, 68 98 L68 124 Z" fill="#BE185D" fillOpacity="0.4" />
    </svg>
  );
}

function EasterEggSvg({ color = '#F472B6', className = 'w-8 h-10' }) {
  return (
    <svg viewBox="0 0 40 52" fill="none" className={className} aria-hidden="true">
      <path d="M20 4 C31 4, 36 22, 36 33 C36 43, 29 48, 20 48 C11 48, 4 43, 4 33 C4 22, 9 4, 20 4 Z" fill={color} fillOpacity="0.55" />
      <path d="M6 26 Q20 20 34 26" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
      <path d="M8 35 Q20 40 32 35" stroke="#FDE047" strokeWidth="2.5" fill="none" />
    </svg>
  );
}

const SNOW_POSITIONS = [6, 14, 22, 31, 40, 49, 58, 67, 76, 85, 93];
const CONFETTI_COLORS = ['#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];

export default function CelebrationBackdrop() {
  const { settings } = useStore();
  const mode = settings?.appearance?.celebration || 'none';

  if (!mode || mode === 'none') return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* CHRISTMAS: Falling SVG Snowflakes + Santa Sleigh */}
      {mode === 'christmas' && (
        <>
          {SNOW_POSITIONS.map((leftPct, i) => (
            <motion.div
              key={leftPct}
              initial={{ y: -40, opacity: 0.7 }}
              animate={{ y: '105vh', x: [0, 14, -12, 0], rotate: 180 }}
              transition={{
                duration: 7 + (i % 4) * 1.5,
                delay: (i % 5) * 0.6,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left: `${leftPct}%` }}
              className="absolute top-0"
            >
              <SnowflakeSvg className={i % 2 === 0 ? 'w-6 h-6' : 'w-4 h-4'} />
            </motion.div>
          ))}
          <motion.div
            initial={{ x: '-25vw' }}
            animate={{ x: '115vw', y: [0, -12, 6, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 opacity-80"
          >
            <SantaSleighSvg className="w-44 sm:w-56 h-24" />
          </motion.div>
        </>
      )}

      {/* DIWALI: Shooting Rockets & Flickering Diyas */}
      {mode === 'diwali' && (
        <>
          {[14, 38, 64, 86].map((leftPct, i) => (
            <motion.div
              key={leftPct}
              initial={{ y: '100vh', opacity: 0.9, scale: 0.8 }}
              animate={{ y: '8vh', opacity: [0.9, 1, 0], scale: [0.8, 1.15, 1.4] }}
              transition={{
                duration: 3.6,
                delay: i * 0.9,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{ left: `${leftPct}%` }}
              className="absolute"
            >
              <DiwaliRocketSvg className="w-10 h-16 sm:w-12 sm:h-20" />
            </motion.div>
          ))}
          {[10, 48, 86].map((leftPct, i) => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.9, 0.6] }}
              transition={{ duration: 2, delay: i * 0.4, repeat: Infinity }}
              style={{ left: `${leftPct}%` }}
              className="absolute bottom-5"
            >
              <DiyaSvg className="w-12 h-10 sm:w-16 sm:h-12" />
            </motion.div>
          ))}
        </>
      )}

      {/* PONGAL: Sugarcane & Pongal Pot + Golden Sun */}
      {mode === 'pongal' && (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 right-10 w-20 h-20 rounded-full bg-amber-300/35 border-4 border-dashed border-amber-400/55"
          />
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block absolute bottom-4 left-6 opacity-75"
          >
            <PongalPotSvg className="w-24 h-24" />
          </motion.div>
          <motion.div
            animate={{ y: [4, -4, 4] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block absolute bottom-4 right-8 opacity-75"
          >
            <PongalPotSvg className="w-24 h-24" />
          </motion.div>
        </>
      )}

      {/* NEW YEAR: Crisp Vector Confetti Ribbons */}
      {mode === 'new-year' &&
        Array.from({ length: 18 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -30, rotate: 0, opacity: 0.85 }}
            animate={{ y: '105vh', rotate: 360, opacity: [0.85, 0.9, 0.2] }}
            transition={{
              duration: 5 + (i % 4) * 1.2,
              delay: (i % 5) * 0.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{
              left: `${(i * 5.6) % 95}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            }}
            className="absolute top-0 w-3 h-5 rounded-sm"
          />
        ))}

      {/* BAKRID / EID: Golden Crescent Moon & Stars */}
      {mode === 'bakrid' && (
        <>
          <motion.div
            animate={{ y: [-6, 6, -6], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="absolute top-20 right-10"
          >
            <EidMoonSvg className="w-20 h-20" />
          </motion.div>
          {[16, 36, 56, 76].map((leftPct, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              animate={{ opacity: [0.25, 0.85, 0.25], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 2.5 + i * 0.4, repeat: Infinity }}
              style={{ left: `${leftPct}%`, top: `${18 + (i % 2) * 20}%` }}
              className="absolute w-5 h-5"
            >
              <polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill="#FBBF24" />
            </motion.svg>
          ))}
        </>
      )}

      {/* EASTER: Church Silhouette & Pastel Easter Eggs */}
      {mode === 'easter' && (
        <>
          <div className="hidden sm:block absolute bottom-3 left-6 opacity-75">
            <ChurchSvg className="w-24 h-28" />
          </div>
          {[16, 38, 64, 84].map((leftPct, i) => (
            <motion.div
              key={i}
              animate={{ y: [-8, 10, -8], rotate: [-8, 8, -8] }}
              transition={{ duration: 4.5 + i, repeat: Infinity }}
              style={{ left: `${leftPct}%`, top: `${20 + (i % 2) * 28}%` }}
              className="absolute"
            >
              <EasterEggSvg color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} />
            </motion.div>
          ))}
        </>
      )}

      {/* HOLI: Colourful Gulal Splashes */}
      {mode === 'holi' &&
        [
          { left: '10%', top: '20%', color: 'bg-pink-400/25' },
          { left: '78%', top: '18%', color: 'bg-amber-400/25' },
          { left: '22%', top: '65%', color: 'bg-emerald-400/25' },
          { left: '75%', top: '68%', color: 'bg-violet-400/25' },
        ].map((blob, i) => (
          <motion.div
            key={i}
            animate={{ scale: [0.9, 1.2, 0.9], opacity: [0.35, 0.65, 0.35] }}
            transition={{ duration: 5 + i, repeat: Infinity }}
            style={{ left: blob.left, top: blob.top }}
            className={`absolute w-36 h-36 rounded-full blur-2xl ${blob.color}`}
          />
        ))}
    </div>
  );
}
