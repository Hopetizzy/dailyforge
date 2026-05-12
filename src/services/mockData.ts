import { Task, Note, VoiceNote, Goal } from '../types';

export const MOCK_TASKS: Task[] = [
  {
    id: '1',
    title: 'Design Dashboard UI',
    description: 'Create the main dashboard layout for DailyForge',
    category: 'code',
    priority: 'high',
    dueDate: new Date().toISOString(),
    completed: true,
    createdAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Record Voice Note',
    description: 'Test the recording feature',
    category: 'life',
    priority: 'medium',
    dueDate: new Date().toISOString(),
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Study React Patterns',
    description: 'Review higher order components and hooks',
    category: 'school',
    priority: 'low',
    dueDate: new Date().toISOString(),
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

export const MOCK_NOTES: Note[] = [
  {
    id: '1',
    title: 'Project Ideas',
    content: '1. DailyForge - Productivity App\n2. Recipe Finder\n3. Budget Tracker',
    tags: ['coding', 'ideas'],
    mood: 'focused',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '2',
    title: 'Grocery List',
    content: 'Milk, Eggs, Bread, Spinach, Coffee',
    tags: ['personal', 'shopping'],
    mood: 'productive',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const MOCK_VOICE_NOTES: VoiceNote[] = [
  {
    id: '1',
    title: 'Morning Reflection',
    tags: ['journal'],
    duration: 124,
    audioUrl: '#',
    createdAt: new Date().toISOString(),
  },
];

export const MOCK_GOALS: Goal[] = [
  {
    id: '1',
    title: 'Complete 10 Tasks',
    type: 'weekly',
    progress: 7,
    target: 10,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Read 2 Books',
    type: 'monthly',
    progress: 1,
    target: 2,
    completed: false,
    createdAt: new Date().toISOString(),
  },
];
