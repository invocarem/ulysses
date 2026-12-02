import { sliceSection } from "../content/ulysses/split";
import type { Episode } from "../content/ulysses/types";
import type { Note } from "./note";

/** One sitting: the passage on the page, and its note when one has been written. */
export type Sitting = {
  id: string;
  sectionId: string;
  sectionTitle: string;
  text: string;
  /** Exposition for this sitting. Absent until a note is written. */
  note?: Note;
};

export type OpenedEpisode = {
  sittings: Sitting[];
  /** The 1922 dateline, kept off Penelope's last sentence. */
  colophon?: string;
};

const COLOPHON = "Trieste-Zurich-Paris,\n1914-1921.";

/**
 * Cut one episode file into sittings. Section anchors locate the stretches,
 * each searched forward from the one before, so a repeated opening matches
 * the later scene. Each stretch is then cut by its own `words` target.
 */
export function openEpisode(episode: Episode, source: string): OpenedEpisode {
  const text = source.replace(/\r\n/g, "\n").trim();
  let from = 0;
  const starts = episode.sections.map((section) => {
    const anchor = section.anchor ?? "";
    const at = anchor ? text.indexOf(anchor, from) : -1;
    if (at < 0) throw new Error(`Anchor not found for ${section.id}`);
    from = at + anchor.length;
    return at;
  });
  for (let i = 1; i < starts.length; i += 1) {
    if (starts[i] <= starts[i - 1]) {
      throw new Error(`Anchors out of order in episode ${episode.number}`);
    }
  }

  let colophon: string | undefined;
  const sittings: Sitting[] = [];
  episode.sections.forEach((section, index) => {
    const end = index + 1 < starts.length ? starts[index + 1] : text.length;
    let body = text.slice(starts[index], end).trim();
    if (index === episode.sections.length - 1 && body.endsWith(COLOPHON)) {
      colophon = COLOPHON;
      body = body.slice(0, -COLOPHON.length).trim();
    }
    sliceSection(body, section).forEach((slice, sliceIndex) => {
      sittings.push({
        id: `${section.id}:${sliceIndex + 1}`,
        sectionId: section.id,
        sectionTitle: section.title,
        text: slice,
      });
    });
  });
  return { sittings, colophon };
}
