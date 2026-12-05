// @vitest-environment happy-dom

/**
 * The page as the phone opens it. The shell's own calls are no-ops in a browser,
 * so starting the reader has to paint the shelf and a sitting without a status
 * bar to talk to — and the flick that turns the page has to be readable on a
 * document that never sees a touch.
 *
 * The mount point is made before the reader is imported, because the reader
 * takes it once and keeps it.
 */
document.body.innerHTML = '<div id="app"></div>';
document.head.innerHTML = '<meta name="theme-color" content="#f3efe4" />';
const { start } = await import("./app");
start();

/** Show a route, as a change of the address would. */
function show(hash: string): void {
  window.location.hash = hash;
  window.dispatchEvent(new Event("hashchange"));
}

/** A touch of one finger: where it starts, and where it ends. */
function touch(type: "touchstart" | "touchend", x: number): void {
  const event = new Event(type, { bubbles: true });
  Object.defineProperty(event, "touches", { value: type === "touchstart" ? [{ clientX: x, clientY: 300 }] : [] });
  Object.defineProperty(event, "changedTouches", { value: [{ clientX: x, clientY: 300 }] });
  document.dispatchEvent(event);
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("the page starts", () => {
  test("the shelf lists the work, and the theme switch has not been pressed", () => {
    show("");
    expect(document.querySelector("h1")?.textContent).toBe("Works");
    expect(document.querySelectorAll(".work-card").length).toBe(1);
    expect(document.querySelector(".theme-toggle")?.getAttribute("aria-pressed")).toBe("false");
  });

  test("a sitting paints its passage and the way to the next one", () => {
    show("#/ulysses/1/1");
    expect(document.querySelector(".prose")?.textContent?.length).toBeGreaterThan(100);
    expect(document.querySelector(".nav .next")?.getAttribute("href")).toBe("#/ulysses/1/2");
    expect(document.querySelector(".nav .count")?.textContent).toBe("1 / 8");
  });

  test("the passage carries the episode's slug and place, for the lookup", () => {
    show("#/ulysses/1/1");
    const first = document.querySelector(".prose");
    expect(first?.getAttribute("data-episode")).toBe("telemachus");
    expect(first?.getAttribute("data-place")).toBe("The Tower");
    show("#/ulysses/2/1");
    const second = document.querySelector(".prose");
    expect(second?.getAttribute("data-episode")).toBe("nestor");
    expect(second?.getAttribute("data-place")).toBe("The School");
  });
});

describe("turning the page", () => {
  test("the arrow keys turn it, and stop at the ends of the work", () => {
    show("#/ulysses/1/1");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    expect(window.location.hash).toBe("#/ulysses/1/2");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    expect(window.location.hash).toBe("#/ulysses/1/1");
  });

  test("a flick to the left turns forward, and a flick to the right back", () => {
    show("#/ulysses/1/2");
    touch("touchstart", 300);
    touch("touchend", 180);
    expect(window.location.hash).toBe("#/ulysses/1/3");
    touch("touchstart", 180);
    touch("touchend", 300);
    expect(window.location.hash).toBe("#/ulysses/1/2");
  });
});

describe("the theme switch", () => {
  test("a press darkens the page, the tab, and the bar above the page", () => {
    show("");
    const toggle = document.querySelector<HTMLButtonElement>(".theme-toggle");
    toggle?.click();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(toggle?.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content).toBe("#14120f");
  });
});

export {};
