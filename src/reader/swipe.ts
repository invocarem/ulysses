/**
 * A turn of the page on a phone: a flick of one finger across the passage, the
 * way a paper page is turned. The keyboard does the same job on a desk, and the
 * Previous and Next links do it everywhere.
 *
 * A flick is read once, at the end of the gesture, from the distance travelled
 * and the time it took. A slow drag is a selection or a scroll, and a diagonal
 * is a scroll: neither turns the page.
 */

/** The travel that makes a flick: far enough across to be meant. */
export const FLICK_X = 48;

/** A flick is quick. Anything slower was a drag. */
export const FLICK_MS = 900;

/** How much of the travel may be vertical before the gesture is a scroll. */
export const FLICK_SLOPE = 0.6;

export type Flick = { dx: number; dy: number; ms: number };

/**
 * The sitting a flick asks for: -1 for the one before, 1 for the one after,
 * and nothing when the gesture is not a flick. A flick to the left turns
 * forward, as a page is turned.
 */
export function flickStep(flick: Flick): -1 | 1 | undefined {
  const { dx, dy, ms } = flick;
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(ms)) return undefined;
  if (ms > FLICK_MS) return undefined;
  if (Math.abs(dx) < FLICK_X) return undefined;
  if (Math.abs(dy) > Math.abs(dx) * FLICK_SLOPE) return undefined;
  return dx < 0 ? 1 : -1;
}

/**
 * Read flicks on an element, or on the page, and hand each one on. The
 * listeners are passive: the page is never held back while a gesture is read.
 */
export function bindFlicks(
  target: Document | HTMLElement,
  onTurn: (step: -1 | 1) => void,
): void {
  let from: { x: number; y: number; at: number } | undefined;

  // A Document and an element type their listeners as plain events, so each
  // gesture listener names the touch event it reads.
  const begin = ((event: TouchEvent) => {
    const touch = event.touches.length === 1 ? event.touches[0] : undefined;
    from = touch ? { x: touch.clientX, y: touch.clientY, at: Date.now() } : undefined;
  }) as EventListener;

  const end = ((event: TouchEvent) => {
    const start = from;
    from = undefined;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const step = flickStep({
      dx: touch.clientX - start.x,
      dy: touch.clientY - start.y,
      ms: Date.now() - start.at,
    });
    if (step) onTurn(step);
  }) as EventListener;

  const cancel = (() => {
    from = undefined;
  }) as EventListener;

  target.addEventListener("touchstart", begin, { passive: true });
  target.addEventListener("touchend", end, { passive: true });
  target.addEventListener("touchcancel", cancel, { passive: true });
}
