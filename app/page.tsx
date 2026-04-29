"use client";

import { useState } from "react";
import Link from "next/link";
import { TodoItem, type Todo } from "@/components/TodoItem";

export default function HomePage() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: "1", text: "Read the bounty spec", done: true },
    { id: "2", text: "Add dark mode toggle", done: false },
  ]);
  const [input, setInput] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const add = () => {
    const text = input.trim();
    if (!text) return;
    setTodos([...todos, { id: crypto.randomUUID(), text, done: false }]);
    setInput("");
  };

  const toggle = (id: string) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const remove = (id: string) => {
    setTodos(todos.filter((t) => t.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = todos.length > 0 && todos.every((t) => selectedIds.has(t.id));

  const toggleSelectAll = () =>
    setSelectedIds(allSelected ? new Set() : new Set(todos.map((t) => t.id)));

  const selectedTodos = todos.filter((t) => selectedIds.has(t.id));
  const hasSelection = selectedTodos.length > 0;

  const deleteSelected = () => {
    setTodos(todos.filter((t) => !selectedIds.has(t.id)));
    setSelectedIds(new Set());
  };

  const markSelectedDone = () => {
    setTodos(todos.map((t) => (selectedIds.has(t.id) ? { ...t, done: true } : t)));
  };

  const markSelectedUndone = () => {
    setTodos(todos.map((t) => (selectedIds.has(t.id) ? { ...t, done: false } : t)));
  };

  return (
    <div className="space-y-6">
      <header className="flex items-baseline justify-between">
        <h1 className="text-3xl font-bold">Todos</h1>
        <Link href="/settings" className="text-sm text-accent hover:underline">
          settings
        </Link>
      </header>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="What needs doing?"
          className="flex-1 rounded border border-fg/20 bg-transparent px-3 py-2"
        />
        <button
          onClick={add}
          className="rounded bg-accent px-4 py-2 font-medium text-bg"
        >
          add
        </button>
      </div>

      {todos.length > 0 && (
        <div className="flex items-center gap-3 rounded border border-fg/10 px-3 py-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              aria-label="Select all"
              data-testid="select-all"
            />
            Select all
          </label>
          {hasSelection && (
            <div className="flex gap-2 ml-auto">
              <button
                onClick={markSelectedDone}
                className="rounded bg-accent/20 px-3 py-1 text-sm hover:bg-accent/30"
                data-testid="mark-done"
              >
                Mark done ({selectedTodos.length})
              </button>
              <button
                onClick={markSelectedUndone}
                className="rounded bg-accent/20 px-3 py-1 text-sm hover:bg-accent/30"
                data-testid="mark-undone"
              >
                Mark undone ({selectedTodos.length})
              </button>
              <button
                onClick={deleteSelected}
                className="rounded bg-red-500/20 px-3 py-1 text-sm text-red-400 hover:bg-red-500/30"
                data-testid="delete-selected"
              >
                Delete ({selectedTodos.length})
              </button>
            </div>
          )}
        </div>
      )}

      <ul>
        {todos.map((t) => (
          <TodoItem
            key={t.id}
            todo={t}
            selected={selectedIds.has(t.id)}
            onToggle={toggle}
            onDelete={remove}
            onSelect={toggleSelect}
          />
        ))}
      </ul>
    </div>
  );
}
