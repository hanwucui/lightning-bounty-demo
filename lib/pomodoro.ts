export type PomodoroPhase = "work" | "break";

export interface PomodoroSnapshot {
  phase: PomodoroPhase;
  remainingSeconds: number;
  isRunning: boolean;
  completedWorkSessions: number;
}

export interface PomodoroDurations {
  workSeconds: number;
  breakSeconds: number;
}

export type PomodoroAction =
  | { type: "tick" }
  | { type: "start" }
  | { type: "pause" }
  | { type: "reset"; phase?: PomodoroPhase }
  | { type: "applySettings"; durations: PomodoroDurations };

export interface PomodoroTransition {
  state: PomodoroSnapshot;
  phaseCompleted: PomodoroPhase | null;
}

function sanitizeSeconds(value: number): number {
  if (!Number.isFinite(value)) return 60;
  const rounded = Math.round(value);
  if (rounded < 1) return 1;
  return rounded;
}

export function createPomodoroDurations(workMinutes: number, breakMinutes: number): PomodoroDurations {
  return {
    workSeconds: sanitizeSeconds(workMinutes * 60),
    breakSeconds: sanitizeSeconds(breakMinutes * 60),
  };
}

export function createPomodoroState(durations: PomodoroDurations): PomodoroSnapshot {
  return {
    phase: "work",
    remainingSeconds: sanitizeSeconds(durations.workSeconds),
    isRunning: false,
    completedWorkSessions: 0,
  };
}

export function pomodoroReducer(
  current: PomodoroSnapshot,
  action: PomodoroAction,
  durations: PomodoroDurations,
): PomodoroTransition {
  const safeDurations = {
    workSeconds: sanitizeSeconds(durations.workSeconds),
    breakSeconds: sanitizeSeconds(durations.breakSeconds),
  };

  switch (action.type) {
    case "start":
      return { state: { ...current, isRunning: true }, phaseCompleted: null };
    case "pause":
      return { state: { ...current, isRunning: false }, phaseCompleted: null };
    case "reset": {
      const phase = action.phase ?? current.phase;
      return {
        state: {
          ...current,
          phase,
          isRunning: false,
          remainingSeconds: phase === "work" ? safeDurations.workSeconds : safeDurations.breakSeconds,
        },
        phaseCompleted: null,
      };
    }
    case "applySettings": {
      const nextDurations = {
        workSeconds: sanitizeSeconds(action.durations.workSeconds),
        breakSeconds: sanitizeSeconds(action.durations.breakSeconds),
      };
      return {
        state: {
          ...current,
          remainingSeconds: current.phase === "work" ? nextDurations.workSeconds : nextDurations.breakSeconds,
          isRunning: false,
        },
        phaseCompleted: null,
      };
    }
    case "tick": {
      if (!current.isRunning) {
        return { state: current, phaseCompleted: null };
      }

      if (current.remainingSeconds > 1) {
        return {
          state: { ...current, remainingSeconds: current.remainingSeconds - 1 },
          phaseCompleted: null,
        };
      }

      if (current.phase === "work") {
        return {
          phaseCompleted: "work",
          state: {
            ...current,
            phase: "break",
            remainingSeconds: safeDurations.breakSeconds,
            completedWorkSessions: current.completedWorkSessions + 1,
          },
        };
      }

      return {
        phaseCompleted: "break",
        state: {
          ...current,
          phase: "work",
          remainingSeconds: safeDurations.workSeconds,
        },
      };
    }
    default:
      return { state: current, phaseCompleted: null };
  }
}

export function formatPomodoroTime(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}
