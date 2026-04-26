import "@testing-library/jest-dom/vitest";

if (typeof window !== "undefined") {
  const storage = (() => {
    let values = new Map<string, string>();

    return {
      get length() {
        return values.size;
      },
      clear: () => {
        values = new Map<string, string>();
      },
      getItem: (key: string) => values.get(key) ?? null,
      key: (index: number) => Array.from(values.keys())[index] ?? null,
      removeItem: (key: string) => {
        values.delete(key);
      },
      setItem: (key: string, value: string) => {
        values.set(key, String(value));
      },
    } satisfies Storage;
  })();

  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: storage,
  });
}
