"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  createPomodoroDurations,
  createPomodoroState,
  formatPomodoroTime,
  pomodoroReducer,
  type PomodoroPhase,
  type PomodoroSnapshot,
} from "@/lib/pomodoro";
import { getPomodoroSettings } from "@/lib/pomodoroSettings";

function useNotificationSupport() {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("unsupported");

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(window.Notification.permission);
  }, []);

  async function requestPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) return "unsupported" as const;
    const result = await window.Notification.requestPermission();
    setPermission(result);
    return result;
  }

  return { permission, requestPermission };
}

function playChime() {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  const context = new AudioCtx();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, context.currentTime);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.36);
  oscillator.onended = () => {
    void context.close();
  };
}

function notifyPhaseComplete(phase: PomodoroPhase, taskTitle: string, permission: NotificationPermission | "unsupported") {
  if (typeof window === "undefined") return false;
  const nextLabel = phase === "work" ? "Break" : "Work";
  const body = phase === "work"
    ? `Work session complete for ${taskTitle}. Time for a break.`
    : `Break complete for ${taskTitle}. Back to work.`;

  if (permission === "granted" && "Notification" in window) {
    new window.Notification(`${nextLabel} session ready`, { body });
    return true;
  }

  return false;
}

interface PomodoroTimerProps {
  taskTitle: string;
  onToast: (message: string, type?: "info" | "success" | "error") => void;
}

export function PomodoroTimer({ taskTitle, onToast }: PomodoroTimerProps) {
  const settings = getPomodoroSettings();
  const durations = useMemo(() => createPomodoroDurations(settings.workMinutes, settings.breakMinutes), [settings.workMinutes, settings.breakMinutes]);
  const [timer, setTimer] = useState<PomodoroSnapshot>(() => createPomodoroState(durations));
  const { permission, requestPermission } = useNotificationSupport();
  const announcedSettingsRef = useRef<string | null>(null);
  const [phaseCompletion, setPhaseCompletion] = useState<PomodoroPhase | null>(null);

  useEffect(() => {
    setTimer((current: PomodoroSnapshot) => pomodoroReducer(current, { type: "applySettings", durations }, durations).state);
  }, [durations]);

  useEffect(() => {
    const settingsKey = `${settings.workMinutes}/${settings.breakMinutes}`;
    if (announcedSettingsRef.current === settingsKey) return;
    announcedSettingsRef.current = settingsKey;
    onToast(`Pomodoro set to ${settings.workMinutes}/${settings.breakMinutes} minutes`, "info");
  }, [onToast, settings.breakMinutes, settings.workMinutes]);

  useEffect(() => {
    if (!phaseCompletion) return;

    playChime();
    const sentNotification = notifyPhaseComplete(phaseCompletion, taskTitle, permission);
    const nextPhaseLabel = phaseCompletion === "work" ? "Break" : "Work";
    onToast(
      sentNotification
        ? `${nextPhaseLabel} session started for ${taskTitle}`
        : `${nextPhaseLabel} session started for ${taskTitle} (browser notifications unavailable)`,
      "success",
    );
    setPhaseCompletion(null);
  }, [onToast, permission, phaseCompletion, taskTitle]);

  useEffect(() => {
    if (!timer.isRunning) return;
    const id = window.setInterval(() => {
      setTimer((current: PomodoroSnapshot) => {
        const transition = pomodoroReducer(current, { type: "tick" }, durations);
        if (transition.phaseCompleted) {
          setPhaseCompletion(transition.phaseCompleted);
        }
        return transition.state;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [durations, timer.isRunning]);

  async function handleEnableNotifications() {
    const result = await requestPermission();
    if (result === "granted") {
      onToast("Browser notifications enabled", "success");
    } else if (result === "denied") {
      onToast("Browser notifications denied — timer will keep using toasts", "info");
    }
  }

  const phaseLabel = timer.phase === "work" ? "Focus" : "Break";

  return (
    <section className="border border-[--border] bg-[--bg] p-4 mt-6" aria-label="Pomodoro timer">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[--text-muted] mb-1">Pomodoro</p>
          <h2 className="font-display text-3xl font-bold text-[--text]">{formatPomodoroTime(timer.remainingSeconds)}</h2>
          <p className="text-sm text-[--text-muted] mt-1">
            {phaseLabel} session · {settings.workMinutes}/{settings.breakMinutes} minutes · {timer.completedWorkSessions} completed focus block{timer.completedWorkSessions === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setTimer((current: PomodoroSnapshot) => pomodoroReducer(current, { type: timer.isRunning ? "pause" : "start" }, durations).state)}
            aria-label={timer.isRunning ? "Pause pomodoro timer" : "Start pomodoro timer"}
          >
            {timer.isRunning ? "Pause" : "Start"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setTimer((current: PomodoroSnapshot) => pomodoroReducer(current, { type: "reset" }, durations).state)}
            aria-label="Reset pomodoro timer"
          >
            Reset
          </Button>
          {permission !== "granted" && permission !== "unsupported" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleEnableNotifications}
              aria-label="Enable browser notifications"
            >
              Enable notifications
            </Button>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs font-mono text-[--text-muted]">
        {permission === "unsupported"
          ? "Browser notifications are unavailable here — visual toast fallback is active."
          : permission === "granted"
            ? "Browser notifications are enabled."
            : permission === "denied"
              ? "Browser notifications are denied — visual toast fallback is active."
              : "Browser notifications are available but not enabled yet."}
      </p>
    </section>
  );
}
