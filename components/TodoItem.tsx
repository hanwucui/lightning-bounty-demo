"use client";

export interface Todo {
  id: string;
  text: string;
  done: boolean;
}

interface TodoItemProps {
  todo: Todo;
  selected: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
}

export function TodoItem({ todo, selected, onToggle, onDelete, onSelect }: TodoItemProps) {
  return (
    <li className="flex items-center gap-3 border-b border-fg/10 py-2">
      <input
        type="checkbox"
        checked={selected}
        onChange={() => onSelect(todo.id)}
        aria-label={`Select ${todo.text}`}
        data-testid={`select-${todo.id}`}
      />
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        aria-label={`Toggle ${todo.text}`}
      />
      <span className={todo.done ? "line-through opacity-60" : ""}>
        {todo.text}
      </span>
      <button
        onClick={() => onDelete(todo.id)}
        className="ml-auto text-sm text-accent hover:underline"
        aria-label={`Delete ${todo.text}`}
      >
        delete
      </button>
    </li>
  );
}
