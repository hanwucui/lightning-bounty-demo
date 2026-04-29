import { describe, expect, test, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";

describe("Drag and drop reordering", () => {
  beforeEach(() => {
    cleanup();
  });

  test("renders todos in initial order", () => {
    render(<HomePage />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Read the bounty spec");
    expect(items[1]).toHaveTextContent("Add dark mode toggle");
  });

  test("todo items are draggable", () => {
    render(<HomePage />);
    const items = screen.getAllByRole("listitem");
    items.forEach((item) => {
      expect(item).toHaveAttribute("draggable", "true");
    });
  });

  test("drag grip icon is visible on each item", () => {
    render(<HomePage />);
    expect(screen.getByTestId("todo-1")).toHaveTextContent("⠿");
    expect(screen.getByTestId("todo-2")).toHaveTextContent("⠿");
  });

  test("new todo added at end of list", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const input = screen.getByPlaceholderText("What needs doing?");
    await user.type(input, "New task");
    await user.click(screen.getByText("add"));

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[2]).toHaveTextContent("New task");
  });
});
