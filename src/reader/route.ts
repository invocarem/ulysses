export type Route =
  | { name: "shelf" }
  | { name: "contents"; workId: string }
  | { name: "sitting"; workId: string; episode: number; sitting: number };

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "").replace(/\/+$/, "");
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return { name: "shelf" };
  if (parts.length === 1) return { name: "contents", workId: parts[0] };
  const episode = Number(parts[1]);
  const sitting = Number(parts[2] ?? "1");
  if (!Number.isInteger(episode) || episode < 1) return { name: "contents", workId: parts[0] };
  return {
    name: "sitting",
    workId: parts[0],
    episode,
    sitting: Number.isInteger(sitting) && sitting > 0 ? sitting : 1,
  };
}

export function href(route: Route): string {
  if (route.name === "shelf") return "#/";
  if (route.name === "contents") return `#/${route.workId}`;
  return `#/${route.workId}/${route.episode}/${route.sitting}`;
}
