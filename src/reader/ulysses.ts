import { books, episodes } from "../content/ulysses/episodes";
import { openEpisode } from "./ingest";
import type { Work } from "./work";

const files = import.meta.glob("../../text/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

function textFor(number: number): string {
  const key = Object.keys(files).find((path) => path.includes(`/${String(number).padStart(2, "0")}-`));
  const text = key ? files[key] : undefined;
  if (typeof text !== "string") throw new Error(`No text for episode ${number}`);
  return text;
}

export const ulysses: Work = {
  id: "ulysses",
  title: "Ulysses",
  author: "James Joyce",
  edition: "Shakespeare and Company, Paris, 1922",
  books: books.map((book) => ({
    id: book.id,
    roman: book.roman,
    title: book.title,
    episodes: episodes
      .filter((episode) => episode.book === book.id)
      .map((episode) => {
        const opened = openEpisode(episode, textFor(episode.number));
        return {
          number: episode.number,
          title: episode.title,
          hour: episode.hour,
          place: episode.place,
          technique: episode.technique,
          sittings: opened.sittings,
          colophon: opened.colophon,
        };
      }),
  })),
};

export const works: Work[] = [ulysses];

export function workById(id: string): Work | undefined {
  return works.find((work) => work.id === id);
}
