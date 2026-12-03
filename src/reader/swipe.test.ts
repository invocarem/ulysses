import { bindFlicks, FLICK_MS, FLICK_X, flickStep } from "./swipe";

describe("a flick of the page", () => {
  test("a flick to the left turns forward, a flick to the right back", () => {
    expect(flickStep({ dx: -120, dy: 4, ms: 220 })).toBe(1);
    expect(flickStep({ dx: 120, dy: -4, ms: 220 })).toBe(-1);
  });

  test("a short movement is not a flick", () => {
    expect(flickStep({ dx: FLICK_X - 1, dy: 0, ms: 120 })).toBeUndefined();
    expect(flickStep({ dx: -(FLICK_X - 1), dy: 0, ms: 120 })).toBeUndefined();
  });

  test("a slow drag is a selection or a scroll, not a turn", () => {
    expect(flickStep({ dx: -200, dy: 0, ms: FLICK_MS + 1 })).toBeUndefined();
  });

  test("a diagonal is a scroll, not a turn", () => {
    expect(flickStep({ dx: -100, dy: 100, ms: 200 })).toBeUndefined();
    expect(flickStep({ dx: -100, dy: 40, ms: 200 })).toBe(1);
  });

  test("a gesture that cannot be read turns nothing", () => {
    expect(flickStep({ dx: Number.NaN, dy: 0, ms: 100 })).toBeUndefined();
    expect(flickStep({ dx: -100, dy: Number.POSITIVE_INFINITY, ms: 100 })).toBeUndefined();
  });
});

/** The page, as far as the gesture reader is concerned. */
function page(): { fire: (type: string, event: unknown) => void } {
  const handlers = new Map<string, (event: Event) => void>();
  const node = {
    addEventListener: (type: string, handler: (event: Event) => void) => {
      handlers.set(type, handler);
    },
    fire: (type: string, event: unknown) => handlers.get(type)?.(event as Event),
  };
  return node;
}

function gesture(turns: Array<-1 | 1>): ReturnType<typeof page> {
  const node = page();
  bindFlicks(node as unknown as Document, (step) => turns.push(step));
  return node;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("reading a flick on the page", () => {
  test("a flick across the passage turns the page once", () => {
    const turns: Array<-1 | 1> = [];
    const node = gesture(turns);
    node.fire("touchstart", { touches: [{ clientX: 300, clientY: 400 }] });
    node.fire("touchend", { changedTouches: [{ clientX: 180, clientY: 404 }] });
    expect(turns).toEqual([1]);
  });

  test("a slow drag is left to the page", () => {
    const turns: Array<-1 | 1> = [];
    const node = gesture(turns);
    const now = vi.spyOn(Date, "now");
    now.mockReturnValue(1_000);
    node.fire("touchstart", { touches: [{ clientX: 300, clientY: 400 }] });
    now.mockReturnValue(3_000);
    node.fire("touchend", { changedTouches: [{ clientX: 100, clientY: 400 }] });
    expect(turns).toEqual([]);
  });

  test("two fingers are a pinch, not a turn", () => {
    const turns: Array<-1 | 1> = [];
    const node = gesture(turns);
    node.fire("touchstart", {
      touches: [
        { clientX: 300, clientY: 400 },
        { clientX: 100, clientY: 400 },
      ],
    });
    node.fire("touchend", { changedTouches: [{ clientX: 100, clientY: 400 }] });
    expect(turns).toEqual([]);
  });

  test("a gesture the phone takes away turns nothing", () => {
    const turns: Array<-1 | 1> = [];
    const node = gesture(turns);
    node.fire("touchstart", { touches: [{ clientX: 300, clientY: 400 }] });
    node.fire("touchcancel", {});
    node.fire("touchend", { changedTouches: [{ clientX: 100, clientY: 400 }] });
    expect(turns).toEqual([]);
  });
});
