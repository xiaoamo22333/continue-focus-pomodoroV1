'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTimer, useTheme, useI18n, useSessionConfig } from '@/lib/hooks';
import { TimerMode, SessionConfig } from '@/lib/types';
import { cn, formatTime } from '@/lib/utils';
import { PlayIcon, PauseIcon, ArrowPathIcon, ForwardIcon, Cog6ToothIcon, ClockIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

// Mode Button Component
function ModeButton({ mode, currentMode, onClick, t }: { mode: TimerMode; currentMode: TimerMode; onClick: () => void; t: (key: string) => string }) {
  const isActive = mode === currentMode;
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
        isActive
          ? "bg-primary text-primary-foreground shadow-sm"
          : "bg-muted text-muted-foreground hover:bg-muted/80"
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {t(`modes.${mode}`)}
    </motion.button>
  );
}

// Circular Progress Component
function CircularProgress({ progress, children, onDoubleClick }: { progress: number; children: React.ReactNode; onDoubleClick: () => void }) {
  const circumference = 2 * Math.PI * 140;
  const strokeDashoffset = circumference * (1 - progress);
  
  return (
    <div className="relative" onDoubleClick={onDoubleClick} title="Double-click to edit time">
      <svg className="w-80 h-80 transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="160"
          cy="160"
          r="140"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-border"
        />
        {/* Progress circle */}
        <motion.circle
          cx="160"
          cy="160"
          r="140"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          className="text-primary"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

// Theme Toggle Component (iOS-style)
function ThemeToggle({ theme, toggleTheme, t }: { theme: 'light' | 'dark'; toggleTheme: () => void; t: (key: string) => string }) {
  return (
    <motion.button
      onClick={toggleTheme}
      className="relative inline-flex h-8 w-14 items-center rounded-full border border-border bg-muted p-1"
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        className="h-6 w-6 rounded-full bg-primary shadow-sm"
        animate={{ x: theme === 'dark' ? 24 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </motion.button>
  );
}

// Language Switcher Component
function LanguageSwitcher({ language, setLanguage, t }: { language: 'en' | 'zh'; setLanguage: (lang: 'en' | 'zh') => void; t: (key: string) => string }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-card hover:bg-muted transition-colors text-sm"
        whileTap={{ scale: 0.98 }}
      >
        <span>{language === 'en' ? '🇺🇸' : '🇨🇳'}</span>
        <span>{t(`language.${language}`)}</span>
      </motion.button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-2 w-40 rounded-md border border-border bg-card shadow-lg overflow-hidden z-50"
          >
            <button
              onClick={() => { setLanguage('en'); setIsOpen(false); }}
              className={cn(
                "w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2",
                language === 'en' && "bg-muted"
              )}
            >
              <span>🇺🇸</span> {t('language.en')}
            </button>
            <button
              onClick={() => { setLanguage('zh'); setIsOpen(false); }}
              className={cn(
                "w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2",
                language === 'zh' && "bg-muted"
              )}
            >
              <span>🇨🇳</span> {t('language.zh')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Session Config Modal
function SessionConfigModal({ 
  isOpen, 
  onClose, 
  config, 
  setConfig, 
  templates,
  saveTemplate,
  deleteTemplate,
  setDefaultTemplate,
  applyTemplate,
  t 
}: {
  isOpen: boolean;
  onClose: () => void;
  config: SessionConfig;
  setConfig: (config: SessionConfig) => void;
  templates: { id: string; name: string; config: SessionConfig; isDefault?: boolean }[];
  saveTemplate: (name: string, config: SessionConfig) => void;
  deleteTemplate: (id: string) => void;
  setDefaultTemplate: (id: string) => void;
  applyTemplate: (template: { id: string; name: string; config: SessionConfig; isDefault?: boolean }) => void;
  t: (key: string) => string;
}) {
  const [localConfig, setLocalConfig] = useState<SessionConfig>(config);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);

  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const handleSave = () => {
    setConfig(localConfig);
    onClose();
  };

  const handleSaveTemplate = () => {
    if (newTemplateName.trim()) {
      saveTemplate(newTemplateName.trim(), localConfig);
      setNewTemplateName('');
      setShowSaveTemplate(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card border border-border rounded-lg p-6 w-full max-w-md mx-4 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">{t('config.title')}</h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">{t('config.focusTime')}</label>
            <input
              type="number"
              value={localConfig.focusTime}
              onChange={e => setLocalConfig({ ...localConfig, focusTime: Math.max(1, Math.min(10000, parseInt(e.target.value) || 1)) })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background"
              min={1}
              max={10000}
            />
            <span className="text-sm text-muted-foreground">{t('config.minutes')}</span>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">{t('config.shortBreakTime')}</label>
            <input
              type="number"
              value={localConfig.shortBreakTime}
              onChange={e => setLocalConfig({ ...localConfig, shortBreakTime: Math.max(1, Math.min(10000, parseInt(e.target.value) || 1)) })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background"
              min={1}
              max={10000}
            />
            <span className="text-sm text-muted-foreground">{t('config.minutes')}</span>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">{t('config.longBreakTime')}</label>
            <input
              type="number"
              value={localConfig.longBreakTime}
              onChange={e => setLocalConfig({ ...localConfig, longBreakTime: Math.max(1, Math.min(10000, parseInt(e.target.value) || 1)) })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background"
              min={1}
              max={10000}
            />
            <span className="text-sm text-muted-foreground">{t('config.minutes')}</span>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">{t('config.sessionsBeforeLongBreak')}</label>
            <input
              type="number"
              value={localConfig.sessionsBeforeLongBreak}
              onChange={e => setLocalConfig({ ...localConfig, sessionsBeforeLongBreak: Math.max(1, Math.min(100, parseInt(e.target.value) || 1)) })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background"
              min={1}
              max={100}
            />
          </div>
        </div>

        {/* Templates Section */}
        <div className="border-t border-border pt-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">{t('config.templates')}</h3>
            <button
              onClick={() => setShowSaveTemplate(!showSaveTemplate)}
              className="text-sm text-primary hover:underline"
            >
              {t('config.createTemplate')}
            </button>
          </div>
          
          {showSaveTemplate && (
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newTemplateName}
                onChange={e => setNewTemplateName(e.target.value)}
                placeholder={t('config.templateName')}
                className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm"
              />
              <button
                onClick={handleSaveTemplate}
                className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm"
              >
                {t('config.save')}
              </button>
            </div>
          )}
          
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {templates.map(template => (
              <div key={template.id} className="flex items-center justify-between p-2 rounded bg-muted/50">
                <button
                  onClick={() => applyTemplate(template)}
                  className="flex-1 text-left text-sm hover:text-primary"
                >
                  {template.name} {template.isDefault && '(Default)'}
                </button>
                <div className="flex gap-2">
                  {!template.isDefault && (
                    <button
                      onClick={() => setDefaultTemplate(template.id)}
                      className="text-xs text-muted-foreground hover:text-primary"
                    >
                      {t('config.setAsDefault')}
                    </button>
                  )}
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="text-xs text-destructive hover:underline"
                  >
                    {t('config.deleteTemplate')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-border hover:bg-muted"
          >
            {t('config.cancel')}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {t('config.save')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// History Modal
function HistoryModal({ 
  isOpen, 
  onClose, 
  history, 
  clearHistory,
  t 
}: {
  isOpen: boolean;
  onClose: () => void;
  history: { id: string; date: string; focusDuration: number; sessionsCompleted: number }[];
  clearHistory: () => void;
  t: (key: string) => string;
}) {
  const totalFocusTime = history.reduce((sum, entry) => sum + entry.focusDuration, 0);
  const totalSessions = history.reduce((sum, entry) => sum + entry.sessionsCompleted, 0);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card border border-border rounded-lg p-6 w-full max-w-md mx-4 shadow-xl max-h-[80vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">{t('history.title')}</h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-3 rounded-lg bg-muted">
            <div className="text-sm text-muted-foreground">{t('history.totalFocusTime')}</div>
            <div className="text-xl font-semibold">{totalFocusTime} min</div>
          </div>
          <div className="p-3 rounded-lg bg-muted">
            <div className="text-sm text-muted-foreground">{t('history.totalSessions')}</div>
            <div className="text-xl font-semibold">{totalSessions}</div>
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">{t('history.noHistory')}</p>
          ) : (
            <div className="space-y-2">
              {history.slice().reverse().map(entry => (
                <div key={entry.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <div className="font-medium">{entry.date}</div>
                    <div className="text-sm text-muted-foreground">
                      {entry.focusDuration} min · {entry.sessionsCompleted} {t('history.sessions')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="mt-4 w-full px-4 py-2 rounded-md border border-destructive text-destructive hover:bg-destructive/10"
          >
            {t('history.clearHistory')}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}

// Time Edit Modal
function TimeEditModal({
  isOpen,
  onClose,
  currentTime,
  onSave,
  t
}: {
  isOpen: boolean;
  onClose: () => void;
  currentTime: number;
  onSave: (minutes: number) => void;
  t: (key: string) => string;
}) {
  const [minutes, setMinutes] = useState(Math.floor(currentTime / 60));

  const handleSave = () => {
    onSave(Math.max(1, Math.min(10000, minutes)));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card border border-border rounded-lg p-6 w-full max-w-xs mx-4 shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">{t('timer.doubleClickEdit')}</h2>
        <input
          type="number"
          value={minutes}
          onChange={e => setMinutes(Math.max(1, Math.min(10000, parseInt(e.target.value) || 1)))}
          className="w-full px-3 py-2 rounded-md border border-input bg-background text-2xl text-center"
          min={1}
          max={10000}
          autoFocus
        />
        <p className="text-sm text-muted-foreground mt-2 text-center">{t('config.minutes')} (1-10000)</p>
        <div className="flex gap-3 justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-border hover:bg-muted"
          >
            {t('config.cancel')}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {t('config.save')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Main Page Component
export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useI18n();
  const { currentConfig, setCurrentConfig, templates, saveTemplate, deleteTemplate, setDefaultTemplate, applyTemplate } = useSessionConfig();
  const { state, history, start, pause, reset, skip, handleModeChange, setCustomTime, clearHistory } = useTimer(currentConfig);

  const [showConfig, setShowConfig] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showTimeEdit, setShowTimeEdit] = useState(false);

  const modes: TimerMode[] = ['focus', 'shortBreak', 'longBreak'];
  const totalTime = state.mode === 'focus' ? currentConfig.focusTime * 60 
    : state.mode === 'shortBreak' ? currentConfig.shortBreakTime * 60 
    : currentConfig.longBreakTime * 60;
  const progress = totalTime > 0 ? (totalTime - state.timeRemaining) / totalTime : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} t={t} />
            <h1 className="text-xl font-semibold flex items-center gap-2">
              <ClockIcon className="w-6 h-6" />
              {t('app.title')}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher language={language} setLanguage={setLanguage} t={t} />
            <motion.button
              onClick={() => setShowHistory(true)}
              className="p-2 rounded-md hover:bg-muted transition-colors"
              whileTap={{ scale: 0.95 }}
              title={t('history.title')}
            >
              <Bars3Icon className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex flex-col items-center">
          {/* Mode Selector */}
          <div className="flex gap-2 mb-12">
            {modes.map(mode => (
              <ModeButton
                key={mode}
                mode={mode}
                currentMode={state.mode}
                onClick={() => handleModeChange(mode)}
                t={t}
              />
            ))}
          </div>

          {/* Timer Display */}
          <CircularProgress progress={progress} onDoubleClick={() => setShowTimeEdit(true)}>
            <div className="text-center">
              <motion.div
                key={state.timeRemaining}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-6xl font-bold tabular-nums"
              >
                {formatTime(state.timeRemaining)}
              </motion.div>
              <p className="text-sm text-muted-foreground mt-2">
                {t(`modes.${state.mode}`)} · {state.sessionsCompleted + 1}
              </p>
            </div>
          </CircularProgress>

          {/* Controls */}
          <div className="flex gap-4 mt-12">
            <motion.button
              onClick={state.isRunning ? pause : start}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium shadow-lg hover:shadow-xl transition-shadow"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {state.isRunning ? (
                <>
                  <PauseIcon className="w-5 h-5" />
                  {t('timer.pause')}
                </>
              ) : (
                <>
                  <PlayIcon className="w-5 h-5" />
                  {t('timer.start')}
                </>
              )}
            </motion.button>

            <motion.button
              onClick={reset}
              className="p-3 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={t('timer.reset')}
            >
              <ArrowPathIcon className="w-5 h-5" />
            </motion.button>

            <motion.button
              onClick={skip}
              className="p-3 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={t('timer.skip')}
            >
              <ForwardIcon className="w-5 h-5" />
            </motion.button>

            <motion.button
              onClick={() => setShowConfig(true)}
              className="p-3 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={t('config.title')}
            >
              <Cog6ToothIcon className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Sessions Counter */}
          <p className="mt-8 text-sm text-muted-foreground">
            {t('history.sessions')}: {state.sessionsCompleted}
          </p>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showConfig && (
          <SessionConfigModal
            isOpen={showConfig}
            onClose={() => setShowConfig(false)}
            config={currentConfig}
            setConfig={setCurrentConfig}
            templates={templates}
            saveTemplate={saveTemplate}
            deleteTemplate={deleteTemplate}
            setDefaultTemplate={setDefaultTemplate}
            applyTemplate={applyTemplate}
            t={t}
          />
        )}

        {showHistory && (
          <HistoryModal
            isOpen={showHistory}
            onClose={() => setShowHistory(false)}
            history={history}
            clearHistory={clearHistory}
            t={t}
          />
        )}

        {showTimeEdit && (
          <TimeEditModal
            isOpen={showTimeEdit}
            onClose={() => setShowTimeEdit(false)}
            currentTime={state.timeRemaining}
            onSave={setCustomTime}
            t={t}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
