/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'music' | 'code' | 'school' | 'business' | 'life' | 'other';
export type Priority = 'low' | 'medium' | 'high';
export type GoalType = 'weekly' | 'monthly';
export type Mood = 'happy' | 'neutral' | 'focused' | 'tired' | 'sad' | 'productive';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
  rolledOver?: boolean;
}

export interface Streak {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string;
  actionsToday: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  mood?: Mood;
  createdAt: string;
  updatedAt: string;
  type?: 'standard' | 'reflection';
  reflectionData?: {
    completed: string;
    distractions: string;
    learned: string;
    feeling: string;
  };
  linkedTaskId?: string;
  linkedGoalId?: string;
}

export interface VoiceNote {
  id: string;
  title: string;
  tags: string[];
  duration: number; // in seconds
  audioUrl: string;
  createdAt: string;
  linkedTaskId?: string;
  linkedGoalId?: string;
}

export interface Goal {
  id: string;
  title: string;
  type: GoalType;
  progress: number;
  target: number;
  completed: boolean;
  createdAt: string;
}

export interface UserSettings {
  name: string;
  theme: 'light' | 'dark' | 'system';
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'reminder' | 'motivation' | 'system';
}
