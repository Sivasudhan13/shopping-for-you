import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_THEME_ID, THEMES, getThemeById } from '../config/themes';

const STORAGE_KEY = 'sfy_active_theme';

const ThemeContext = createContext(null);

function applyThemeToDOM(theme) {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', theme.primary);
  root.style.setProperty('--color-primary-dark', theme.primaryDark);
  root.style.setProperty('--color-primary-contrast', theme.primaryContrast);
  root.style.setProperty('--color-secondary', theme.secondary);
  root.style.setProperty('--color-secondary-soft', theme.secondarySoft);
  root.style.setProperty('--color-bg', theme.background);
  root.style.setProperty('--color-surface', theme.surface);
  root.style.setProperty('--color-text', theme.text);
  root.style.setProperty('--color-text-muted', theme.textMuted);
  root.style.setProperty('--color-border', theme.border);
  root.setAttribute('data-theme', theme.id);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.primary);
  }
}

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || DEFAULT_THEME_ID;
    } catch {
      return DEFAULT_THEME_ID;
    }
  });

  const activeTheme = getThemeById(themeId);

  useEffect(() => {
    applyThemeToDOM(activeTheme);
    try {
      localStorage.setItem(STORAGE_KEY, activeTheme.id);
    } catch {
      // ignore storage errors
    }
  }, [activeTheme]);

  const selectTheme = (id) => {
    const found = getThemeById(id);
    setThemeId(found.id);
  };

  return (
    <ThemeContext.Provider
      value={{
        themes: THEMES,
        activeTheme,
        themeId: activeTheme.id,
        selectTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
