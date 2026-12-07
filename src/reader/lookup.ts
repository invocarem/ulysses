/**
 * A place, a person, or a word opened from a selection in the passage. The files
 * are written by hand, like notes. The match is the list of names, and a person
 * and a word may name the episodes their slips open in. The 1922 text is not
 * marked up.
 */

import { episodes } from "../content/ulysses/episodes";
import { parseNote, type Block } from "./note";

export type Place = {
  kind: "place";
  id: string;
  names: string[];
  drawing: string;
  /** Fraction of the board, from the left. */
  x: number;
  /** Fraction of the board, from the top. */
  y: number;
  /** The episode place this entry stands for, such as `The Strand`. */
  episodePlace?: string;
  blocks: Block[];
};

/** What a person and a word have in common: the names, and where they open. */
type Named = {
  id: string;
  names: string[];
  /** The episodes the slip opens in, by slug. Absent means every episode. */
  episodes?: string[];
  blocks: Block[];
};

export type Person = Named & { kind: "person" };

/** A word of the book that wants a note: what it means, and where it appears. */
export type Word = Named & { kind: "word" };

export type Entry = Place | Person | Word;

export type Board = {
  id: string;
  svg: string;
  /** Absent when the SVG has no viewBox. That drawing fails the check. */
  view?: { width: number; height: number };
};

export type Hit = {
  entry: Entry;
  /** The longest listed name the selection matched. */
  heading: string;
};

type Field = string | string[];

const placeFiles = import.meta.glob("../../places/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const peopleFiles = import.meta.glob("../../people/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const wordFiles = import.meta.glob("../../words/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const drawingFiles = import.meta.glob("../../assets/dublin-*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

function isLetter(ch: string): boolean {
  return ch !== "" && /\p{L}/u.test(ch);
}

/** Words of a selection or a name. A possessive apostrophe is not part of the word. */
export function wordsOf(raw: string): string[] {
  const text = raw.toLowerCase().replace(/[’‘]/g, "'");
  const words: string[] = [];
  let i = 0;
  while (i < text.length) {
    if (!isLetter(text[i] ?? "")) {
      i += 1;
      continue;
    }
    let j = i + 1;
    while (j < text.length && isLetter(text[j] ?? "")) j += 1;
    words.push(text.slice(i, j));
    i = j;
    if (text[i] === "'" && text[i + 1] === "s" && !isLetter(text[i + 2] ?? "")) i += 2;
  }
  return words;
}

function listedKey(name: string): string {
  return name.trim().toLowerCase().replace(/[’‘]/g, "'");
}

/** True when the selection is the name, a whole word of it, or a contiguous run of its words. */
function covers(selection: string[], name: string[]): boolean {
  if (selection.length === 0 || selection.length > name.length) return false;
  for (let i = 0; i <= name.length - selection.length; i += 1) {
    let same = true;
    for (let j = 0; j < selection.length; j += 1) {
      if (selection[j] !== name[i + j]) {
        same = false;
        break;
      }
    }
    if (same) return true;
  }
  return false;
}

/**
 * The one entry a selection names, in the episode the reader is in. A person or
 * a word listed for some episodes opens in those only, and one with no list opens
 * everywhere. A miss, a selection longer than every listed name, and a selection
 * two entries would claim all return nothing.
 */
export function matchEntry(selection: string, entries: Entry[], episode?: string): Hit | undefined {
  const trimmed = selection.trim();
  if (!trimmed) return undefined;
  const open = entries.filter(
    (entry) =>
      entry.kind === "place" || !entry.episodes || (episode !== undefined && entry.episodes.includes(episode)),
  );
  let longest = 0;
  for (const entry of open) {
    for (const name of entry.names) longest = Math.max(longest, name.length);
  }
  if (trimmed.length > longest) return undefined;
  const wanted = wordsOf(trimmed);
  if (wanted.length === 0) return undefined;
  const hits: Hit[] = [];
  for (const entry of open) {
    const matched = entry.names.filter((name) => covers(wanted, wordsOf(name)));
    if (matched.length === 0) continue;
    const heading = matched.reduce((best, name) => (name.length > best.length ? name : best));
    hits.push({ entry, heading });
  }
  if (hits.length !== 1) return undefined;
  return hits[0];
}

function readHeader(source: string): { fields: Map<string, Field>; body: string } {
  const text = source.replace(/\r\n?/g, "\n");
  if (!text.startsWith("---\n")) throw new Error("a lookup file needs a header");
  const lines = text.split("\n");
  let close = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === "---") {
      close = i;
      break;
    }
  }
  if (close < 0) throw new Error("a lookup header is not closed");
  const fields = new Map<string, Field>();
  let listKey: string | undefined;
  for (const line of lines.slice(1, close)) {
    if (line.trim() === "") continue;
    const item = /^(\s*)-\s+(.*)$/.exec(line);
    if (item && listKey) {
      const current = fields.get(listKey);
      if (!Array.isArray(current)) throw new Error(`${listKey} is not a list`);
      if (!item[2].trim()) throw new Error("an empty name");
      current.push(item[2].trim());
      continue;
    }
    const field = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!field?.[1]) throw new Error(`a header line cannot be read: ${line}`);
    if (!field[2].trim()) {
      fields.set(field[1], []);
      listKey = field[1];
      continue;
    }
    fields.set(field[1], field[2].trim());
    listKey = undefined;
  }
  return { fields, body: lines.slice(close + 1).join("\n") };
}

function namesOf(fields: Map<string, Field>): string[] {
  const names = fields.get("names");
  if (!Array.isArray(names) || names.length === 0) throw new Error("names are required");
  return names;
}

function fraction(fields: Map<string, Field>, key: string): number {
  const value = fields.get(key);
  if (typeof value !== "string") throw new Error(`${key} is required`);
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error(`${key} is not a number`);
  return number;
}

export function parsePlace(id: string, source: string): Place {
  const { fields, body } = readHeader(source);
  if (fields.has("episodes")) throw new Error(`${id} lists episodes, and a place does not`);
  const drawing = fields.get("drawing");
  if (typeof drawing !== "string" || !drawing) throw new Error(`${id} names no drawing`);
  const episodePlace = fields.get("episodePlace");
  const place: Place = {
    kind: "place",
    id,
    names: namesOf(fields),
    drawing,
    x: fraction(fields, "x"),
    y: fraction(fields, "y"),
    blocks: parseNote(body).blocks,
  };
  if (typeof episodePlace === "string" && episodePlace) place.episodePlace = episodePlace;
  return place;
}

/** The episodes a person or a word lists. Absent means every episode. */
function episodesOf(fields: Map<string, Field>, id: string): string[] | undefined {
  const listed = fields.get("episodes");
  if (listed === undefined) return undefined;
  if (!Array.isArray(listed)) throw new Error(`${id} writes episodes as one value, and it is a list`);
  if (listed.length === 0) throw new Error(`${id} lists episodes and names none`);
  return listed;
}

/** The header a person and a word share: names, and the episodes they open in. */
function readNamed(id: string, source: string): Named {
  const { fields, body } = readHeader(source);
  for (const key of fields.keys()) {
    if (key !== "names" && key !== "episodes") {
      throw new Error(`${id} has a header field that is neither names nor episodes: ${key}`);
    }
  }
  const named: Named = { id, names: namesOf(fields), blocks: parseNote(body).blocks };
  const listed = episodesOf(fields, id);
  if (listed) named.episodes = listed;
  return named;
}

export function parsePerson(id: string, source: string): Person {
  return { kind: "person", ...readNamed(id, source) };
}

/** A word of the book: the same header as a person, and the prose is the note. */
export function parseWord(id: string, source: string): Word {
  return { kind: "word", ...readNamed(id, source) };
}

/** The viewBox size. Missing or empty means the drawing cannot hold a pin. */
export function viewBoxOf(svg: string): { width: number; height: number } | undefined {
  const match = /viewBox="\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)\s*"/.exec(svg);
  if (!match) return undefined;
  const width = Number(match[3]);
  const height = Number(match[4]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return undefined;
  return { width, height };
}

/**
 * Listed names are unique, one entry stands for one episode place, every place
 * sits on a board that can hold it, and a person or a word opens only in episodes
 * the book has. An empty list is a book with no places yet, and that is allowed.
 */
export function checkLookup(entries: Entry[], drawings: Board[]): void {
  const seen = new Map<string, string>();
  for (const entry of entries) {
    for (const name of entry.names) {
      const key = listedKey(name);
      const prior = seen.get(key);
      if (prior) throw new Error(`“${name}” is listed in ${prior} and ${entry.id}`);
      seen.set(key, entry.id);
    }
  }
  const known = new Set(episodes.map((episode) => episode.slug));
  for (const entry of entries) {
    if (entry.kind === "place" || !entry.episodes) continue;
    for (const slug of entry.episodes) {
      if (!known.has(slug)) throw new Error(`${entry.id} lists ${slug}, which is no episode`);
    }
  }
  const episodePlaces = new Map<string, string>();
  for (const entry of entries) {
    if (entry.kind !== "place" || !entry.episodePlace) continue;
    const prior = episodePlaces.get(entry.episodePlace);
    if (prior) throw new Error(`${entry.episodePlace} is on ${prior} and ${entry.id}`);
    episodePlaces.set(entry.episodePlace, entry.id);
  }
  const boards = new Map(drawings.map((drawing) => [drawing.id, drawing]));
  for (const drawing of drawings) {
    if (!drawing.view) throw new Error(`${drawing.id} has no viewBox`);
  }
  for (const entry of entries) {
    if (entry.kind !== "place") continue;
    const board = boards.get(entry.drawing);
    if (!board?.view) throw new Error(`${entry.id} names ${entry.drawing}, which has no view`);
    if (entry.x < 0 || entry.x > 1 || entry.y < 0 || entry.y > 1) {
      throw new Error(`${entry.id} sits outside ${entry.drawing}`);
    }
  }
}

function fileId(path: string, suffix: string): string {
  const name = path.split(/[/\\]/).pop() ?? "";
  return name.endsWith(suffix) ? name.slice(0, -suffix.length) : name;
}

function sources(files: Record<string, unknown>, suffix: string): { id: string; source: string }[] {
  return Object.entries(files).map(([path, source]) => {
    if (typeof source !== "string") throw new Error(`unreadable ${path}`);
    return { id: fileId(path, suffix), source };
  });
}

export function assemble(
  places: { id: string; source: string }[],
  people: { id: string; source: string }[],
  words: { id: string; source: string }[],
  drawings: { id: string; source: string }[],
): { entries: Entry[]; drawings: Board[] } {
  const entries: Entry[] = [
    ...places.map((file) => parsePlace(file.id, file.source)),
    ...people.map((file) => parsePerson(file.id, file.source)),
    ...words.map((file) => parseWord(file.id, file.source)),
  ];
  const boards = drawings.map((file): Board => ({ id: file.id, svg: file.source, view: viewBoxOf(file.source) }));
  return { entries, drawings: boards };
}

const index = assemble(
  sources(placeFiles, ".md"),
  sources(peopleFiles, ".md"),
  sources(wordFiles, ".md"),
  sources(drawingFiles, ".svg"),
);
checkLookup(index.entries, index.drawings);

export const lookupEntries: Entry[] = index.entries;
export const lookupBoards: Board[] = index.drawings;

/** The other mark on this board: the episode's own place, when it is a different entry. */
export function episodeMark(place: Place, episodePlace: string, entries: Entry[]): Place | undefined {
  for (const entry of entries) {
    if (entry.kind !== "place" || entry.id === place.id) continue;
    if (entry.drawing === place.drawing && entry.episodePlace === episodePlace) return entry;
  }
  return undefined;
}
