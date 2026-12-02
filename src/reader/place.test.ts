import { readPlace, writePlace } from "./place";

const KEY = "joyce.place";

function storage(initial: Record<string, string> = {}): Storage {
  const items = new Map(Object.entries(initial));
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key: string) => items.get(key) ?? null,
    key: (index: number) => [...items.keys()][index] ?? null,
    removeItem: (key: string) => {
      items.delete(key);
    },
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  } as Storage;
}

function saved(value: unknown): Storage {
  return storage({ [KEY]: JSON.stringify(value) });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("place", () => {
  test("writes and reads the last place", () => {
    vi.stubGlobal("localStorage", storage());
    writePlace({ workId: "ulysses", episode: 4, sitting: 2 });
    expect(readPlace()).toEqual({ workId: "ulysses", episode: 4, sitting: 2 });
  });

  test("a first visit has no place", () => {
    vi.stubGlobal("localStorage", storage());
    expect(readPlace()).toBeUndefined();
  });

  test("corrupt or foreign data is ignored", () => {
    vi.stubGlobal("localStorage", storage({ [KEY]: "{not json" }));
    expect(readPlace()).toBeUndefined();
    vi.stubGlobal("localStorage", saved(null));
    expect(readPlace()).toBeUndefined();
    vi.stubGlobal("localStorage", saved({ workId: "ulysses", episode: 1 }));
    expect(readPlace()).toBeUndefined();
    vi.stubGlobal("localStorage", saved({ workId: "", episode: 1, sitting: 1 }));
    expect(readPlace()).toBeUndefined();
    vi.stubGlobal("localStorage", saved({ workId: "ulysses", episode: 1.5, sitting: 1 }));
    expect(readPlace()).toBeUndefined();
    vi.stubGlobal("localStorage", saved({ workId: "ulysses", episode: 1, sitting: 0 }));
    expect(readPlace()).toBeUndefined();
    vi.stubGlobal("localStorage", saved({ workId: "ulysses", episode: "1", sitting: "1" }));
    expect(readPlace()).toBeUndefined();
  });

  test("blocked storage neither reads nor throws", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    } as unknown as Storage);
    expect(readPlace()).toBeUndefined();
    expect(() => writePlace({ workId: "ulysses", episode: 1, sitting: 1 })).not.toThrow();
  });
});
