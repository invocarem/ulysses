/**
 * Cutting an episode into slices. A slice is one sitting: the passage the
 * reader shows, with its exposition and its meditation.
 *
 * Two cuts cover the novel. Paragraph runs serve every episode that has
 * paragraph breaks to trust. Sentence runs serve Penelope, whose eight
 * sentences are the only breaks it has. A boundary is a full stop, a
 * question mark, or an exclamation mark followed by a space. An ellipsis,
 * a decimal, and a title ("...", "3.50", "Mr.") are not boundaries. A long
 * paragraph is cut at those boundaries, never mid-sentence, and the slice
 * keeps the line breaks of the text it was cut from.
 */

import type { SectionPlan } from "./types";

const CLOSERS = /["'”’»)\]]/;

/** Titles and initials that end in a full stop without ending a sentence. */
const ABBREV = new Set([
  "mr",
  "mrs",
  "ms",
  "dr",
  "st",
  "prof",
  "rev",
  "capt",
  "col",
  "gen",
  "lt",
  "sgt",
  "jr",
  "sr",
  "vs",
  "etc",
]);

/** True when the stop at `stop` closes an abbreviation or an initial, not a sentence. */
function isAbbrev(text: string, stop: number): boolean {
  const word = /([A-Za-z]+)$/.exec(text.slice(0, stop))?.[1] ?? "";
  if (!word) return false;
  if (word.length === 1) return true;
  return ABBREV.has(word.toLowerCase());
}

/** Words in a stretch of text, split on whitespace. */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

type Span = { start: number; end: number };

/**
 * Sentence spans in `source`, punctuation kept, whitespace between sentences
 * left outside the span. A full stop, question mark, or exclamation mark
 * followed by a space (or by the end) closes a sentence. A dot inside an
 * ellipsis ("..."), a number ("3.50"), or an abbreviation ("Mr.") does not.
 */
function sentenceSpans(source: string): Span[] {
  const spans: Span[] = [];
  let start = 0;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;
    if (ch === "." && (source[i - 1] === "." || source[i + 1] === ".")) continue;

    let end = i + 1;
    while (end < source.length && CLOSERS.test(source[end])) end += 1;

    const atEnd = end >= source.length;
    if (!atEnd && !/\s/.test(source[end])) continue;
    if (ch === "." && isAbbrev(source, i)) continue;

    if (source.slice(start, end).trim()) spans.push({ start, end });
    start = end;
    i = end - 1;
  }

  if (source.slice(start).trim()) spans.push({ start, end: source.length });
  return spans;
}

/**
 * Every sentence in a stretch of prose, punctuation kept.
 *
 * Penelope has eight sentences and no other punctuation, so a full stop
 * followed by a space (or by the end) is the only boundary there is.
 */
export function cutSentences(text: string): string[] {
  const source = text.trim();
  if (!source) return [];
  return sentenceSpans(source).map((span) => source.slice(span.start, span.end).trim());
}

/**
 * A paragraph too long for one slice: group its sentences up to the target.
 * Each slice is a span of the original paragraph, so a line break inside a
 * sentence stays. A paragraph of one sentence comes back whole.
 */
function cutLongParagraph(paragraph: string, words: number): string[] {
  const spans = sentenceSpans(paragraph);
  if (spans.length <= 1) return [paragraph];

  const slices: string[] = [];
  let groupFrom = spans[0].start;
  let count = 0;

  for (let i = 0; i < spans.length; i += 1) {
    count += countWords(paragraph.slice(spans[i].start, spans[i].end));
    const last = i === spans.length - 1;
    if (count >= words || last) {
      const groupTo = last ? paragraph.length : spans[i + 1].start;
      const slice = paragraph.slice(groupFrom, groupTo).trim();
      if (slice) slices.push(slice);
      groupFrom = groupTo;
      count = 0;
    }
  }
  return slices;
}

/**
 * Cut a stretch of prose into slices of about `words` words, at paragraph
 * breaks. A paragraph is never split unless it is more than twice the target
 * on its own; then it is cut at sentence ends.
 *
 * `words <= 0` keeps the whole stretch as one slice.
 */
export function cutParagraphs(text: string, words: number): string[] {
  const source = text.trim();
  if (!source) return [];
  if (words <= 0) return [source];

  const paragraphs = source
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const slices: string[] = [];
  let buffer: string[] = [];
  let count = 0;

  const flush = () => {
    if (buffer.length === 0) return;
    slices.push(buffer.join("\n\n"));
    buffer = [];
    count = 0;
  };

  for (const paragraph of paragraphs) {
    const size = countWords(paragraph);
    if (size > words * 2) {
      flush();
      slices.push(...cutLongParagraph(paragraph, words));
      continue;
    }
    buffer.push(paragraph);
    count += size;
    if (count >= words) flush();
  }
  flush();
  return slices;
}

/**
 * One section's text as slices. `words: 0` keeps the section whole: a
 * Penelope sentence is one sitting however long it runs.
 */
export function sliceSection(text: string, plan: SectionPlan): string[] {
  if (plan.words <= 0) {
    const whole = text.trim();
    return whole ? [whole] : [];
  }
  return cutParagraphs(text, plan.words);
}
