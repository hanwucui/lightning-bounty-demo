import { describe, expect, test, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "@/app/page";

describe("Batch operations", () => {
  beforeEach(() => {
    cleanup();
  });

  test("renders select all checkbox", () => {
    render(<HomePage />);
    expect(screen.getByTestId("select-all")).toBeInTheDocument();
  });

  test("select all selects every todo", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const selectAll = screen.getByTestId("select-all");
    await user.click(selectAll);

    expect(screen.getByTestId("select-1")).toBeChecked();
    expect(screen.getByTestId("select-2")).toBeChecked();
  });

  test("batch action buttons appear when items selected", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByTestId("select-1"));

    expect(screen.getByTestId("mark-done")).toBeInTheDocument();
    expect(screen.getByTestId("mark-undone")).toBeInTheDocument();
    expect(screen.getByTestId("delete-selected")).toBeInTheDocument();
  });

  test("mark selected as done", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    // Select todo #2 (which is initially undone)
    await user.click(screen.getByTestId("select-2"));
    await user.click(screen.getByTestId("mark-done"));

    // Todo #2 should now be marked done
    const checkbox = screen.getByLabelText("Toggle Add dark mode toggle");
    expect(checkbox).toBeChecked();
  });

  test("delete selected removes todos", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByTestId("select-all"));
    await user.click(screen.getByTestId("delete-selected"));

    // Both todos should be removed
    expect(screen.queryByText("Read the bounty spec")).not.toBeInTheDocument();
    expect(screen.queryByText("Add dark mode toggle")).not.toBeInTheDocument();
  });
});
