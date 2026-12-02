import { href, parseRoute } from "./route";

describe("routes", () => {
  test("the shelf, the contents, and a sitting", () => {
    expect(parseRoute("")).toEqual({ name: "shelf" });
    expect(parseRoute("#/ulysses")).toEqual({ name: "contents", workId: "ulysses" });
    expect(parseRoute("#/ulysses/4/2")).toEqual({
      name: "sitting",
      workId: "ulysses",
      episode: 4,
      sitting: 2,
    });
    expect(href({ name: "sitting", workId: "ulysses", episode: 18, sitting: 8 })).toBe("#/ulysses/18/8");
  });

  test("a bare hash, a trailing slash, and a missing sitting", () => {
    expect(parseRoute("#")).toEqual({ name: "shelf" });
    expect(parseRoute("#/")).toEqual({ name: "shelf" });
    expect(parseRoute("#/ulysses/")).toEqual({ name: "contents", workId: "ulysses" });
    expect(parseRoute("#/ulysses/4")).toEqual({
      name: "sitting",
      workId: "ulysses",
      episode: 4,
      sitting: 1,
    });
  });

  test("a bad episode falls back to the contents", () => {
    for (const hash of ["#/ulysses/0", "#/ulysses/-3", "#/ulysses/abc", "#/ulysses/2.5"]) {
      expect(parseRoute(hash), hash).toEqual({ name: "contents", workId: "ulysses" });
    }
  });

  test("a bad sitting falls back to the first", () => {
    for (const hash of ["#/ulysses/4/0", "#/ulysses/4/-1", "#/ulysses/4/x", "#/ulysses/4/1.5"]) {
      expect(parseRoute(hash), hash).toEqual({
        name: "sitting",
        workId: "ulysses",
        episode: 4,
        sitting: 1,
      });
    }
  });

  test("segments past the sitting are ignored", () => {
    expect(parseRoute("#/ulysses/4/2/9")).toEqual({
      name: "sitting",
      workId: "ulysses",
      episode: 4,
      sitting: 2,
    });
  });

  test("every href parses back to the route it came from", () => {
    const routes = [
      { name: "shelf" },
      { name: "contents", workId: "ulysses" },
      { name: "sitting", workId: "ulysses", episode: 1, sitting: 1 },
      { name: "sitting", workId: "ulysses", episode: 15, sitting: 34 },
    ] as const;
    for (const route of routes) {
      expect(parseRoute(href(route))).toEqual(route);
    }
  });
});
