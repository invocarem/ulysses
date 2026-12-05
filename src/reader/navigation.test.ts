import { clampSitting, neighbor, resolve } from "./navigation";
import type { Work, WorkEpisode } from "./work";

function makeEpisode(number: number, sittings: number): WorkEpisode {
  return {
    number,
    slug: `e${number}`,
    title: `Episode ${number}`,
    hour: "8.00 a.m.",
    place: "Somewhere",
    technique: "Narrative",
    sittings: Array.from({ length: sittings }, (_, index) => ({
      id: `e${number}:${index + 1}`,
      sectionId: `e${number}`,
      sectionTitle: "",
      text: "the text",
    })),
  };
}

function makeWork(...episodes: WorkEpisode[]): Work {
  return {
    id: "w",
    title: "Work",
    author: "Author",
    edition: "Edition",
    books: [{ id: "i", roman: "I", title: "One", episodes }],
  };
}

const first = makeEpisode(1, 2);
const second = makeEpisode(2, 1);
const empty = makeEpisode(3, 0);
const fourth = makeEpisode(4, 2);
const work = makeWork(first, second, empty, fourth);
const shelf = [work];

describe("clampSitting", () => {
  test("keeps a sitting inside its episode", () => {
    expect(clampSitting(first, 1)).toBe(1);
    expect(clampSitting(first, 2)).toBe(2);
    expect(clampSitting(first, 0)).toBe(1);
    expect(clampSitting(first, -4)).toBe(1);
    expect(clampSitting(first, 999)).toBe(2);
  });

  test("a fraction or a stray value lands on a whole sitting", () => {
    expect(clampSitting(first, 1.7)).toBe(1);
    expect(clampSitting(first, Number.NaN)).toBe(1);
    expect(clampSitting(first, Number.POSITIVE_INFINITY)).toBe(1);
  });

  test("an episode with no sittings still has a first", () => {
    expect(clampSitting(empty, 3)).toBe(1);
  });
});

describe("neighbor", () => {
  test("moves inside the episode", () => {
    expect(neighbor(work, first, 1, 1)).toEqual({ workId: "w", episode: 1, sitting: 2 });
    expect(neighbor(work, first, 2, -1)).toEqual({ workId: "w", episode: 1, sitting: 1 });
  });

  test("crosses to the episode beside it", () => {
    expect(neighbor(work, first, 2, 1)).toEqual({ workId: "w", episode: 2, sitting: 1 });
    expect(neighbor(work, second, 1, -1)).toEqual({ workId: "w", episode: 1, sitting: 2 });
  });

  test("an empty episode is stepped over, forwards and back", () => {
    // Episode 3 has no sittings; episode 4 follows it.
    expect(neighbor(work, second, 1, 1)).toEqual({ workId: "w", episode: 4, sitting: 1 });
    expect(neighbor(work, fourth, 1, -1)).toEqual({ workId: "w", episode: 2, sitting: 1 });
    expect(neighbor(work, empty, 1, 1)).toEqual({ workId: "w", episode: 4, sitting: 1 });
    expect(neighbor(work, empty, 1, -1)).toEqual({ workId: "w", episode: 2, sitting: 1 });
  });

  test("the ends of the work have no neighbour", () => {
    expect(neighbor(work, first, 1, -1)).toBeUndefined();
    expect(neighbor(work, fourth, 2, 1)).toBeUndefined();
  });
});

describe("resolve", () => {
  test("a known route is kept, and its sitting brought inside the episode", () => {
    expect(resolve(shelf, { name: "sitting", workId: "w", episode: 1, sitting: 99 })).toEqual({
      name: "sitting",
      workId: "w",
      episode: 1,
      sitting: 2,
    });
    expect(resolve(shelf, { name: "contents", workId: "w" })).toEqual({ name: "contents", workId: "w" });
    expect(resolve(shelf, { name: "shelf" })).toEqual({ name: "shelf" });
  });

  test("an unknown work falls back to the shelf", () => {
    expect(resolve(shelf, { name: "contents", workId: "nope" })).toEqual({ name: "shelf" });
    expect(resolve(shelf, { name: "sitting", workId: "nope", episode: 1, sitting: 1 })).toEqual({
      name: "shelf",
    });
  });

  test("an unknown episode falls back to the contents", () => {
    expect(resolve(shelf, { name: "sitting", workId: "w", episode: 99, sitting: 1 })).toEqual({
      name: "contents",
      workId: "w",
    });
  });
});
