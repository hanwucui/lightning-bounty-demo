export interface PomodoroSettings {
  workMinutes: number;
  breakMinutes: number;
}

const SETTINGS_KEY = "pt_pomodoro_settings";
const DEFAULT_SETTINGS: PomodoroSettings = {
  workMinutes: 25,
  breakMinutes: 5,
};

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function sanitizeMinutes(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const rounded = Math.round(parsed);
  if (rounded < 1) return 1;
  if (rounded > 120) return 120;
  return rounded;
}

function safelyAccessLocalStorage(action: () => void): void {
  try {
    action();
  } catch {
    // Ignore storage access failures (private mode, disabled storage, quota errors)
  }
}

export function getDefaultPomodoroSettings(): PomodoroSettings {
  return { ...DEFAULT_SETTINGS };
}

export function getPomodoroSettings(): PomodoroSettings {
  if (!isBrowser()) return getDefaultPomodoroSettings();

  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return getDefaultPomodoroSettings();
    const parsed = JSON.parse(raw) as Partial<PomodoroSettings>;
    return {
      workMinutes: sanitizeMinutes(parsed.workMinutes, DEFAULT_SETTINGS.workMinutes),
      breakMinutes: sanitizeMinutes(parsed.breakMinutes, DEFAULT_SETTINGS.breakMinutes),
    };
  } catch {
    return getDefaultPomodoroSettings();
  }
}

export function savePomodoroSettings(settings: PomodoroSettings): PomodoroSettings {
  const normalized = {
    workMinutes: sanitizeMinutes(settings.workMinutes, DEFAULT_SETTINGS.workMinutes),
    breakMinutes: sanitizeMinutes(settings.breakMinutes, DEFAULT_SETTINGS.breakMinutes),
  };

  if (isBrowser()) {
    safelyAccessLocalStorage(() => {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalized));
    });
  }

  return normalized;
}

export function clearPomodoroSettings(): void {
  if (!isBrowser()) return;

  safelyAccessLocalStorage(() => {
    localStorage.removeItem(SETTINGS_KEY);
  });
}
