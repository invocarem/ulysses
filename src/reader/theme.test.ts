import { applyTheme, effectiveTheme, isTheme, readTheme, THEMES, writeTheme } from "./theme";

const KEY = "joyce.theme";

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

/** The document element, as far as the theme is concerned. */
function root(): Element {
  const attributes = new Map<string, string>();
  return {
    setAttribute: (name: string, value: string) => {
      attributes.set(name, value);
    },
    removeAttribute: (name: string) => {
      attributes.delete(name);
    },
    getAttribute: (name: string) => attributes.get(name) ?? null,
  } as unknown as Element;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("theme", () => {
  test("auto is the default", () => {
    vi.stubGlobal("localStorage", storage());
    expect(readTheme()).toBe("auto");
  });

  test("a stored choice is read back", () => {
    vi.stubGlobal("localStorage", storage());
    writeTheme("dark");
    expect(readTheme()).toBe("dark");
  });

  test("a foreign or corrupt value falls back to auto", () => {
    vi.stubGlobal("localStorage", storage({ [KEY]: "sepia" }));
    expect(readTheme()).toBe("auto");
    vi.stubGlobal("localStorage", storage({ [KEY]: '"dark' }));
    expect(readTheme()).toBe("auto");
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
    expect(readTheme()).toBe("auto");
    expect(() => writeTheme("light")).not.toThrow();
  });

  test("the theme is put on the root, and auto takes it off", () => {
    const element = root();
    applyTheme("dark", element);
    expect(element.getAttribute("data-theme")).toBe("dark");
    applyTheme("light", element);
    expect(element.getAttribute("data-theme")).toBe("light");
    applyTheme("auto", element);
    expect(element.getAttribute("data-theme")).toBeNull();
  });

  test("the system decides until the reader does", () => {
    expect(effectiveTheme("auto", true)).toBe("dark");
    expect(effectiveTheme("auto", false)).toBe("light");
    expect(effectiveTheme("light", true)).toBe("light");
    expect(effectiveTheme("dark", false)).toBe("dark");
  });

  test("only three words are themes", () => {
    expect(THEMES).toEqual(["auto", "light", "dark"]);
    expect(isTheme("auto")).toBe(true);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("DARK")).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });
});
