import { useState, useEffect } from 'react';

export interface ThemePreset {
  id: string;
  name: string;
  bg: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  glow: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'purple-black',
    name: 'Чёрно-фиолетовый',
    bg: '#0B0614',
    cardBg: 'rgba(139, 92, 246, 0.10)',
    cardBorder: 'rgba(167, 139, 250, 0.24)',
    accent: '#8B5CF6',
    glow: 'rgba(139, 92, 246, 0.22)',
  },
  {
    id: 'deep-violet',
    name: 'Глубокий фиолет',
    bg: '#130824',
    cardBg: 'rgba(168, 85, 247, 0.13)',
    cardBorder: 'rgba(192, 132, 252, 0.28)',
    accent: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.26)',
  },
  {
    id: 'midnight-blue',
    name: 'Ночной синий',
    bg: '#060B18',
    cardBg: 'rgba(59, 130, 246, 0.10)',
    cardBorder: 'rgba(96, 165, 250, 0.24)',
    accent: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.22)',
  },
  {
    id: 'crimson-dark',
    name: 'Тёмный неон',
    bg: '#140610',
    cardBg: 'rgba(236, 72, 153, 0.10)',
    cardBorder: 'rgba(244, 114, 182, 0.24)',
    accent: '#EC4899',
    glow: 'rgba(236, 72, 153, 0.22)',
  },
  {
    id: 'pure-black',
    name: 'Чистый чёрный',
    bg: '#050507',
    cardBg: 'rgba(255, 255, 255, 0.07)',
    cardBorder: 'rgba(255, 255, 255, 0.15)',
    accent: '#6366F1',
    glow: 'rgba(99, 102, 241, 0.18)',
  },
];

let currentTheme: ThemePreset = THEME_PRESETS[0];
const listeners = new Set<(t: ThemePreset) => void>();

export function setAppTheme(themeId: string) {
  const found = THEME_PRESETS.find((t) => t.id === themeId);
  if (!found) return;
  currentTheme = found;
  listeners.forEach((fn) => fn(currentTheme));
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemePreset>(currentTheme);

  useEffect(() => {
    listeners.add(setTheme);
    return () => {
      listeners.delete(setTheme);
    };
  }, []);

  return theme;
}
