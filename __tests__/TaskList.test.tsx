import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TaskList } from "@/components/tasks/TaskList";
import type { Task } from "@/lib/types";

const tasks: Task[] = [
  { id: "1", projectId: "p1", title: "First task", description: "", status: "todo", priority: "high", tags: [], assignee: "", dueDate: null, createdAt: "2024-01-01T00:00:00Z", updatedAt: "2024-01-01T00:00:00Z" },
  { id: "2", projectId: "p1", title: "Second task", description: "Some details", status: "done", priority: "low", tags: [], assignee: "", dueDate: null, createdAt: "2024-01-02T00:00:00Z", updatedAt: "2024-01-02T00:00:00Z" },
  { id: "3", projectId: "p1", title: "Blocked task", description: "", status: "blocked", priority: "medium", tags: [], assignee: "alice", dueDate: null, createdAt: "2024-01-03T00:00:00Z", updatedAt: "2024-01-03T00:00:00Z" },
];

describe("TaskList", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all tasks", () => {
    render(<TaskList tasks={tasks} projectId="p1" />);
    expect(screen.getByText("First task")).toBeInTheDocument();
    expect(screen.getByText("Second task")).toBeInTheDocument();
    expect(screen.getByText("Blocked task")).toBeInTheDocument();
  });

  it("shows empty state when no tasks", () => {
    render(<TaskList tasks={[]} projectId="p1" />);
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it("filters tasks by search", () => {
    render(<TaskList tasks={tasks} projectId="p1" />);
    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    fireEvent.change(searchInput, { target: { value: "second" } });
    expect(screen.getByText("Second task")).toBeInTheDocument();
    expect(screen.queryByText("First task")).toBeNull();
  });

  it("shows count of visible tasks", () => {
    render(<TaskList tasks={tasks} projectId="p1" />);
    expect(screen.getByText(/3 of 3 tasks/i)).toBeInTheDocument();
  });

  it("shows selection UI only when bulk updates are enabled", () => {
    render(<TaskList tasks={tasks} projectId="p1" />);
    expect(screen.queryByLabelText(/select all visible tasks/i)).toBeNull();
    expect(screen.queryByTestId("select-task-1")).toBeNull();
  });

  it("selects all visible tasks", () => {
    render(<TaskList tasks={tasks} projectId="p1" onTasksChange={vi.fn()} />);
    fireEvent.click(screen.getByLabelText(/select all visible tasks/i));
    expect(screen.getByText(/3 selected/i)).toBeInTheDocument();
    expect(screen.getByTestId("select-task-1")).toBeChecked();
    expect(screen.getByTestId("select-task-2")).toBeChecked();
    expect(screen.getByTestId("select-task-3")).toBeChecked();
  });

  it("supports partial selection", () => {
    render(<TaskList tasks={tasks} projectId="p1" onTasksChange={vi.fn()} />);
    fireEvent.click(screen.getByTestId("select-task-1"));
    expect(screen.getByText(/1 selected/i)).toBeInTheDocument();
    expect(screen.getByTestId("select-task-1")).toBeChecked();
    expect(screen.getByTestId("select-task-2")).not.toBeChecked();
  });

  it("marks selected tasks as done", () => {
    const onTasksChange = vi.fn();
    render(<TaskList tasks={tasks} projectId="p1" onTasksChange={onTasksChange} />);

    fireEvent.click(screen.getByTestId("select-task-1"));
    fireEvent.click(screen.getByText(/mark all done/i));

    expect(onTasksChange).toHaveBeenCalledTimes(1);
    const updatedTasks = onTasksChange.mock.calls[0][0] as Task[];
    expect(updatedTasks.find((task) => task.id === "1")?.status).toBe("done");
    expect(updatedTasks.find((task) => task.id === "2")?.status).toBe("done");
  });

  it("deletes selected tasks in bulk", () => {
    const onTasksChange = vi.fn();
    render(<TaskList tasks={tasks} projectId="p1" onTasksChange={onTasksChange} />);

    fireEvent.click(screen.getByTestId("select-task-1"));
    fireEvent.click(screen.getByTestId("select-task-3"));
    fireEvent.click(screen.getByText(/delete selected/i));

    expect(onTasksChange).toHaveBeenCalledTimes(1);
    const updatedTasks = onTasksChange.mock.calls[0][0] as Task[];
    expect(updatedTasks.map((task) => task.id)).toEqual(["2"]);
  });

  it("adds a tag to all selected tasks", () => {
    const onTasksChange = vi.fn();
    vi.spyOn(window, "prompt").mockReturnValue("Urgent");
    render(<TaskList tasks={tasks} projectId="p1" onTasksChange={onTasksChange} />);

    fireEvent.click(screen.getByTestId("select-task-1"));
    fireEvent.click(screen.getByTestId("select-task-2"));
    fireEvent.click(screen.getByText(/add tag to all/i));

    expect(onTasksChange).toHaveBeenCalledTimes(1);
    const updatedTasks = onTasksChange.mock.calls[0][0] as Task[];
    expect(updatedTasks.find((task) => task.id === "1")?.tags[0]).toMatchObject({ name: "Urgent" });
    expect(updatedTasks.find((task) => task.id === "2")?.tags[0]).toMatchObject({ name: "Urgent" });
  });
});
