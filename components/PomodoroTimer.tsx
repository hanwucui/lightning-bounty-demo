"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type TimerState = "idle" | "running" | "paused";
type TimerMode = "work" | "break";

const WORK_MINUTES = 25;
const BREAK_MINUTES = 5;

export function PomodoroTimer() {
  const [state, setState] = useState<TimerState>("idle");
  const [mode, setMode] = useState<TimerMode>("work");
  const [secondsLeft, setSecondsLeft] = useState(WORK_MINUTES * 60);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (state === "running") {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearTimer();
            if (mode === "work") {
              setSessions((s) => s + 1);
              setMode("break");
              setState("idle");
              return BREAK_MINUTES * 60;
            } else {
              setMode("work");
              setState("idle");
              return WORK_MINUTES * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [state, mode, clearTimer]);

  const start = () => setState("running");
  const pause = () => setState("paused");
  const reset = () => {
    clearTimer();
    setState("idle");
    setMode("work");
    setSecondsLeft(WORK_MINUTES * 60);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="rounded border border-fg/10 p-4 space-y-3" data-testid="pomodoro">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {mode === "work" ? "🍅 Work" : "☕ Break"}
        </h2>
        <span className="text-sm opacity-60">Sessions: {sessions}</span>
      </div>
      <div className="text-center text-4xl font-mono font-bold tabular-nums">
        {display}
      </div>
      <div className="flex gap-2 justify-center">
        {state !== "running" ? (
          <button
            onClick={start}
            className="rounded bg-accent px-4 py-1 text-sm font-medium text-bg"
            data-testid="pomodoro-start"
          >
            {state === "paused" ? "Resume" : "Start"}
          </button>
        ) : (
          <button
            onClick={pause}
            className="rounded bg-accent/20 px-4 py-1 text-sm font-medium"
            data-testid="pomodoro-pause"
          >
            Pause
          </button>
        )}
        <button
          onClick={reset}
          className="rounded border border-fg/20 px-4 py-1 text-sm"
          data-testid="pomodoro-reset"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
