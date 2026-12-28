import type { SemanticCategoryId } from './types';

export interface CategoryMeta {
  id: SemanticCategoryId;
  labelIt: string;
  labelEn: string;
  accentLight: string;
  accentDark: string;
}

export const BUILTIN_CATEGORIES: CategoryMeta[] = [
  { id: 'greetings', labelIt: 'Saluti & Cortesia', labelEn: 'Greetings & Politeness', accentLight: '#b45309', accentDark: '#fbbf24' },
  { id: 'pronouns', labelIt: 'Pronomi & Persone', labelEn: 'Pronouns & People', accentLight: '#1d4ed8', accentDark: '#60a5fa' },
  { id: 'family', labelIt: 'Famiglia & Parentela', labelEn: 'Family & Kinship', accentLight: '#dc2626', accentDark: '#f87171' },
  { id: 'professions', labelIt: 'Professioni & Titoli', labelEn: 'Professions & Titles', accentLight: '#0f766e', accentDark: '#2dd4bf' },
  { id: 'nationalities', labelIt: 'Nazionalità & Paesi', labelEn: 'Nationalities & Countries', accentLight: '#1a4be0', accentDark: '#7dd3fc' },
  { id: 'hobbies', labelIt: 'Hobby & Tempo libero', labelEn: 'Hobbies & Activities', accentLight: '#15803d', accentDark: '#4ade80' },
  { id: 'objects', labelIt: 'Oggetti & Quotidiano', labelEn: 'Everyday Objects', accentLight: '#92400e', accentDark: '#f59e0b' },
  { id: 'home_location', labelIt: 'Casa, Mobili & Posizioni', labelEn: 'Home, Furniture & Locations', accentLight: '#0369a1', accentDark: '#38bdf8' },
  { id: 'verbs', labelIt: 'Verbi & Azioni', labelEn: 'Verbs & Actions', accentLight: '#be123c', accentDark: '#fb7185' },
  { id: 'adjectives', labelIt: 'Aggettivi & Stati', labelEn: 'Adjectives & States', accentLight: '#4d7c0f', accentDark: '#a3e635' },
  { id: 'grammar_numbers', labelIt: 'Particelle, Avverbi & Numeri', labelEn: 'Particles, Adverbs & Numbers', accentLight: '#57534e', accentDark: '#a8a29e' },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  BUILTIN_CATEGORIES.map((c) => [c.id, c]),
);
