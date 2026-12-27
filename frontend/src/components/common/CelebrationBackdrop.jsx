import { motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

const SNOWFLAKES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  left: `${(i * 5.7) % 96}%`,
  duration: 6 + (i % 5) * 1.4,
  delay: (i % 6) * 0.6,
  size: i % 3 === 0 ? 'text-xl' : 'text-sm',
}));

const CONFETTI = Array.from({ length: 16 }).map((_, i) => ({
  id: i,
  left: `${(i * 6.3) % 95}%`,
  emoji: ['🎊', '🎉', '✨', '🥳'][i % 4],
  duration: 5 + (i % 4) * 1.2,
  delay: (i % 5) * 0.5,
}));

export default function CelebrationBackdrop() {
  const { settings } = useStore();
  const mode = settings?.appearance?.celebration || 'none';

  if (!mode || mode === 'none') return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* CHRISTMAS: Falling Snow + Santa Sleigh Gliding */}
      {mode === 'christmas' && (
        <>
          {SNOWFLAKES.map((s) => (
            <motion.span
              key={s.id}
              initial={{ y: -30, opacity: 0.7 }}
              animate={{ y: '105vh', x: [0, 18, -14, 0], opacity: [0.7, 0.9, 0.3] }}
              transition={{
                duration: s.duration,
                delay: s.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left: s.left }}
              className={`absolute top-0 ${s.size} text-sky-400/75`}
            >
              ❄️
            </motion.span>
          ))}
          <motion.div
            initial={{ x: '-20vw' }}
            animate={{ x: '115vw', y: [0, -14, 8, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 text-3xl sm:text-4xl opacity-65 whitespace-nowrap"
          >
            🎅🛷🦌🦌✨
          </motion.div>
          <span className="hidden sm:block absolute bottom-6 left-6 text-4xl opacity-35">
            🎄🎁
          </span>
        </>
      )}

      {/* DIWALI: Shooting Rockets & Glowing Diyas */}
      {mode === 'diwali' && (
        <>
          {[15, 38, 65, 84].map((leftPct, i) => (
            <motion.div
              key={leftPct}
              initial={{ y: '100vh', opacity: 0.85, scale: 0.8 }}
              animate={{ y: '10vh', opacity: [0.85, 1, 0], scale: [0.8, 1.25, 1.6] }}
              transition={{
                duration: 3.4,
                delay: i * 0.9,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{ left: `${leftPct}%` }}
              className="absolute text-2xl sm:text-3xl"
            >
              🚀🎆
            </motion.div>
          ))}
          {[12, 48, 86].map((leftPct, i) => (
            <motion.span
              key={i}
              animate={{ scale: [1, 1.15, 1], opacity: [0.45, 0.75, 0.45] }}
              transition={{ duration: 2.2, delay: i * 0.5, repeat: Infinity }}
              style={{ left: `${leftPct}%` }}
              className="absolute bottom-6 text-3xl"
            >
              🪔✨
            </motion.span>
          ))}
        </>
      )}

      {/* PONGAL: Sugarcane & Pongal Pot + Sunbeams */}
      {mode === 'pongal' && (
        <>
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 right-10 text-5xl opacity-30"
          >
            ☀️
          </motion.span>
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex items-end gap-2 absolute bottom-5 left-6 text-4xl opacity-40"
          >
            <span>🎋</span>
            <span>🍯</span>
            <span>🎋</span>
          </motion.div>
          <motion.div
            animate={{ y: [4, -4, 4] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex items-end gap-2 absolute bottom-5 right-8 text-4xl opacity-40"
          >
            <span>🌾</span>
            <span>☀️</span>
            <span>🌾</span>
          </motion.div>
        </>
      )}

      {/* NEW YEAR: Confetti & Sparkles */}
      {mode === 'new-year' &&
        CONFETTI.map((c) => (
          <motion.span
            key={c.id}
            initial={{ y: -30, rotate: 0, opacity: 0.75 }}
            animate={{ y: '105vh', rotate: 360, opacity: [0.75, 0.85, 0.2] }}
            transition={{
              duration: c.duration,
              delay: c.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: c.left }}
            className="absolute top-0 text-xl sm:text-2xl"
          >
            {c.emoji}
          </motion.span>
        ))}

      {/* BAKRID / EID: Crescent Moon & Twinkling Stars */}
      {mode === 'bakrid' && (
        <>
          <motion.span
            animate={{ y: [-6, 6, -6], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="absolute top-20 right-12 text-5xl"
          >
            🌙
          </motion.span>
          <span className="hidden sm:block absolute bottom-6 left-8 text-4xl opacity-30">
            🕌✨
          </span>
          {[18, 35, 55, 75, 90].map((leftPct, i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 2.5 + i * 0.4, repeat: Infinity }}
              style={{ left: `${leftPct}%`, top: `${15 + (i % 3) * 18}%` }}
              className="absolute text-xl"
            >
              ⭐
            </motion.span>
          ))}
        </>
      )}

      {/* EASTER: Church Silhouette & Pastel Eggs / Lilies */}
      {mode === 'easter' && (
        <>
          <div className="hidden sm:flex items-end gap-2 absolute bottom-5 left-6 text-4xl opacity-35">
            <span>⛪</span>
            <span>✝️</span>
          </div>
          {[14, 34, 62, 82].map((leftPct, i) => (
            <motion.span
              key={i}
              animate={{ y: [-8, 10, -8], rotate: [-8, 8, -8] }}
              transition={{ duration: 4.5 + i, repeat: Infinity }}
              style={{ left: `${leftPct}%`, top: `${22 + (i % 2) * 28}%` }}
              className="absolute text-2xl opacity-45"
            >
              {['🥚', '🌸', '🕊️', '🌷'][i]}
            </motion.span>
          ))}
        </>
      )}

      {/* HOLI: Floating Colourful Gulal Splashes */}
      {mode === 'holi' &&
        [
          { left: '10%', top: '20%', color: 'bg-pink-400/20' },
          { left: '78%', top: '18%', color: 'bg-amber-400/20' },
          { left: '22%', top: '65%', color: 'bg-emerald-400/20' },
          { left: '75%', top: '68%', color: 'bg-violet-400/20' },
        ].map((blob, i) => (
          <motion.div
            key={i}
            animate={{ scale: [0.9, 1.2, 0.9], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 5 + i, repeat: Infinity }}
            style={{ left: blob.left, top: blob.top }}
            className={`absolute w-36 h-36 rounded-full blur-2xl ${blob.color}`}
          />
        ))}
    </div>
  );
}
