import { describe, expect, test, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PomodoroTimer } from "@/components/PomodoroTimer";

describe("PomodoroTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    cleanup();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("renders with initial 25:00 display", () => {
    render(<PomodoroTimer />);
    expect(screen.getByText("25:00")).toBeInTheDocument();
    expect(screen.getByText("🍅 Work")).toBeInTheDocument();
  });

  test("start button begins countdown", async () => {
    render(<PomodoroTimer />);
    const startBtn = screen.getByTestId("pomodoro-start");

    await act(async () => {
      startBtn.click();
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText("24:59")).toBeInTheDocument();
  });

  test("pause stops the timer", async () => {
    render(<PomodoroTimer />);

    await act(async () => {
      screen.getByTestId("pomodoro-start").click();
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    await act(async () => {
      screen.getByTestId("pomodoro-pause").click();
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText("24:58")).toBeInTheDocument();
  });

  test("reset returns to 25:00", async () => {
    render(<PomodoroTimer />);

    await act(async () => {
      screen.getByTestId("pomodoro-start").click();
    });

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    await act(async () => {
      screen.getByTestId("pomodoro-reset").click();
    });

    expect(screen.getByText("25:00")).toBeInTheDocument();
    expect(screen.getByText("🍅 Work")).toBeInTheDocument();
  });

  test("transitions to break after work session completes", async () => {
    render(<PomodoroTimer />);

    await act(async () => {
      screen.getByTestId("pomodoro-start").click();
    });

    act(() => {
      vi.advanceTimersByTime(25 * 60 * 1000);
    });

    expect(screen.getByText("☕ Break")).toBeInTheDocument();
    expect(screen.getByText("05:00")).toBeInTheDocument();
    expect(screen.getByText("Sessions: 1")).toBeInTheDocument();
  });
});
