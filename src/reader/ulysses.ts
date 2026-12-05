import { books, episodes } from "../content/ulysses/episodes";
import { openEpisode } from "./ingest";
import { noteFileName, parseNote, type Note } from "./note";
import type { Work } from "./work";

const files = import.meta.glob("../../text/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});

const noteFiles = import.meta.glob("../../notes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function noteFor(episodeNumber: number, sittingId: string): Note | undefined {
  const name = `/${noteFileName(episodeNumber, sittingId)}`;
  const key = Object.keys(noteFiles).find((path) => path.endsWith(name));
  const raw = key ? noteFiles[key] : undefined;
  if (typeof raw !== "string") return undefined;
  return parseNote(raw);
}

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
          slug: episode.slug,
          title: episode.title,
          hour: episode.hour,
          place: episode.place,
          technique: episode.technique,
          sittings: opened.sittings.map((sitting) => {
            const note = noteFor(episode.number, sitting.id);
            return note ? { ...sitting, note } : sitting;
          }),
          colophon: opened.colophon,
        };
      }),
  })),
};

export const works: Work[] = [ulysses];

export function workById(id: string): Work | undefined {
  return works.find((work) => work.id === id);
}
