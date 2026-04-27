import { describe, it, expect } from "vitest";
import {
  createPomodoroDurations,
  createPomodoroState,
  formatPomodoroTime,
  pomodoroReducer,
} from "@/lib/pomodoro";

describe("pomodoro state machine", () => {
  it("starts paused on the work phase", () => {
    const durations = createPomodoroDurations(25, 5);
    const state = createPomodoroState(durations);
    expect(state.phase).toBe("work");
    expect(state.remainingSeconds).toBe(1500);
    expect(state.isRunning).toBe(false);
  });

  it("counts down by one second while running", () => {
    const durations = createPomodoroDurations(25, 5);
    const started = pomodoroReducer(createPomodoroState(durations), { type: "start" }, durations).state;
    const ticked = pomodoroReducer(started, { type: "tick" }, durations);
    expect(ticked.state.remainingSeconds).toBe(1499);
    expect(ticked.phaseCompleted).toBeNull();
  });

  it("switches from work to break and increments completed sessions", () => {
    const durations = { workSeconds: 1, breakSeconds: 300 };
    const running = { ...createPomodoroState(durations), isRunning: true, remainingSeconds: 1 };
    const transition = pomodoroReducer(running, { type: "tick" }, durations);
    expect(transition.phaseCompleted).toBe("work");
    expect(transition.state.phase).toBe("break");
    expect(transition.state.remainingSeconds).toBe(300);
    expect(transition.state.completedWorkSessions).toBe(1);
    expect(transition.state.isRunning).toBe(true);
  });

  it("switches from break back to work", () => {
    const durations = { workSeconds: 1500, breakSeconds: 1 };
    const running = {
      ...createPomodoroState(durations),
      phase: "break" as const,
      isRunning: true,
      remainingSeconds: 1,
      completedWorkSessions: 2,
    };
    const transition = pomodoroReducer(running, { type: "tick" }, durations);
    expect(transition.phaseCompleted).toBe("break");
    expect(transition.state.phase).toBe("work");
    expect(transition.state.remainingSeconds).toBe(1500);
    expect(transition.state.completedWorkSessions).toBe(2);
  });

  it("resets the current phase and pauses the timer", () => {
    const durations = createPomodoroDurations(25, 5);
    const running = { ...createPomodoroState(durations), isRunning: true, remainingSeconds: 1200 };
    const transition = pomodoroReducer(running, { type: "reset" }, durations);
    expect(transition.state.isRunning).toBe(false);
    expect(transition.state.remainingSeconds).toBe(1500);
  });

  it("formats time as mm:ss", () => {
    expect(formatPomodoroTime(65)).toBe("01:05");
  });
});
