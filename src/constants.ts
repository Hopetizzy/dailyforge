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

export const MOTIVATION_QUOTES: string[] = [
  "The secret of getting ahead is getting started.",
  "Don't stop when you're tired. Stop when you're done.",
  "Focus on being productive instead of busy.",
  "Great things never come from comfort zones.",
  "Success is the sum of small efforts repeated day in and day out.",
  "It does not matter how slowly you go as long as you do not stop.",
  "Everything you've ever wanted is on the other side of fear.",
  "Doubt kills more dreams than failure ever will.",
  "Your limitation—it's only your imagination.",
  "Push yourself, because no one else is going to do it for you.",
  "Sometimes later becomes never. Do it now.",
  "Great things are done by a series of small things brought together.",
  "You don't have to be great to start, but you have to start to be great.",
  "Discipline is choosing between what you want now and what you want most.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Do something today that your future self will thank you for.",
  "Little things make big days.",
  "It's going to be hard, but hard does not mean impossible.",
  "Don't wait for opportunity. Create it.",
  "Sometimes we're tested not to show our weaknesses, but to discover our strengths.",
  "The key to success is to focus on goals, not obstacles.",
  "Dream it. Wish it. Do it.",
  "Success doesn't just find you. You have to go out and get it.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Dream bigger. Do bigger.",
  "Don't stop until you're proud.",
  "Work hard in silence, let your success be your noise.",
  "If it doesn't challenge you, it won't change you.",
  "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
  "You are entirely up to you."
];
