import type { Place } from "./place";
import type { Route } from "./route";
import { findEpisode, type Work, type WorkEpisode } from "./work";

/**
 * The sitting a route or a stored place should show. A number outside the
 * episode is brought back to the nearest sitting, so a link, a bookmark, or
 * a key press can never point past the episode.
 */
export function clampSitting(episode: WorkEpisode, sitting: number): number {
  const count = episode.sittings.length;
  if (count === 0) return 1;
  const whole = Number.isFinite(sitting) ? Math.trunc(sitting) : 1;
  return Math.min(Math.max(whole, 1), count);
}

/**
 * The sitting one step from `sitting`: the next or previous one inside the
 * episode, or the first or last of the nearest episode that has sittings.
 * An episode with no sittings is stepped over; the ends of the work have no
 * neighbour.
 */
export function neighbor(
  work: Work,
  episode: WorkEpisode,
  sitting: number,
  step: -1 | 1,
): Place | undefined {
  const index = sitting - 1 + step;
  if (index >= 0 && index < episode.sittings.length) {
    return { workId: work.id, episode: episode.number, sitting: index + 1 };
  }
  const order = work.books.flatMap((book) => book.episodes);
  const at = order.findIndex((item) => item.number === episode.number);
  if (at < 0) return undefined;
  for (let i = at + step; i >= 0 && i < order.length; i += step) {
    const beside = order[i];
    if (beside.sittings.length > 0) {
      return {
        workId: work.id,
        episode: beside.number,
        sitting: step < 0 ? beside.sittings.length : 1,
      };
    }
  }
  return undefined;
}

/**
 * The route the reader can actually show: an unknown work falls back to the
 * shelf, an unknown episode to the contents, and a sitting past the end of an
 * episode to the nearest one. The result is canonical, so its `href` is the
 * address the page belongs at.
 */
export function resolve(works: readonly Work[], route: Route): Route {
  if (route.name === "shelf") return route;
  const work = works.find((item) => item.id === route.workId);
  if (!work) return { name: "shelf" };
  if (route.name === "contents") return { name: "contents", workId: work.id };
  const episode = findEpisode(work, route.episode);
  if (!episode) return { name: "contents", workId: work.id };
  return {
    name: "sitting",
    workId: work.id,
    episode: episode.number,
    sitting: clampSitting(episode, route.sitting),
  };
}
