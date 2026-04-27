import { beforeEach, describe, expect, it } from "vitest";
import {
  clearPomodoroSettings,
  getDefaultPomodoroSettings,
  getPomodoroSettings,
  savePomodoroSettings,
} from "@/lib/pomodoroSettings";

describe("pomodoro settings persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    clearPomodoroSettings();
  });

  it("returns defaults when nothing has been saved", () => {
    expect(getPomodoroSettings()).toEqual(getDefaultPomodoroSettings());
  });

  it("persists saved durations", () => {
    savePomodoroSettings({ workMinutes: 30, breakMinutes: 10 });
    expect(getPomodoroSettings()).toEqual({ workMinutes: 30, breakMinutes: 10 });
  });

  it("sanitizes invalid values", () => {
    localStorage.setItem("pt_pomodoro_settings", JSON.stringify({ workMinutes: -5, breakMinutes: 999 }));
    expect(getPomodoroSettings()).toEqual({ workMinutes: 1, breakMinutes: 120 });
  });
});
