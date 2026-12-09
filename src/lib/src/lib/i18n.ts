export type LangCode = 'ru' | 'en' | 'kk' | 'uk' | 'fr' | 'es' | 'de';

export const LANGUAGES: { code: LangCode; label: string }[] = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
  { code: 'kk', label: 'Қазақша' },
  { code: 'uk', label: 'Українська' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
];

export const TRANSLATIONS: Record<LangCode, Record<string, string>> = {
  ru: {
    chats: 'Чаты', calls: 'Звонки', market: 'Рынок', settings: 'Настройки',
    appearance: 'Оформление', privacy: 'Конфиденциальность', storage: 'Данные и память',
    bots: 'Боты', animations: 'Анимации интерфейса', liquidGlass: 'Жидкое стекло',
    clearCache: 'Очистить кэш', clearChats: 'Очистить чаты',
  },
  en: {
    chats: 'Chats', calls: 'Calls', market: 'Market', settings: 'Settings',
    appearance: 'Appearance', privacy: 'Privacy', storage: 'Data & Storage',
    bots: 'Bots', animations: 'UI Animations', liquidGlass: 'Liquid Glass',
    clearCache: 'Clear Cache', clearChats: 'Clear Chats',
  },
  kk: {
    chats: 'Чаттар', calls: 'Қоңыраулар', market: 'Нарық', settings: 'Баптаулар',
    appearance: 'Безендіру', privacy: 'Құпиялылық', storage: 'Деректер мен жад',
    bots: 'Боттар', animations: 'Анимациялар', liquidGlass: 'Сұйық әйнек',
    clearCache: 'Кэшті тазалау', clearChats: 'Чаттарды тазалау',
  },
  uk: {
    chats: 'Чати', calls: 'Дзвінки', market: 'Ринок', settings: 'Налаштування',
    appearance: 'Оформлення', privacy: 'Конфіденційність', storage: 'Дані та памʼять',
    bots: 'Боти', animations: 'Анімації інтерфейсу', liquidGlass: 'Рідке скло',
    clearCache: 'Очистити кеш', clearChats: 'Очистити чати',
  },
  fr: {
    chats: 'Discussions', calls: 'Appels', market: 'Marché', settings: 'Paramètres',
    appearance: 'Apparence', privacy: 'Confidentialité', storage: 'Données et stockage',
    bots: 'Bots', animations: 'Animations', liquidGlass: 'Verre liquide',
    clearCache: 'Vider le cache', clearChats: 'Effacer les chats',
  },
  es: {
    chats: 'Chats', calls: 'Llamadas', market: 'Mercado', settings: 'Ajustes',
    appearance: 'Apariencia', privacy: 'Privacidad', storage: 'Datos y almacenamiento',
    bots: 'Bots', animations: 'Animaciones', liquidGlass: 'Cristal líquido',
    clearCache: 'Borrar caché', clearChats: 'Borrar chats',
  },
  de: {
    chats: 'Chats', calls: 'Anrufe', market: 'Markt', settings: 'Einstellungen',
    appearance: 'Design', privacy: 'Datenschutz', storage: 'Daten & Speicher',
    bots: 'Bots', animations: 'Animationen', liquidGlass: 'Flüssigglas',
    clearCache: 'Cache leeren', clearChats: 'Chats leeren',
  },
};
