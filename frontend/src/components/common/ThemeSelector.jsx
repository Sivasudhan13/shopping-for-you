import { useState, useRef, useEffect } from 'react';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeSelector({ variant = 'dropdown' }) {
  const { themes, activeTheme, selectTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (variant !== 'dropdown') return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [variant]);

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {themes.map((theme) => {
          const isActive = theme.id === activeTheme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => selectTheme(theme.id)}
              aria-pressed={isActive}
              className={`group relative flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                isActive
                  ? 'border-primary bg-secondary-soft/40 shadow-sm ring-2 ring-primary/20'
                  : 'border-border bg-surface hover:border-primary/50'
              }`}
            >
              <div className="flex -space-x-1.5 shrink-0">
                <span
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: theme.primary }}
                />
                <span
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: theme.secondary }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-text-main truncate">
                  {theme.name}
                </p>
                <p className="text-[11px] text-text-muted uppercase tracking-wider">
                  {isActive ? 'Active' : 'Select'}
                </p>
              </div>
              {isActive && (
                <span className="w-5 h-5 rounded-full bg-primary text-primary-contrast flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Choose colour theme"
        aria-expanded={open}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-border bg-surface hover:border-primary/60 transition-colors text-sm font-medium text-text-main"
      >
        <span
          className="w-4 h-4 rounded-full border border-white shadow-sm shrink-0"
          style={{ backgroundColor: activeTheme.primary }}
        />
        <Palette className="w-4 h-4 text-primary-dark hidden sm:inline" />
        <span className="hidden xl:inline max-w-[110px] truncate">
          {activeTheme.name}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-72 rounded-2xl bg-surface border border-border shadow-soft p-3 z-50"
          >
            <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-border">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Select Colour Theme
              </span>
              <span className="text-xs font-semibold text-primary-dark">
                {activeTheme.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 max-h-80 overflow-y-auto">
              {themes.map((theme) => {
                const isActive = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      selectTheme(theme.id);
                      setOpen(false);
                    }}
                    className={`flex items-center gap-2 p-2 rounded-xl text-left transition-all border ${
                      isActive
                        ? 'border-primary bg-secondary-soft/45 font-semibold'
                        : 'border-transparent hover:bg-bg'
                    }`}
                  >
                    <div className="flex -space-x-1 shrink-0">
                      <span
                        className="w-4 h-4 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: theme.primary }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: theme.secondary }}
                      />
                    </div>
                    <span className="text-xs text-text-main truncate flex-1">
                      {theme.name}
                    </span>
                    {isActive && (
                      <Check className="w-3.5 h-3.5 text-primary-dark shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
