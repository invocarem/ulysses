/**
 * The content's own vocabulary. This folder does not import the reader.
 * The reader maps these episodes onto sittings.
 *
 * Three levels, and they are not the novel's:
 *  - an episode, which is the chapter the reader navigates (eighteen);
 *  - a section, which is the exposition's cut inside an episode;
 *  - a slice, which is one sitting — one passage with its exposition.
 */

/** The three books, in reading order. */
export type BookId = "i" | "ii" | "iii";

export type Book = {
  id: BookId;
  roman: string;
  title: string;
  /** First and last episode in this book, inclusive. */
  from: number;
  to: number;
};

/**
 * How one stretch of an episode is cut for exposition.
 *
 * A section is what the episode itself offers: a movement of Circe, one of
 * Penelope's eight sentences, a vignette of Wandering Rocks. An episode with
 * no internal architecture gets one section holding the whole episode.
 *
 * Joyce divides nothing. A section is ours, and no section title should be
 * presented as his.
 */
export type SectionPlan = {
  /** Stable id, `<episode slug>-<n>`; the exposition cites this, not the title. */
  id: string;
  /** The label inside the episode: "1", "i", "Sentence IV". Empty for a whole episode. */
  n: string;
  /** Working title, in the exposition's own words. Rename it freely. */
  title: string;
  /**
   * Target words for one slice (one sitting) inside this section.
   * 0 keeps the section whole: a Penelope sentence is one sitting however long.
   */
  words: number;
  /** Expected slices, where the text has a known count. A hint, not a rule. */
  slices?: number;
  /**
   * Opening words of this section in the episode file. The ingest searches
   * for them. They begin a paragraph. This opens the first sitting.
   */
  anchor?: string;
  /**
   * Opening words of each later sitting, when the even cut would fall in the
   * wrong place. Each one begins a paragraph, in order, after the anchor.
   * The equal-word cut is not used.
   */
  breaks?: string[];
  /**
   * Pack the sittings so each one begins at a question. An answer stays with
   * its question. Ithaca's catechism.
   */
  atQuestion?: boolean;
  /**
   * A `breaks` entry may fall inside a paragraph, at a word boundary, so a
   * later sitting begins mid-sentence. Penelope's sentences have no paragraph
   * break to cut at; the table of turns is the only cut.
   */
  midSentence?: boolean;
  /** What is awkward here, or how the text wants to be cut. */
  note?: string;
};

export type Episode = {
  number: number;
  /**
   * Stable id, and the name a person file lists in `episodes`: `nestor` for
   * the sections `nestor-1` and `nestor-2`. It is not the title.
   */
  slug: string;
  book: BookId;
  title: string;
  /** Gilbert's schema, facts only. See the note at the head of `episodes.ts`. */
  hour: string;
  place: string;
  technique: string;
  /** How the episode is cut. The sections cover the whole episode. */
  sections: SectionPlan[];
  /** What is hard about this episode, in the exposition's own words. */
  note?: string;
};
