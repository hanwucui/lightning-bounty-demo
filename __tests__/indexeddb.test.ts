import { describe, expect, test, vi } from "vitest";

// Mock IndexedDB with proper async simulation
function createMockStore() {
  const data = new Map<string, any>();
  return {
    data,
    getAll() {
      const result = Array.from(data.values());
      const request: any = { result, onsuccess: null, onerror: null };
      setTimeout(() => {
        if (request.onsuccess) request.onsuccess({ target: request });
      }, 0);
      return request;
    },
    put(item: any) {
      data.set(item.id, item);
    },
    clear() {
      data.clear();
    },
  };
}

let mockStore = createMockStore();

const mockDb: any = {
  objectStoreNames: { contains: () => true },
  transaction() {
    const tx: any = {
      objectStore: () => mockStore,
      oncomplete: null,
      onerror: null,
    };
    // Simulate transaction completion
    setTimeout(() => {
      if (tx.oncomplete) tx.oncomplete({});
    }, 0);
    return tx;
  },
};

(globalThis as any).indexedDB = {
  open: () => {
    const req: any = {
      result: mockDb,
      onupgradeneeded: null,
      onsuccess: null,
      onerror: null,
    };
    setTimeout(() => {
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  },
};

import { saveTodos, loadTodos, type StoredTodo } from "@/lib/db";

describe("IndexedDB persistence", () => {
  test("saveTodos and loadTodos round-trip", async () => {
    mockStore = createMockStore();
    const todos: StoredTodo[] = [
      { id: "1", text: "Buy milk", done: true },
      { id: "2", text: "Walk dog", done: false },
    ];

    await saveTodos(todos);
    const loaded = await loadTodos();

    expect(loaded).toHaveLength(2);
    expect(loaded[0].text).toBe("Buy milk");
    expect(loaded[0].done).toBe(true);
    expect(loaded[1].text).toBe("Walk dog");
    expect(loaded[1].done).toBe(false);
  });

  test("saveTodos replaces old data", async () => {
    mockStore = createMockStore();
    const first: StoredTodo[] = [{ id: "1", text: "Old", done: false }];
    await saveTodos(first);

    const second: StoredTodo[] = [{ id: "2", text: "New", done: true }];
    await saveTodos(second);

    const loaded = await loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].text).toBe("New");
  });

  test("loadTodos returns empty array when no data", async () => {
    mockStore = createMockStore();
    const loaded = await loadTodos();
    expect(loaded).toHaveLength(0);
  });
});
