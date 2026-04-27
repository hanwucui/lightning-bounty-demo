import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProjectList } from "@/components/projects/ProjectList";
import type { Project, Task } from "@/lib/types";

const sampleProject: Project = {
  id: "project-1",
  name: "Alpha",
  description: "Example project",
  status: "active",
  tags: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const sampleTask: Task = {
  id: "task-1",
  projectId: "project-1",
  title: "First task",
  description: "Task description",
  status: "todo",
  priority: "medium",
  tags: [],
  assignee: "",
  dueDate: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("ProjectList", () => {
  it("renders accessible empty state with create CTA when no projects exist", () => {
    render(<ProjectList projects={[]} tasks={[]} />);

    expect(screen.getByRole("heading", { name: /no projects yet/i })).toBeInTheDocument();
    expect(
      screen.getByText(/create your first project to start organizing tasks/i)
    ).toBeInTheDocument();

    const createLink = screen.getByRole("link", { name: /create first project/i });
    expect(createLink).toHaveAttribute("href", "/projects/new");
    expect(screen.getByRole("button", { name: /create first project/i })).toBeInTheDocument();
  });

  it("renders visible projects when data exists", () => {
    render(<ProjectList projects={[sampleProject]} tasks={[sampleTask]} />);

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /no projects yet/i })).not.toBeInTheDocument();
  });
});
