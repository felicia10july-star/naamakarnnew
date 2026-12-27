export const SHILPA_BRAND = {
  name: 'Shilpa Aunty',
  subtitle: 'Your candid relationship & intimacy confidante',
  avatarPath: '/images/shilpa-aunty.jpg',
} as const;

export const SHILPA_STORAGE_KEYS = {
  ageVerified: 'shilpa_age_verified',
  chatHistory: 'shilpa_chat_history',
  theme: 'shilpa_theme',
  dailyUsage: 'shilpa_daily_usage',
} as const;

export const SHILPA_DEFAULT_DAILY_LIMIT = 20;

export const SHILPA_QUICK_START_PROMPTS = [
  'Office crush ko friendzone se bahar kaise nikaalu?',
  'Shaadi mein romance wapas kaise laayein?',
  'Bedroom confidence aur stamina tips chahiye',
  'Breakup ke baad ex ko bhool nahi paa raha',
] as const;

export function getTodayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}
