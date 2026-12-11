export type HapticPatternKind =
  | 'tap'
  | 'select'
  | 'swipe'
  | 'toggle'
  | 'correct'
  | 'wrong'
  | 'success'
  | 'warning';

export const HAPTIC_PATTERNS: Record<HapticPatternKind, number | number[]> = {
  tap: 8,
  select: 10,
  swipe: 12,
  toggle: 14,
  correct: [12, 32, 18],
  wrong: [26, 36, 26],
  success: [14, 30, 14, 30, 26],
  warning: [24, 34, 24],
};

const PRIORITY_PATTERNS = new Set<HapticPatternKind>([
  'correct',
  'wrong',
  'success',
  'warning',
]);

let hapticsEnabled = true;
let lastPriorityAt = 0;
let lastTapAt = 0;

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export function isHapticSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = Boolean(enabled);
  if (!hapticsEnabled && isHapticSupported()) {
    try {
      navigator.vibrate(0);
    } catch {
      // Ignore vibration cancellation failures
    }
  }
}

export function getHapticsEnabled(): boolean {
  return hapticsEnabled;
}

export function triggerHaptic(
  kind: HapticPatternKind = 'tap',
  options?: { force?: boolean }
): boolean {
  if (!options?.force && !hapticsEnabled) return false;
  if (!isHapticSupported()) return false;

  const ts = nowMs();
  const isPriority = PRIORITY_PATTERNS.has(kind);

  if (!isPriority && !options?.force) {
    if (ts - lastPriorityAt < 260) {
      return false;
    }
    if (ts - lastTapAt < 35) {
      return false;
    }
    lastTapAt = ts;
  } else if (isPriority) {
    lastPriorityAt = ts;
  }

  try {
    return Boolean(navigator.vibrate(HAPTIC_PATTERNS[kind]));
  } catch {
    return false;
  }
}

export function hapticTap(): boolean {
  return triggerHaptic('tap');
}

export function hapticSelect(): boolean {
  return triggerHaptic('select');
}

export function hapticSwipe(): boolean {
  return triggerHaptic('swipe');
}

export function hapticToggle(): boolean {
  return triggerHaptic('toggle');
}

export function hapticCorrect(): boolean {
  return triggerHaptic('correct');
}

export function hapticWrong(): boolean {
  return triggerHaptic('wrong');
}

export function hapticSuccess(): boolean {
  return triggerHaptic('success');
}

export function hapticWarning(): boolean {
  return triggerHaptic('warning');
}

export function resetHapticStateForTest(): void {
  hapticsEnabled = true;
  lastPriorityAt = 0;
  lastTapAt = 0;
}
