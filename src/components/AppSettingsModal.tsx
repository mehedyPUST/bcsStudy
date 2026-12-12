'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlignLeft,
  Check,
  Cpu,
  Database,
  Download,
  Eye,
  Keyboard,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Type,
  Upload,
  Vibrate,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAiProvider } from '@/src/contexts/AiProviderContext';
import {
  useTheme,
  type ColorProfile,
  type ReadingMeasure,
  type ReadingScale,
  type ThemeMode,
} from '@/src/contexts/ThemeContext';
import { isHapticSupported, triggerHaptic } from '@/src/lib/haptics';

export type AppSettingsTab = 'appearance' | 'reading' | 'goals' | 'data';

export interface WorkspaceSettingsProfileProps {
  displayName: string;
  targetBcs: string;
  dailyGoalMinutes: number;
  examDate: string;
  onSaveProfile: (settings: {
    displayName: string;
    targetBcs: string;
    dailyGoalMinutes: number;
    examDate: string;
  }) => Promise<void>;
  onExportBackup: () => Promise<void>;
  onRestoreBackupEvent: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  backupBusy?: boolean;
  backupFeedback?: { type: 'success' | 'error'; text: string } | null;
  onOpenShortcuts?: () => void;
}

interface AppSettingsModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: AppSettingsTab;
  workspace?: WorkspaceSettingsProfileProps;
}

export function AppSettingsModal({
  open,
  onClose,
  initialTab = 'appearance',
  workspace,
}: AppSettingsModalProps) {
  const {
    theme,
    setTheme,
    colorProfile,
    setColorProfile,
    readingScale,
    setReadingScale,
    readingMeasure,
    setReadingMeasure,
    focusMode,
    setFocusMode,
    reducedMotion,
    setReducedMotion,
    hapticFeedback,
    setHapticFeedback,
    resetAppearanceDefaults,
  } = useTheme();
  const { provider: aiProvider, setProvider: setAiProvider } = useAiProvider();

  const [activeTab, setActiveTab] = useState<AppSettingsTab>(initialTab);
  const [goalDisplayName, setGoalDisplayName] = useState(workspace?.displayName ?? '');
  const [goalTargetBcs, setGoalTargetBcs] = useState(workspace?.targetBcs ?? '47th BCS');
  const [goalMinutes, setGoalMinutes] = useState(
    String(workspace?.dailyGoalMinutes ?? 240)
  );
  const [goalExamDate, setGoalExamDate] = useState(workspace?.examDate ?? '');
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalError, setGoalError] = useState<string | null>(null);
  const [goalSavedMsg, setGoalSavedMsg] = useState<string | null>(null);
  const [hapticTestNote, setHapticTestNote] = useState<string | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setGoalDisplayName(workspace?.displayName ?? '');
    setGoalTargetBcs(workspace?.targetBcs ?? '47th BCS');
    setGoalMinutes(String(workspace?.dailyGoalMinutes ?? 240));
    setGoalExamDate(workspace?.examDate ?? '');
    setGoalError(null);
    setGoalSavedMsg(null);
  }, [
    open,
    initialTab,
    workspace?.displayName,
    workspace?.targetBcs,
    workspace?.dailyGoalMinutes,
    workspace?.examDate,
  ]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingGoal && !workspace?.backupBusy) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, savingGoal, workspace?.backupBusy]);

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspace) return;
    setSavingGoal(true);
    setGoalError(null);
    setGoalSavedMsg(null);
    try {
      await workspace.onSaveProfile({
        displayName: goalDisplayName,
        targetBcs: goalTargetBcs,
        dailyGoalMinutes: Number(goalMinutes) || 240,
        examDate: goalExamDate,
      });
      setGoalSavedMsg('Study profile and daily target saved.');
    } catch (err) {
      setGoalError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSavingGoal(false);
    }
  };

  const tabs: Array<{ id: AppSettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'reading', label: 'Reading & AI', icon: Eye },
    ...(workspace ? [{ id: 'goals' as const, label: 'Goals & Profile', icon: Target }] : []),
    { id: 'data', label: workspace ? 'Backup & Tools' : 'Tools & Reset', icon: Database },
  ];

  const colorProfiles: Array<{
    id: ColorProfile;
    name: string;
    badge: string;
    description: string;
    swatchesLight: [string, string, string];
    swatchesDark: [string, string, string];
  }> = [
    {
      id: 'standard',
      name: 'Standard',
      badge: 'Editorial Slate',
      description: 'Soft eye-relaxing cool editorial paper & obsidian surfaces with crisp emerald accents.',
      swatchesLight: ['#E9EEF5', '#F7F9FC', '#059669'],
      swatchesDark: ['#090E17', '#141D2D', '#34D399'],
    },
    {
      id: 'eye-comfort',
      name: 'Eye Comfort',
      badge: 'Low Blue Light',
      description: 'Warm botanical paper & gentle night charcoal for long study sessions.',
      swatchesLight: ['#E6E1D5', '#F6F3EB', '#256145'],
      swatchesDark: ['#11100D', '#1C1A15', '#59A77C'],
    },
    {
      id: 'daraz',
      name: 'Daraz Orange',
      badge: 'Signature',
      description: 'Matte neutral stone surfaces accented with signature Daraz orange.',
      swatchesLight: ['#EDEDEF', '#F9FAFB', '#F85606'],
      swatchesDark: ['#121110', '#1F1C1A', '#F85606'],
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div
          data-no-question-swipe="true"
          className="no-print fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!savingGoal && !workspace?.backupBusy) onClose();
            }}
            className="fixed inset-0 bg-black/50 dark:bg-black/65 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Site and App Settings"
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.985 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full sm:max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] text-[var(--ink-primary)]"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-shell)] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[var(--ink-primary)] truncate">
                    App Settings
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    Theme, palette, display &amp; AI engine
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close app settings"
                disabled={savingGoal || workspace?.backupBusy}
                onClick={onClose}
                className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Section Tabs */}
            <div
              role="tablist"
              aria-label="App Settings Sections"
              className="px-5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--accent-ink)] shadow-2xs'
                        : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-subtle p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-6">
              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  {/* Theme Mode */}
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">
                      Theme Mode
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(
                        [
                          {
                            id: 'light',
                            label: 'Light Mode',
                            desc: 'High-clarity daytime workspace',
                            icon: Sun,
                          },
                          {
                            id: 'dark',
                            label: 'Dark Mode',
                            desc: 'Low-glare studio night surface',
                            icon: Moon,
                          },
                        ] as Array<{
                          id: ThemeMode;
                          label: string;
                          desc: string;
                          icon: React.ComponentType<{ className?: string }>;
                        }>
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = theme === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setTheme(opt.id)}
                            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                              active
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                                : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                                  active
                                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                                }`}
                              >
                                <Icon className="w-4 h-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[var(--ink-primary)]">
                                  {opt.label}
                                </div>
                                <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                                  {opt.desc}
                                </div>
                              </div>
                            </div>
                            {active && (
                              <Check
                                className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Color Profile: Standard vs Eye Comfort */}
                  <section className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
                    <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">
                      Color Palette
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {colorProfiles.map((cp) => {
                        const active = colorProfile === cp.id;
                        const swatches = theme === 'dark' ? cp.swatchesDark : cp.swatchesLight;
                        return (
                          <button
                            key={cp.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setColorProfile(cp.id)}
                            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer space-y-2.5 ${
                              active
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                                : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                                  {cp.name}
                                </span>
                                <span className="text-[11px] font-medium text-[var(--ink-muted)] whitespace-nowrap">
                                  · {cp.badge}
                                </span>
                              </div>
                              {active && (
                                <Check
                                  className="w-4 h-4 text-[var(--accent-ink)] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                              {cp.description}
                            </p>

                            <div className="flex items-center gap-1.5 pt-0.5" aria-hidden="true">
                              {swatches.map((hex) => (
                                <span
                                  key={hex}
                                  className="w-5 h-5 rounded-md border border-black/15 dark:border-white/15"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                              <span className="ml-1 font-mono-tabular text-[10.5px] text-[var(--ink-muted)]">
                                {swatches[0]}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Motion Preference */}
                  <section className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={reducedMotion}
                      onClick={() => setReducedMotion(!reducedMotion)}
                      className="w-full p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--ink-primary)]">
                          Reduced Motion
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                          Minimize panel transitions and scroll animations for distraction-free focus.
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                          reducedMotion
                            ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
                            : 'bg-[var(--border-strong)] border-[var(--border-strong)]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                            reducedMotion ? 'translate-x-[18px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </span>
                    </button>

                    {/* Haptic Feedback */}
                    <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          role="switch"
                          data-haptic="custom"
                          aria-checked={hapticFeedback}
                          onClick={() => {
                            setHapticTestNote(null);
                            setHapticFeedback(!hapticFeedback);
                          }}
                          className="flex-1 min-w-0 flex items-center justify-between gap-3 text-left cursor-pointer"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-ink)] flex items-center justify-center shrink-0 mt-0.5">
                              <Vibrate className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                                Haptic Feedback
                              </div>
                              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                                Subtle tactile vibration on MCQ answers, card swipes, and mobile tabs (supported mobile browsers).
                              </div>
                            </div>
                          </div>
                          <span
                            aria-hidden="true"
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                              hapticFeedback
                                ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
                                : 'bg-[var(--border-strong)] border-[var(--border-strong)]'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                                hapticFeedback ? 'translate-x-[18px]' : 'translate-x-[2px]'
                              }`}
                            />
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]/80">
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          {hapticTestNote ??
                            (isHapticSupported()
                              ? 'Vibration API detected on this device.'
                              : 'Vibration API unavailable on this browser (iOS Safari / desktop).')}
                        </span>
                        <button
                          type="button"
                          data-haptic="custom"
                          onClick={() => {
                            const ok = triggerHaptic('correct', { force: true });
                            setHapticTestNote(
                              ok
                                ? 'Test vibration pulse triggered.'
                                : 'Device or browser blocked or does not support vibration.'
                            );
                          }}
                          className="h-7 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] text-[11px] font-semibold text-[var(--ink-primary)] cursor-pointer transition-colors shrink-0"
                        >
                          Test Pulse
                        </button>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'reading' && (
                <div className="space-y-6">
                  {/* Text Comfort Scale */}
                  <section className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
                      <Type className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Text Size</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]">
                      {(
                        [
                          { id: 'default', label: 'A', desc: 'Standard' },
                          { id: 'comfort', label: 'A+', desc: 'Comfort' },
                          { id: 'large', label: 'A++', desc: 'Large' },
                        ] as Array<{ id: ReadingScale; label: string; desc: string }>
                      ).map((item) => {
                        const active = readingScale === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setReadingScale(item.id)}
                            className={`py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 border ${
                              active
                                ? 'bg-[var(--bg-surface)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold shadow-2xs'
                                : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium'
                            }`}
                          >
                            <span className="font-mono-tabular">{item.label}</span>
                            <span>{item.desc}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] p-3.5 space-y-1">
                      <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        Live Typography Preview
                      </div>
                      <div className="reading-question font-medium text-[var(--ink-primary)]">
                        চর্যাপদ কোন ছন্দে লেখা হয়েছে? — Which meter was used in Charyapada?
                      </div>
                      <div className="reading-option text-[var(--ink-secondary)]">
                        ক) মাত্রাবৃত্ত &nbsp;·&nbsp; খ) অক্ষরবৃত্ত &nbsp;·&nbsp; গ) স্বরবৃত্ত
                      </div>
                    </div>
                  </section>

                  {/* Reading Column Measure */}
                  <section className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
                      <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reading Width</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)]">
                      {(
                        [
                          { id: 'focused', label: 'Focused (70ch Optimal)' },
                          { id: 'wide', label: 'Full Container Width' },
                        ] as Array<{ id: ReadingMeasure; label: string }>
                      ).map((item) => {
                        const active = readingMeasure === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setReadingMeasure(item.id)}
                            className={`py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer border ${
                              active
                                ? 'bg-[var(--bg-surface)] border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold shadow-2xs'
                                : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Zen Focus Mode */}
                  <section className="pt-4 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={focusMode}
                      onClick={() => setFocusMode(!focusMode)}
                      className={`w-full p-3.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        focusMode
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                          : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                          {focusMode ? (
                            <Minimize2 className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Maximize2 className="w-4 h-4" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[var(--ink-primary)]">
                            Zen Focus Reading Mode
                          </div>
                          <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                            Hide navigation sidebar and top bar while solving MCQs or reading notes (press Esc to exit).
                          </div>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                          focusMode
                            ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
                            : 'bg-[var(--border-strong)] border-[var(--border-strong)]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                            focusMode ? 'translate-x-[18px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </span>
                    </button>
                  </section>

                  {/* AI Provider Engine */}
                  <section className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
                    <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">
                      Default AI Engine
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(
                        [
                          {
                            id: 'groq' as const,
                            label: 'Groq',
                            desc: 'Fast low-latency verification and concise note synthesis.',
                            icon: Cpu,
                          },
                          {
                            id: 'gemini' as const,
                            label: 'Gemini',
                            desc: 'Google Search grounded checks and deep conceptual explanations.',
                            icon: Sparkles,
                          },
                        ]
                      ).map((eng) => {
                        const Icon = eng.icon;
                        const active = aiProvider === eng.id;
                        return (
                          <button
                            key={eng.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setAiProvider(eng.id)}
                            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-2.5 ${
                              active
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                                : 'bg-[var(--bg-surface-soft)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                                  active
                                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                                }`}
                              >
                                <Icon className="w-4 h-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[var(--ink-primary)]">
                                  {eng.label}
                                </div>
                                <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                                  {eng.desc}
                                </div>
                              </div>
                            </div>
                            {active && (
                              <Check
                                className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'goals' && workspace && (
                <form id="app-settings-goals-form" onSubmit={handleSaveGoals} className="space-y-4">
                  <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">
                    Study Target &amp; Profile
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="block">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        Your Name
                      </span>
                      <input
                        type="text"
                        required
                        value={goalDisplayName}
                        onChange={(e) => setGoalDisplayName(e.target.value)}
                        className="mt-1 w-full min-h-[42px] sm:h-10 px-3 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        Target BCS Cycle
                      </span>
                      <input
                        type="text"
                        required
                        value={goalTargetBcs}
                        onChange={(e) => setGoalTargetBcs(e.target.value)}
                        placeholder="e.g. 47th BCS"
                        className="mt-1 w-full min-h-[42px] sm:h-10 px-3 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        Daily Study Goal (minutes)
                      </span>
                      <input
                        type="number"
                        min={15}
                        max={960}
                        required
                        value={goalMinutes}
                        onChange={(e) => setGoalMinutes(e.target.value)}
                        className="mt-1 w-full min-h-[42px] sm:h-10 px-3 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] rounded-xl font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        Target Exam Date
                      </span>
                      <input
                        type="date"
                        value={goalExamDate}
                        onChange={(e) => setGoalExamDate(e.target.value)}
                        className="mt-1 w-full min-h-[42px] sm:h-10 px-3 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] rounded-xl font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
                      />
                    </label>
                  </div>

                  {goalError && (
                    <p
                      role="alert"
                      className="text-xs rounded-xl border border-[var(--danger-border)]/50 bg-[var(--danger-bg)] text-[var(--danger-ink)] px-3 py-2 font-medium"
                    >
                      {goalError}
                    </p>
                  )}
                  {goalSavedMsg && (
                    <p
                      role="status"
                      className="text-xs rounded-xl border border-[var(--success-border)]/50 bg-[var(--success-bg)] text-[var(--success-ink)] px-3 py-2 font-medium"
                    >
                      {goalSavedMsg}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingGoal}
                      className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {savingGoal ? 'Saving...' : 'Save Study Profile'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'data' && (
                <div className="space-y-6">
                  {workspace && (
                    <section className="space-y-2.5">
                      <h3 className="text-xs font-semibold text-[var(--ink-secondary)]">
                        Workspace Backup
                      </h3>

                      <input
                        ref={backupInputRef}
                        type="file"
                        accept="application/json,.json"
                        className="sr-only"
                        aria-label="Choose workspace backup JSON file"
                        onChange={(e) => void workspace.onRestoreBackupEvent(e)}
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={workspace.backupBusy}
                          onClick={() => void workspace.onExportBackup()}
                          className="min-h-[40px] sm:h-9 px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{workspace.backupBusy ? 'Working...' : 'Export Verified Backup'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={workspace.backupBusy}
                          onClick={() => backupInputRef.current?.click()}
                          className="min-h-[40px] sm:h-9 px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Import &amp; Restore</span>
                        </button>
                      </div>

                      {workspace.backupFeedback && (
                        <p
                          role="status"
                          className={`text-xs rounded-xl border px-3 py-2 font-medium ${
                            workspace.backupFeedback.type === 'success'
                              ? 'border-[var(--success-border)]/50 bg-[var(--success-bg)] text-[var(--success-ink)]'
                              : 'border-[var(--danger-border)]/50 bg-[var(--danger-bg)] text-[var(--danger-ink)]'
                          }`}
                        >
                          {workspace.backupFeedback.text}
                        </p>
                      )}
                    </section>
                  )}

                  {/* Keyboard Shortcuts & Quick Help */}
                  {workspace?.onOpenShortcuts && (
                    <section
                      className={`pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3`}
                    >
                      <div>
                        <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                          Keyboard Shortcuts
                        </h3>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          Quick Jump (⌘K), Shortcuts (?), and Zen Focus (Esc)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          workspace.onOpenShortcuts?.();
                        }}
                        className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View Shortcuts</span>
                      </button>
                    </section>
                  )}

                  {/* Reset Display Preferences */}
                  <section className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                        Reset Display Preferences
                      </h3>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        Restore standard palette, default font size, and focused column width.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetAppearanceDefaults}
                      className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] hover:bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset Defaults</span>
                    </button>
                  </section>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3 border-t border-[var(--border-hairline)] bg-[var(--bg-shell)] flex items-center justify-between gap-3 shrink-0">
              <span className="min-w-0 truncate text-[11px] text-[var(--ink-muted)] font-mono-tabular">
                {theme === 'dark' ? 'Dark' : 'Light'} ·{' '}
                {colorProfile === 'eye-comfort'
                  ? 'Eye Comfort'
                  : colorProfile === 'daraz'
                    ? 'Daraz Orange'
                    : 'Standard'}{' '}
                · {aiProvider === 'gemini' ? 'Gemini' : 'Groq'}
              </span>
              <button
                type="button"
                disabled={savingGoal || workspace?.backupBusy}
                onClick={onClose}
                className="h-9 px-4 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-on-primary)] text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
