import { describe, expect, test } from "vitest";
import { parseCsv } from "@/app/page";

describe("parseCsv", () => {
  test("parses a simple CSV with text and done status", () => {
    const csv = "Buy milk,true\nWalk the dog,false\nClean house,1";
    const todos = parseCsv(csv);
    expect(todos).toHaveLength(3);
    expect(todos[0].text).toBe("Buy milk");
    expect(todos[0].done).toBe(true);
    expect(todos[1].text).toBe("Walk the dog");
    expect(todos[1].done).toBe(false);
    expect(todos[2].text).toBe("Clean house");
    expect(todos[2].done).toBe(true);
  });

  test("handles CSV with only text (no done column)", () => {
    const csv = "Task one\nTask two\nTask three";
    const todos = parseCsv(csv);
    expect(todos).toHaveLength(3);
    expect(todos[0].text).toBe("Task one");
    expect(todos[0].done).toBe(false);
  });

  test("skips empty lines", () => {
    const csv = "Task one\n\nTask two\n\n";
    const todos = parseCsv(csv);
    expect(todos).toHaveLength(2);
  });

  test("trims whitespace from fields", () => {
    const csv = "  Buy milk  ,  true  ";
    const todos = parseCsv(csv);
    expect(todos[0].text).toBe("Buy milk");
    expect(todos[0].done).toBe(true);
  });

  test("generates unique ids for each todo", () => {
    const csv = "Task one\nTask two";
    const todos = parseCsv(csv);
    expect(todos[0].id).not.toBe(todos[1].id);
  });
});
