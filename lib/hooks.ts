'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { TimerMode, TimerState, SessionConfig, SessionTemplate, HistoryEntry, Language } from '@/lib/types';
import enTranslations from '@/i18n/en.json';
import zhTranslations from '@/i18n/zh.json';

type Translations = typeof enTranslations;

const DEFAULT_CONFIG: SessionConfig = {
  focusTime: 25,
  shortBreakTime: 5,
  longBreakTime: 15,
  sessionsBeforeLongBreak: 4,
};

const DEFAULT_TEMPLATE: SessionTemplate = {
  id: 'default',
  name: 'Default',
  config: DEFAULT_CONFIG,
  isDefault: true,
};

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
    }
    setIsInitialized(true);
  }, [key]);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [isInitialized ? storedValue : initialValue, setValue];
}

export function useTheme() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('cfp-theme', 'light');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, [setTheme]);

  return { theme, setTheme, toggleTheme };
}

export function useI18n() {
  const [language, setLanguage] = useLocalStorage<Language>('cfp-language', 'en');
  const [translations, setTranslations] = useState<Translations>(enTranslations);

  useEffect(() => {
    setTranslations(language === 'zh' ? zhTranslations : enTranslations);
  }, [language]);

  const t = useCallback((key: string): string => {
    const keys = key.split('.');
    let result: unknown = translations;
    for (const k of keys) {
      if (result && typeof result === 'object' && k in result) {
        result = (result as Record<string, unknown>)[k];
      } else {
        return key;
      }
    }
    return typeof result === 'string' ? result : key;
  }, [translations]);

  return { language, setLanguage, t };
}

export function useTimer(config: SessionConfig) {
  const [state, setState] = useState<TimerState>({
    mode: 'focus',
    timeRemaining: config.focusTime * 60,
    isRunning: false,
    sessionsCompleted: 0,
  });

  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('cfp-history', []);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const getModeTime = useCallback((mode: TimerMode): number => {
    switch (mode) {
      case 'focus': return config.focusTime * 60;
      case 'shortBreak': return config.shortBreakTime * 60;
      case 'longBreak': return config.longBreakTime * 60;
    }
  }, [config]);

  const handleModeChange = useCallback((newMode: TimerMode) => {
    setState(prev => ({
      ...prev,
      mode: newMode,
      timeRemaining: getModeTime(newMode),
      isRunning: false,
    }));
  }, [getModeTime]);

  const start = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: true }));
  }, []);

  const pause = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: false }));
  }, []);

  const reset = useCallback(() => {
    setState(prev => ({
      ...prev,
      timeRemaining: getModeTime(prev.mode),
      isRunning: false,
    }));
  }, [getModeTime]);

  const skip = useCallback(() => {
    setState(prev => {
      let nextMode: TimerMode;
      let newSessionsCompleted = prev.sessionsCompleted;

      if (prev.mode === 'focus') {
        newSessionsCompleted = prev.sessionsCompleted + 1;
        if (newSessionsCompleted % config.sessionsBeforeLongBreak === 0) {
          nextMode = 'longBreak';
        } else {
          nextMode = 'shortBreak';
        }
      } else {
        nextMode = 'focus';
      }

      return {
        mode: nextMode,
        timeRemaining: getModeTime(nextMode),
        isRunning: false,
        sessionsCompleted: newSessionsCompleted,
      };
    });
  }, [config.sessionsBeforeLongBreak, getModeTime]);

  const setCustomTime = useCallback((minutes: number) => {
    const clampedMinutes = Math.max(1, Math.min(10000, minutes));
    setState(prev => ({
      ...prev,
      timeRemaining: clampedMinutes * 60,
    }));
  }, []);

  useEffect(() => {
    if (state.isRunning && state.timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setState(prev => {
          if (prev.timeRemaining <= 1) {
            // Timer completed
            if (prev.mode === 'focus') {
              const newSessionsCompleted = prev.sessionsCompleted + 1;
              // Add to history
              const today = new Date().toISOString().split('T')[0];
              setHistory(h => {
                const existing = h.find(entry => entry.date === today);
                if (existing) {
                  return h.map(entry =>
                    entry.date === today
                      ? { ...entry, focusDuration: entry.focusDuration + config.focusTime, sessionsCompleted: entry.sessionsCompleted + 1 }
                      : entry
                  );
                }
                return [...h, { id: generateId(), date: today, focusDuration: config.focusTime, sessionsCompleted: 1 }];
              });
              
              // Determine next mode
              let nextMode: TimerMode;
              if (newSessionsCompleted % config.sessionsBeforeLongBreak === 0) {
                nextMode = 'longBreak';
              } else {
                nextMode = 'shortBreak';
              }
              return {
                mode: nextMode,
                timeRemaining: getModeTime(nextMode),
                isRunning: false,
                sessionsCompleted: newSessionsCompleted,
              };
            } else {
              // Break completed, switch to focus
              return {
                mode: 'focus',
                timeRemaining: config.focusTime * 60,
                isRunning: false,
                sessionsCompleted: prev.sessionsCompleted,
              };
            }
          }
          return { ...prev, timeRemaining: prev.timeRemaining - 1 };
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state.isRunning, state.timeRemaining, state.mode, config, getModeTime, setHistory]);

  // Update time when config changes (only if not running)
  useEffect(() => {
    if (!state.isRunning) {
      setState(prev => ({
        ...prev,
        timeRemaining: getModeTime(prev.mode),
      }));
    }
  }, [config.focusTime, config.shortBreakTime, config.longBreakTime, getModeTime, state.isRunning]);

  return {
    state,
    history,
    start,
    pause,
    reset,
    skip,
    handleModeChange,
    setCustomTime,
    clearHistory: () => setHistory([]),
  };
}

export function useSessionConfig() {
  const [currentConfig, setCurrentConfig] = useLocalStorage<SessionConfig>('cfp-config', DEFAULT_CONFIG);
  const [templates, setTemplates] = useLocalStorage<SessionTemplate[]>('cfp-templates', [DEFAULT_TEMPLATE]);

  const saveTemplate = useCallback((name: string, config: SessionConfig) => {
    const newTemplate: SessionTemplate = {
      id: generateId(),
      name,
      config,
    };
    setTemplates(prev => [...prev, newTemplate]);
  }, [setTemplates]);

  const updateTemplate = useCallback((id: string, name: string, config: SessionConfig) => {
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, name, config } : t));
  }, [setTemplates]);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (filtered.length === 0) {
        return [DEFAULT_TEMPLATE];
      }
      return filtered;
    });
  }, [setTemplates]);

  const setDefaultTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.map(t => ({ ...t, isDefault: t.id === id })));
  }, [setTemplates]);

  const applyTemplate = useCallback((template: SessionTemplate) => {
    setCurrentConfig(template.config);
  }, [setCurrentConfig]);

  return {
    currentConfig,
    setCurrentConfig,
    templates,
    saveTemplate,
    updateTemplate,
    deleteTemplate,
    setDefaultTemplate,
    applyTemplate,
  };
}
