/**
 * Cutting an episode into slices. A slice is one sitting: the passage the
 * reader shows, with its exposition and its meditation.
 *
 * Paragraph runs are the cut. A blank line is a paragraph. A line break
 * inside a paragraph is verse, a split headline, or a speech-prefix, and
 * the slice keeps it.
 *
 * A section is cut as a whole. It stays one sitting while it fits the target
 * (900 words). A longer section is divided equally into the fewest sittings
 * that keep each under the target, cut at the paragraph boundaries that make
 * them most even — so 1,187 words becomes about 600 and 587, not 594 and 594.
 * A tail too small to read is folded back into the section. The content
 * decides where a cut may fall; the word count only chooses among the
 * paragraph breaks. Where that even cut falls in the wrong place, the section
 * names the later sittings in `breaks`, and the equal cut is not used.
 * A catechism sets `atQuestion`, and each sitting then opens on a question.
 *
 * A paragraph longer than twice the target is cut at sentence ends, never
 * mid-sentence. A boundary is a full stop, a question mark, or an
 * exclamation mark followed by a space. An ellipsis, a decimal, and a
 * title ("...", "3.50", "Mr.") are not boundaries.
 *
 * Penelope is the exception the other way. In the 1922 text the eight
 * sentences are eight paragraphs, and a full stop ends only the fourth
 * and the eighth, so a sentence run cannot see them. There is no
 * paragraph break inside a sentence to fall on either, so the section
 * names its later sittings in `breaks` and sets `midSentence`: a sitting
 * begins at a turn of thought, mid-sentence, and the table in
 * `episodes.ts` is the cut.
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

/** One indivisible piece of a section: a paragraph, or a sentence of a long one. */
type Unit = {
  paragraph: number;
  /** The unit's span inside its paragraph, so a cut keeps the text as printed. */
  from: number;
  to: number;
  words: number;
};

/** A section as paragraphs, trimmed, in reading order. */
function paragraphTexts(source: string): string[] {
  return source
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/**
 * The units of a section: whole paragraphs, except a paragraph longer than
 * twice the target, which is cut at its sentence ends. A unit is a span of its
 * paragraph, so the slice keeps the punctuation and any line break inside it.
 */
function sectionUnits(paragraphs: string[], target: number): Unit[] {
  const units: Unit[] = [];
  paragraphs.forEach((paragraph, index) => {
    const size = countWords(paragraph);
    if (size > target * 2) {
      for (const span of sentenceSpans(paragraph)) {
        units.push({
          paragraph: index,
          from: span.start,
          to: span.end,
          words: countWords(paragraph.slice(span.start, span.end)),
        });
      }
      return;
    }
    units.push({ paragraph: index, from: 0, to: paragraph.length, words: size });
  });
  return units;
}

/**
 * How many sittings a section wants: one while it fits the target, then the
 * fewest whose average is under it, divided equally.
 */
function sliceCount(total: number, target: number): number {
  return Math.max(1, Math.ceil(total / target));
}

/**
 * The most even boundaries for `count` sittings: the sum of the squared
 * distances from the share is least. A boundary falls only between units, so
 * a paragraph stays whole unless it was already cut into sentences.
 */
function balancedBounds(units: Unit[], count: number): number[] {
  const size = units.length;
  if (count <= 1 || size <= 1) return [0, size];

  const total = units.reduce((sum, unit) => sum + unit.words, 0);
  const share = total / count;
  const prefix = new Array<number>(size + 1).fill(0);
  for (let i = 0; i < size; i += 1) prefix[i + 1] = prefix[i] + units[i].words;

  const best: number[][] = Array.from({ length: count + 1 }, () =>
    new Array<number>(size + 1).fill(Number.POSITIVE_INFINITY),
  );
  const from: number[][] = Array.from({ length: count + 1 }, () =>
    new Array<number>(size + 1).fill(-1),
  );
  best[0][0] = 0;
  for (let k = 1; k <= count; k += 1) {
    for (let j = k; j <= size - (count - k); j += 1) {
      for (let i = k - 1; i < j; i += 1) {
        if (!Number.isFinite(best[k - 1][i])) continue;
        const words = prefix[j] - prefix[i];
        const cost = best[k - 1][i] + (words - share) ** 2;
        if (cost < best[k][j]) {
          best[k][j] = cost;
          from[k][j] = i;
        }
      }
    }
  }

  const bounds: number[] = [size];
  let j = size;
  for (let k = count; k >= 1; k -= 1) {
    const i = from[k][j];
    if (i < 0) return evenBounds(size, count);
    bounds.unshift(i);
    j = i;
  }
  return bounds[0] === 0 ? bounds : evenBounds(size, count);
}

/** The fallback when a section has too few units to balance: split by unit count. */
function evenBounds(size: number, count: number): number[] {
  return Array.from({ length: count + 1 }, (_, k) => Math.round((k * size) / count));
}

/** The smallest sitting, in words. */
function smallestSlice(units: Unit[], bounds: number[]): number {
  let smallest = Number.POSITIVE_INFINITY;
  for (let k = 0; k + 1 < bounds.length; k += 1) {
    let words = 0;
    for (let i = bounds[k]; i < bounds[k + 1]; i += 1) words += units[i].words;
    smallest = Math.min(smallest, words);
  }
  return smallest;
}

/** The text of the units from `first` to `last`, one paragraph after another. */
function sliceText(paragraphs: string[], units: Unit[], first: number, last: number): string {
  const groups: { paragraph: number; from: number; to: number }[] = [];
  for (let i = first; i <= last; i += 1) {
    const unit = units[i];
    const group = groups[groups.length - 1];
    if (group && group.paragraph === unit.paragraph) {
      group.to = unit.to;
    } else {
      groups.push({ paragraph: unit.paragraph, from: unit.from, to: unit.to });
    }
  }
  return groups
    .map((group) => paragraphs[group.paragraph].slice(group.from, group.to))
    .join("\n\n")
    .trim();
}

/**
 * Cut a stretch of prose into sittings. A section that fits the target stays
 * whole; a longer one is divided equally at paragraph breaks. A paragraph is
 * never split unless it is more than twice the target on its own; then it is
 * cut at sentence ends.
 *
 * `words <= 0` keeps the whole stretch as one slice.
 *
 * `questions` keeps each answer with the question before it, and a sitting
 * opens on a question.
 */
export function cutParagraphs(text: string, words: number, questions = false): string[] {
  const source = text.trim();
  if (!source) return [];
  if (words <= 0) return [source];

  const paragraphs = questions ? questionParagraphs(paragraphTexts(source)) : paragraphTexts(source);
  const units = sectionUnits(paragraphs, words);
  if (units.length === 0) return [];

  const total = units.reduce((sum, unit) => sum + unit.words, 0);
  let count = Math.min(sliceCount(total, words), units.length);
  let bounds = balancedBounds(units, count);
  // A tail too small to read is folded back into the section.
  while (count > 1 && smallestSlice(units, bounds) < words / 3) {
    count -= 1;
    bounds = balancedBounds(units, count);
  }

  const slices: string[] = [];
  for (let k = 0; k + 1 < bounds.length; k += 1) {
    const slice = sliceText(paragraphs, units, bounds[k], bounds[k + 1] - 1);
    if (slice) slices.push(slice);
  }
  return slices;
}

/**
 * Answers stay with the question they follow. A paragraph that ends on a
 * question mark opens the next group.
 */
function questionParagraphs(paragraphs: string[]): string[] {
  const grouped: string[] = [];
  for (const paragraph of paragraphs) {
    if (grouped.length === 0 || paragraph.endsWith("?")) grouped.push(paragraph);
    else grouped[grouped.length - 1] += `\n\n${paragraph}`;
  }
  return grouped;
}

/**
 * Sittings at named openings. The first sitting is the start of the section;
 * each break opens the next. A break begins a paragraph, except where the
 * section sets `midSentence`: then it may open inside a paragraph, at a word
 * boundary, and the sitting begins mid-sentence.
 */
function cutAtBreaks(text: string, breaks: string[], midSentence = false): string[] {
  const source = text.trim();
  if (!source) return [];

  const starts = [0];
  let from = 0;
  for (const opening of breaks) {
    const at = source.indexOf(opening, from);
    const paragraph = at > 0 && source.slice(at - 2, at) === "\n\n";
    const word = at > 0 && /\s/.test(source[at - 1]);
    if (!paragraph && !(midSentence && word)) {
      throw new Error(`Sitting break is not a later opening: ${opening}`);
    }
    starts.push(at);
    from = at + opening.length;
  }
  starts.push(source.length);

  const slices: string[] = [];
  for (let i = 0; i + 1 < starts.length; i += 1) {
    const slice = source.slice(starts[i], starts[i + 1]).trim();
    if (slice) slices.push(slice);
  }
  return slices;
}

/**
 * One section's text as slices. `breaks` names the sittings; a section with
 * `midSentence` may break inside a paragraph. `words: 0` keeps the section
 * whole. Otherwise the section is divided equally at paragraph breaks.
 */
export function sliceSection(text: string, plan: SectionPlan): string[] {
  if (plan.breaks?.length) return cutAtBreaks(text, plan.breaks, plan.midSentence === true);
  if (plan.words <= 0) {
    const whole = text.trim();
    return whole ? [whole] : [];
  }
  return cutParagraphs(text, plan.words, plan.atQuestion === true);
}
