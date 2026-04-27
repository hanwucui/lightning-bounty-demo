"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  clearPomodoroSettings,
  getDefaultPomodoroSettings,
  getPomodoroSettings,
  savePomodoroSettings,
  type PomodoroSettings,
} from "@/lib/pomodoroSettings";
import { useToast } from "@/components/ui/ToastProvider";

export default function KeyboardPage() {
  const { showToast } = useToast();
  const defaults = getDefaultPomodoroSettings();
  const [settings, setSettings] = useState<PomodoroSettings>(defaults);

  useEffect(() => {
    setSettings(getPomodoroSettings());
  }, []);

  function handleSave() {
    const saved = savePomodoroSettings(settings);
    setSettings(saved);
    showToast(`Saved Pomodoro settings: ${saved.workMinutes}/${saved.breakMinutes} minutes`, "success");
  }

  function handleReset() {
    clearPomodoroSettings();
    const reset = getDefaultPomodoroSettings();
    setSettings(reset);
    showToast("Pomodoro settings reset to defaults", "info");
  }

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-[--text] mb-6">Keyboard Shortcuts</h1>
      <div className="border border-[--border] bg-[--surface] mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[--border]">
              <th className="text-left px-4 py-2 font-mono text-xs uppercase tracking-widest text-[--text-muted]">Key</th>
              <th className="text-left px-4 py-2 font-mono text-xs uppercase tracking-widest text-[--text-muted]">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-[--border]">
              <td className="px-4 py-3"><kbd className="font-mono text-xs px-2 py-0.5 border border-[--border] bg-[--bg] text-[--text]">P</kbd></td>
              <td className="px-4 py-3 text-[--text-muted]">Go to Projects</td>
            </tr>
            <tr className="border-t border-[--border]">
              <td className="px-4 py-3"><kbd className="font-mono text-xs px-2 py-0.5 border border-[--border] bg-[--bg] text-[--text]">S</kbd></td>
              <td className="px-4 py-3 text-[--text-muted]">Go to Stats</td>
            </tr>
            <tr className="border-t border-[--border]">
              <td className="px-4 py-3"><kbd className="font-mono text-xs px-2 py-0.5 border border-[--border] bg-[--bg] text-[--text]">,</kbd></td>
              <td className="px-4 py-3 text-[--text-muted]">Go to Settings</td>
            </tr>
            <tr className="border-t border-[--border]">
              <td className="px-4 py-3"><kbd className="font-mono text-xs px-2 py-0.5 border border-[--border] bg-[--bg] text-[--text]">?</kbd></td>
              <td className="px-4 py-3 text-[--text-muted]">Show keyboard shortcuts panel</td>
            </tr>
            <tr className="border-t border-[--border]">
              <td className="px-4 py-3"><kbd className="font-mono text-xs px-2 py-0.5 border border-[--border] bg-[--bg] text-[--text]">/</kbd></td>
              <td className="px-4 py-3 text-[--text-muted]">Focus search (when visible)</td>
            </tr>
            <tr className="border-t border-[--border]">
              <td className="px-4 py-3"><kbd className="font-mono text-xs px-2 py-0.5 border border-[--border] bg-[--bg] text-[--text]">Escape</kbd></td>
              <td className="px-4 py-3 text-[--text-muted]">Close modal / dismiss</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="border border-[--border] bg-[--surface] p-5">
        <h2 className="font-display font-semibold text-xl text-[--text] mb-2">Pomodoro durations</h2>
        <p className="text-sm text-[--text-muted] mb-4">
          Configure the focus and break lengths used on each task detail page. Saved locally in your browser.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-mono uppercase tracking-widest text-[--text-muted] mb-1">Focus minutes</span>
            <input
              type="number"
              min={1}
              max={120}
              value={settings.workMinutes}
              onChange={(e) => setSettings((current) => ({ ...current, workMinutes: Number(e.target.value) || defaults.workMinutes }))}
              className="w-full px-3 py-2 border border-[--border] bg-transparent text-sm text-[--text] focus:outline-none focus:border-[--accent]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-mono uppercase tracking-widest text-[--text-muted] mb-1">Break minutes</span>
            <input
              type="number"
              min={1}
              max={120}
              value={settings.breakMinutes}
              onChange={(e) => setSettings((current) => ({ ...current, breakMinutes: Number(e.target.value) || defaults.breakMinutes }))}
              className="w-full px-3 py-2 border border-[--border] bg-transparent text-sm text-[--text] focus:outline-none focus:border-[--accent]"
            />
          </label>
        </div>
        <div className="flex gap-2 mt-4">
          <Button variant="primary" size="sm" onClick={handleSave} aria-label="Save Pomodoro settings">Save durations</Button>
          <Button variant="secondary" size="sm" onClick={handleReset} aria-label="Reset Pomodoro settings">Reset to defaults</Button>
        </div>
      </section>

      <p className="mt-4 text-xs text-[--text-muted] font-mono">
        Shortcuts are disabled when focus is inside a text input.
      </p>
    </div>
  );
}
