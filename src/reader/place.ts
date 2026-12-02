const KEY = "joyce.place";

export type Place = { workId: string; episode: number; sitting: number };

/** A stored place is trusted only when every field has the right shape. */
function isPlace(value: unknown): value is Place {
  if (typeof value !== "object" || value === null) return false;
  const { workId, episode, sitting } = value as Record<string, unknown>;
  return (
    typeof workId === "string" &&
    workId.length > 0 &&
    typeof episode === "number" &&
    Number.isInteger(episode) &&
    episode >= 1 &&
    typeof sitting === "number" &&
    Number.isInteger(sitting) &&
    sitting >= 1
  );
}

export function readPlace(): Place | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isPlace(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function writePlace(place: Place): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    // The page still reads if storage is blocked.
  }
}
