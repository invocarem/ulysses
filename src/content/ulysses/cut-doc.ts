/**
 * The cut as a document: each episode, its sections, and the sittings the
 * ingest makes of them. `docs/cut.md` is generated from here, so the code stays
 * the source: a test fails when the file no longer matches the episodes or the
 * text. The prose is ours; no section title is Joyce's.
 */

import { books, episodes } from "./episodes";
import type { Episode } from "./types";

/** Section id → sittings, counted by the ingest. */
export type SittingCounts = ReadonlyMap<string, number>;

/** "the kitchen" mid-sentence; a proper name keeps its capital. */
function inSentence(title: string): string {
  return title.startsWith("The ") ? `the ${title.slice(4)}` : title;
}

/** "a", "a and b", "a, b, and c". */
function joinWords(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function sittingLabel(n: number): string {
  return `${n} sitting${n === 1 ? "" : "s"}`;
}

/** One episode: the sections it has, the sittings they take, and the note. */
function episodeEntry(episode: Episode, counts: SittingCounts): string {
  const sections = episode.sections;
  const numbers = sections.map((section) => counts.get(section.id) ?? 0);
  const total = numbers.reduce((sum, n) => sum + n, 0);
  const names = sections.map((section) => inSentence(section.title));
  const oneEach = numbers.every((n) => n === 1);
  const named = sections.length <= 7 ? ` — ${joinWords(names)} —` : "";
  const lines = [
    `### ${episode.number}. ${episode.title}`,
    "",
    `*${episode.hour} · ${episode.place} · ${episode.technique}*`,
    "",
    `${episode.title} has ${sections.length} section${sections.length === 1 ? "" : "s"}${named} and ${sittingLabel(total)}${oneEach ? ", one each" : ""}.`,
  ];

  if (!oneEach) {
    if (sections.length <= 7) {
      // Every section named, in reading order, with its sittings.
      const first = `${sittingLabel(numbers[0])} ${numbers[0] === 1 ? "goes" : "go"} to ${names[0]}`;
      const rest = names.slice(1).map((name, index) => `${numbers[index + 1]} to ${name}`);
      lines.push("", `${joinWords([first, ...rest])}.`);
    } else {
      // Too many to name every count: the sections that take more than one,
      // then the rest in one phrase.
      const multi = sections
        .map((section, index) => ({ name: inSentence(section.title), n: numbers[index] }))
        .filter((item) => item.n > 1);
      const single = names.filter((_, index) => numbers[index] === 1);
      const first = `${sittingLabel(multi[0].n)} go to ${multi[0].name}`;
      const rest = multi.slice(1).map((item) => `${item.n} to ${item.name}`);
      let sentence = joinWords([first, ...rest]);
      if (single.length === 1) sentence += "; the remaining section is one sitting";
      else if (single.length > 1) sentence += `; ${joinWords(single)} take one sitting each`;
      lines.push("", `${sentence}.`);
    }
  }

  if (episode.note) lines.push("", episode.note);
  return lines.join("\n");
}

/** The whole document. The rules stay in `PLAN.md`; this is the shape they make. */
export function renderCutDoc(counts: SittingCounts): string {
  const sectionTotal = episodes.reduce((sum, episode) => sum + episode.sections.length, 0);
  const sittingTotal = episodes.reduce(
    (sum, episode) =>
      sum + episode.sections.reduce((inner, section) => inner + (counts.get(section.id) ?? 0), 0),
    0,
  );
  const lines = [
    "# The cut, episode by episode",
    "",
    "Generated from `src/content/ulysses/episodes.ts` and the files in `text/` by",
    "`npm run doc`. Do not edit it by hand: the sections are the code's, and the",
    "sitting counts are what the ingest makes of them. The rules are in `PLAN.md`.",
    "",
    "A section is cut as a whole. It stays one sitting while it fits its target;",
    "a longer one is divided equally at paragraph breaks, and a section that names",
    "its later sittings is cut there instead. A break begins a paragraph unless the",
    "section sets `midSentence`, and then a later sitting may begin mid-sentence, at",
    "a turn of thought. A section with `words: 0` is one sitting however long it",
    "runs. Ithaca opens each sitting on a question, and the answer stays with it.",
    "",
    `${episodes.length} episodes, ${sectionTotal} sections, ${sittingTotal} sittings.`,
  ];

  for (const book of books) {
    lines.push("", `## ${book.roman} · ${book.title}`);
    for (const episode of episodes.filter((entry) => entry.book === book.id)) {
      lines.push("", episodeEntry(episode, counts));
    }
  }
  return `${lines.join("\n")}\n`;
}
