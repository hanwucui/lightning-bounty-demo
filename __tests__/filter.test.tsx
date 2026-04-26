import { beforeEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";

function todoList() {
  return screen.getByRole("list");
}

describe("Todo filters", () => {
  beforeEach(() => {
    cleanup();
  });

  test("shows all todos by default", () => {
    render(<HomePage />);

    expect(screen.getByRole("tab", { name: "All" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(within(todoList()).getByText("Read the bounty spec")).toBeInTheDocument();
    expect(within(todoList()).getByText("Add dark mode toggle")).toBeInTheDocument();
    expect(screen.getByText("Showing 2 of 2 todos")).toBeInTheDocument();
  });

  test("filters to active todos", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByRole("tab", { name: "Active" }));

    expect(screen.getByRole("tab", { name: "Active" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(within(todoList()).queryByText("Read the bounty spec")).not.toBeInTheDocument();
    expect(within(todoList()).getByText("Add dark mode toggle")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 2 todos")).toBeInTheDocument();
  });

  test("filters to completed todos", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByRole("tab", { name: "Completed" }));

    expect(screen.getByRole("tab", { name: "Completed" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(within(todoList()).getByText("Read the bounty spec")).toBeInTheDocument();
    expect(within(todoList()).queryByText("Add dark mode toggle")).not.toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 2 todos")).toBeInTheDocument();
  });
});
