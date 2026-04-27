"use client";

import { useEffect, useMemo, useState } from "react";
import type { Tag, Task, SortConfig, FilterConfig } from "@/lib/types";
import { TaskItem } from "./TaskItem";
import { searchTasks } from "@/lib/search";
import { filterTasks } from "@/lib/filters";
import { sortTasks } from "@/lib/sort";
import { SearchBar } from "@/components/ui/SearchBar";
import { Button } from "@/components/ui/Button";

interface TaskListProps {
  tasks: Task[];
  projectId: string;
  onTasksChange?: (tasks: Task[]) => void;
  onDelete?: (id: string) => void;
}

function normalizeTagName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function createTag(name: string): Tag {
  return {
    id: `tag-${normalizeTagName(name) || Date.now()}`,
    name: name.trim(),
    color: "#6366f1",
  };
}

export function TaskList({ tasks, projectId, onTasksChange, onDelete }: TaskListProps) {
  const [search, setSearch] = useState("");
  const [sortConfig] = useState<SortConfig>({ field: "status", direction: "asc" });
  const [filterConfig] = useState<FilterConfig>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const bulkActionsEnabled = Boolean(onTasksChange);

  const visible = useMemo(() => {
    let result = tasks;
    if (search) result = searchTasks(result, search);
    result = filterTasks(result, filterConfig);
    result = sortTasks(result, sortConfig);
    return result;
  }, [tasks, search, filterConfig, sortConfig]);

  useEffect(() => {
    setSelectedIds((prev) => prev.filter((id) => tasks.some((task) => task.id === id)));
  }, [tasks]);

  const selectedVisibleCount = visible.filter((task) => selectedIds.includes(task.id)).length;
  const allVisibleSelected = visible.length > 0 && selectedVisibleCount === visible.length;

  function updateSelected(taskId: string, selected: boolean) {
    setSelectedIds((prev) => {
      if (selected) {
        return prev.includes(taskId) ? prev : [...prev, taskId];
      }
      return prev.filter((id) => id !== taskId);
    });
  }

  function toggleSelectAll(checked: boolean) {
    setSelectedIds((prev) => {
      const visibleIds = visible.map((task) => task.id);
      if (checked) {
        return Array.from(new Set([...prev, ...visibleIds]));
      }
      return prev.filter((id) => !visibleIds.includes(id));
    });
  }

  function applyBulkUpdate(transform: (task: Task) => Task | null) {
    if (!onTasksChange) return;
    const nextTasks = tasks
      .map((task) => (selectedIds.includes(task.id) ? transform(task) : task))
      .filter((task): task is Task => task !== null);
    onTasksChange(nextTasks);
    setSelectedIds([]);
  }

  function handleMarkDone() {
    const now = new Date().toISOString();
    applyBulkUpdate((task) => ({ ...task, status: "done", updatedAt: now }));
  }

  function handleDeleteSelected() {
    applyBulkUpdate((task) => (selectedIds.includes(task.id) ? null : task));
  }

  function handleAddTag() {
    if (!onTasksChange || typeof window === "undefined") return;
    const raw = window.prompt("Tag to add to selected tasks");
    if (!raw) return;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const normalized = normalizeTagName(trimmed);
    const newTag = createTag(trimmed);
    const now = new Date().toISOString();
    applyBulkUpdate((task) => {
      const hasTag = task.tags.some((tag) => normalizeTagName(tag.name) === normalized);
      return {
        ...task,
        tags: hasTag ? task.tags : [...task.tags, newTag],
        updatedAt: now,
      };
    });
  }

  if (tasks.length === 0) {
    return (
      <div className="border border-dashed border-[--border] p-8 text-center">
        <p className="font-mono text-sm text-[--text-muted]">No tasks yet</p>
        <p className="mt-1 text-xs text-[--text-muted]">Create a task to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search tasks..."
          className="max-w-xs"
        />
        {visible.length > 0 && bulkActionsEnabled && (
          <label className="inline-flex items-center gap-2 font-mono text-xs text-[--text-muted]">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={(event) => toggleSelectAll(event.target.checked)}
              aria-label="Select all visible tasks"
            />
            Select all
          </label>
        )}
      </div>

      {selectedIds.length > 0 && bulkActionsEnabled && (
        <div
          className="flex flex-wrap items-center gap-2 rounded border border-[--accent] bg-[--surface] p-3"
          role="region"
          aria-label="Bulk actions"
        >
          <span className="font-mono text-xs text-[--text-muted]">
            {selectedIds.length} selected
          </span>
          <Button type="button" variant="primary" size="sm" onClick={handleMarkDone}>
            Mark all done
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleDeleteSelected}>
            Delete selected
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={handleAddTag}>
            Add tag to all
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
            Clear selection
          </Button>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="font-mono text-sm text-[--text-muted] py-4">No tasks match your search</p>
      ) : (
        <div className="space-y-1 stagger">
          {visible.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              projectId={projectId}
              selected={selectedIds.includes(task.id)}
              onSelect={bulkActionsEnabled ? updateSelected : undefined}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
      <p className="font-mono text-xs text-[--text-muted]">
        {visible.length} of {tasks.length} tasks
      </p>
    </div>
  );
}
