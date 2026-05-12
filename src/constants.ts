import { Category, Priority, GoalType, Mood } from './types';

export const CATEGORIES: Category[] = ['music', 'code', 'school', 'business', 'life', 'other'];
export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
export const GOAL_TYPES: GoalType[] = ['weekly', 'monthly'];
export const MOODS: { label: string; value: Mood; icon: string }[] = [
  { label: 'Happy', value: 'happy', icon: '😊' },
  { label: 'Neutral', value: 'neutral', icon: '😐' },
  { label: 'Focused', value: 'focused', icon: '🎯' },
  { label: 'Productive', value: 'productive', icon: '⚡' },
  { label: 'Tired', value: 'tired', icon: '😴' },
  { label: 'Sad', value: 'sad', icon: '😢' },
];

export const getCategoryColor = (category: string): string => {
  const normalized = category.toLowerCase().trim();
  const colors: Record<string, string> = {
    music: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    code: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    school: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    business: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    life: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    other: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-300',
  };
  return colors[normalized] || 'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-400 border border-slate-700';
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'text-slate-500',
  medium: 'text-amber-500',
  high: 'text-rose-500',
};
