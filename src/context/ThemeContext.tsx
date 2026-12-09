import React, { createContext, useContext, useState } from 'react';
import { LangCode, TRANSLATIONS } from '../lib/i18n';

export type BackgroundPreset =
  | { id: 'solid_dark'; name: 'Чистый тёмный'; type: 'solid'; colors: ['#0B0E14'] }
  | { id: 'solid_slate'; name: 'Графит'; type: 'solid'; colors: ['#181C24'] }
  | { id: 'solid_light'; name: 'Светлый минимал'; type: 'solid'; colors: ['#F2F4F8'] }
  | { id: 'aurora'; name: 'Северное сияние'; type: 'gradient'; colors: ['#0F172A', '#1E1B4B', '#064E3B'] }
  | { id: 'sunset'; name: 'Закатный неон'; type: 'gradient'; colors: ['#1F1135', '#4C1D95', '#831843'] }
  | { id: 'ocean'; name: 'Глубокий океан'; type: 'gradient'; colors: ['#042F2E', '#0F172A', '#1D4ED8'] };

export const BACKGROUNDS: BackgroundPreset[] = [
  { id: 'solid_dark', name: 'Чистый тёмный', type: 'solid', colors: ['#0B0E14'] },
  { id: 'solid_slate', name: 'Графит', type: 'solid', colors: ['#181C24'] },
  { id: 'solid_light', name: 'Светлый минимал', type: 'solid', colors: ['#F2F4F8'] },
  { id: 'aurora', name: 'Северное сияние', type: 'gradient', colors: ['#0F172A', '#1E1B4B', '#064E3B'] },
  { id: 'sunset', name: 'Закатный неон', type: 'gradient', colors: ['#1F1135', '#4C1D95', '#831843'] },
  { id: 'ocean', name: 'Глубокий океан', type: 'gradient', colors: ['#042F2E', '#0F172A', '#1D4ED8'] },
];

interface ThemeSettings {
  background: BackgroundPreset;
  setBackground: (bg: BackgroundPreset) => void;
  liquidGlass: boolean;
  setLiquidGlass: (v: boolean) => void;
  boldText: boolean;
  setBoldText: (v: boolean) => void;
  compactMode: boolean;
  setCompactMode: (v: boolean) => void;
  animationsEnabled: boolean;
  setAnimationsEnabled: (v: boolean) => void;
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: string) => string;
  scale: number;
  isLight: boolean;
}

const ThemeContext = createContext<ThemeSettings>({} as ThemeSettings);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [background, setBackground] = useState<BackgroundPreset>(BACKGROUNDS[3]);
  const [liquidGlass, setLiquidGlass] = useState(true);
  const [boldText, setBoldText] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [lang, setLang] = useState<LangCode>('ru');

  const scale = compactMode ? 0.85 : 1.0;
  const isLight = background.id === 'solid_light';
  const t = (key: string) => TRANSLATIONS[lang]?.[key] || key;

  return (
    <ThemeContext.Provider
      value={{
        background,
        setBackground,
        liquidGlass,
        setLiquidGlass,
        boldText,
        setBoldText,
        compactMode,
        setCompactMode,
        animationsEnabled,
        setAnimationsEnabled,
        lang,
        setLang,
        t,
        scale,
        isLight,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
