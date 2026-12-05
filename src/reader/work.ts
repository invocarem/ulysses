import type { Sitting } from "./ingest";

/** A book on the shelf. Ulysses is the first; others can be added beside it. */
export type Work = {
  id: string;
  title: string;
  author: string;
  edition: string;
  books: WorkBook[];
};

export type WorkBook = {
  id: string;
  roman: string;
  title: string;
  episodes: WorkEpisode[];
};

export type WorkEpisode = {
  number: number;
  /** Stable id, the name a person file lists in `episodes`. */
  slug: string;
  title: string;
  hour: string;
  place: string;
  technique: string;
  sittings: Sitting[];
  colophon?: string;
};

export function findEpisode(work: Work, number: number): WorkEpisode | undefined {
  for (const book of work.books) {
    const episode = book.episodes.find((item) => item.number === number);
    if (episode) return episode;
  }
  return undefined;
}

export function episodeCount(work: Work): number {
  return work.books.reduce((sum, book) => sum + book.episodes.length, 0);
}

export function sittingCount(work: Work): number {
  return work.books.reduce(
    (sum, book) => sum + book.episodes.reduce((inner, episode) => inner + episode.sittings.length, 0),
    0,
  );
}
