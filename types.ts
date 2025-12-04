
export interface User {
  id: string;
  username: string;
  password: string; // In a real app, this should be hashed. Stored as plain/base64 for this frontend-demo.
  masterKey: string;
  settings?: AppSettings;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  autoSaveInterval: number; // in minutes
  backupPath: string | null;
}

export interface Model {
  id: string;
  name: string;
  defaultPercentage: number;
  description?: string;
  greeting?: string;
  templates?: string;
}

export interface Client {
  id: string;
  modelId: string;
  username: string;
  name: string;
  location: string;
  birthplace: string;
  age: string;
  family: string;
  interests: string;
  fetishes: string;
  totalSpending: number;
  job: string;
  jobPosition: string;
  subscriptionDate: string;
  hasReservation: boolean;
  pets: string;
  lastPurchaseDate: string;
  tipGoal: string;
  tipGoalDate: string;
  notes: string;
  createdAt: number;
}

export interface Shift {
  id: string;
  modelId: string;
  modelName: string; // Cached in case model is deleted
  date: string; // ISO Date string YYYY-MM-DD
  entryValue: number;
  exitValue: number;
  percentage: number;
  grossIncome: number;
  netIncome: number;
  notes?: string;
  createdAt: number;
}

export interface GeneratedItem {
  id: string;
  text: string;
  createdAt: number;
}

export type ViewState = 'dashboard' | 'log' | 'models' | 'history' | 'generator' | 'support' | 'settings';
