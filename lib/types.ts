export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface TimerState {
  mode: TimerMode;
  timeRemaining: number; // in seconds
  isRunning: boolean;
  sessionsCompleted: number;
}

export interface SessionConfig {
  focusTime: number; // in minutes
  shortBreakTime: number;
  longBreakTime: number;
  sessionsBeforeLongBreak: number;
}

export interface SessionTemplate {
  id: string;
  name: string;
  config: SessionConfig;
  isDefault?: boolean;
}

export interface HistoryEntry {
  id: string;
  date: string;
  focusDuration: number; // in minutes
  sessionsCompleted: number;
}

export type Language = 'en' | 'zh';

export interface AppState {
  theme: 'light' | 'dark';
  language: Language;
  currentConfig: SessionConfig;
  templates: SessionTemplate[];
  history: HistoryEntry[];
}
