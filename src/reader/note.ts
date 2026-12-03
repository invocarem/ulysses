/**
 * A note is the exposition of one sitting. The file is named from the sitting,
 * and the markdown is the small set in `docs/notes.md`: paragraphs, lists,
 * tables, and three inline marks. Nothing in the file is HTML.
 */

export type Inline =
  | { type: "text"; text: string }
  | { type: "em"; children: Inline[] }
  | { type: "strong"; children: Inline[] }
  | { type: "code"; text: string };

export type Align = "left" | "center" | "right";

export type Block =
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: ListItem[] }
  | { type: "table"; align: Align[]; header: Inline[][]; rows: Inline[][][] };

export type ListItem = { blocks: Block[] };

export type Note = {
  title?: string;
  /** The sitting's first and last words, shown under the title. */
  span?: string;
  /**
   * Exact phrases from the sitting, in reading order. Each one opens a
   * paragraph of the note; the reader marks it in the passage and numbers the
   * note paragraph to match, so a note can be traced to the text.
   */
  beats?: string[];
  blocks: Block[];
};

/** `calypso-1:1` in episode 4 is the file `04-calypso-1.1.md`. */
export function noteFileName(episodeNumber: number, sittingId: string): string {
  const colon = sittingId.lastIndexOf(":");
  const sectionId = sittingId.slice(0, colon);
  const index = sittingId.slice(colon + 1);
  return `${String(episodeNumber).padStart(2, "0")}-${sectionId}.${index}.md`;
}

const NOTE_NAME = /^(\d{2})-(.+)\.([1-9]\d*)\.md$/;

/** The sitting a note file names. A name that is not a binding does not parse. */
export function parseNoteName(fileName: string): { episode: number; sittingId: string } | undefined {
  const match = NOTE_NAME.exec(fileName);
  if (!match?.[2]) return undefined;
  return { episode: Number(match[1]), sittingId: `${match[2]}:${match[3]}` };
}

/** Read one note file: an optional header, then the blocks of the body. */
export function parseNote(source: string): Note {
  const text = source.replace(/\r\n?/g, "\n");
  const matter = frontMatter(text);
  return { title: matter.title, span: matter.span, beats: matter.beats, blocks: parseBlocks(matter.body) };
}

function frontMatter(text: string): {
  title?: string;
  span?: string;
  beats?: string[];
  body: string;
} {
  if (!text.startsWith("---\n")) return { body: text };
  const lines = text.split("\n");
  let close = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === "---") {
      close = i;
      break;
    }
  }
  if (close === -1) return { body: text };
  let title: string | undefined;
  let span: string | undefined;
  let beats: string[] | undefined;
  for (const line of lines.slice(1, close)) {
    const titleMatch = /^title:\s*(.*)$/.exec(line);
    if (titleMatch && title === undefined && titleMatch[1].trim()) title = titleMatch[1].trim();
    const spanMatch = /^span:\s*(.*)$/.exec(line);
    if (spanMatch && span === undefined && spanMatch[1].trim()) span = spanMatch[1].trim();
    const beatsMatch = /^beats:\s*(.*)$/.exec(line);
    if (beatsMatch && beats === undefined) beats = readBeats(beatsMatch[1]);
  }
  return { title, span, beats, body: lines.slice(close + 1).join("\n") };
}

/** A `beats` line is a JSON array of phrases; a malformed line is no beats. */
function readBeats(raw: string): string[] | undefined {
  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value) && value.length > 0) {
      const phrases = value.filter((item): item is string => typeof item === "string");
      if (phrases.length === value.length && phrases.every((phrase) => phrase.trim())) {
        return phrases.map((phrase) => phrase.trim());
      }
    }
  } catch {
    // no beats
  }
  return undefined;
}

function parseBlocks(source: string): Block[] {
  const lines = source.split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    if (lines[i].trim() === "") {
      i += 1;
      continue;
    }
    if (isTableStart(lines, i)) {
      const table = readTable(lines, i);
      blocks.push(table.block);
      i = table.next;
      continue;
    }
    const marker = listMarker(lines[i]);
    if (marker) {
      const list = readList(lines, i, marker.indent, marker.ordered);
      blocks.push(list.block);
      i = list.next;
      continue;
    }
    const start = i;
    i += 1;
    while (i < lines.length && lines[i].trim() !== "" && !isTableStart(lines, i) && !listMarker(lines[i])) {
      i += 1;
    }
    blocks.push({
      type: "paragraph",
      children: parseInlines(lines.slice(start, i).map((line) => line.trim()).join(" ")),
    });
  }
  return blocks;
}

type Marker = { indent: number; ordered: boolean; text: string; contentIndent: number };

function indentOf(line: string): number {
  let n = 0;
  while (line[n] === " ") n += 1;
  return n;
}

/** A bullet is `- `; a numbered item is `1. `. The indent is how lists nest. */
function listMarker(line: string): Marker | undefined {
  const indent = indentOf(line);
  const rest = line.slice(indent);
  const bullet = /^- (.*)$/.exec(rest);
  if (bullet) return { indent, ordered: false, text: bullet[1], contentIndent: indent + 2 };
  const numbered = /^(\d+)\. (.*)$/.exec(rest);
  if (!numbered) return undefined;
  return {
    indent,
    ordered: true,
    text: numbered[2],
    contentIndent: indent + numbered[1].length + 2,
  };
}

function dedent(line: string, width: number): string {
  let n = 0;
  while (n < width && line[n] === " ") n += 1;
  return line.slice(n);
}

function readList(
  lines: string[],
  start: number,
  indent: number,
  ordered: boolean,
): { block: Extract<Block, { type: "list" }>; next: number } {
  const items: ListItem[] = [];
  let i = start;
  while (i < lines.length) {
    let j = i;
    while (j < lines.length && lines[j].trim() === "") j += 1;
    if (j >= lines.length) break;
    const marker = listMarker(lines[j]);
    if (!marker || marker.indent !== indent || marker.ordered !== ordered) break;
    i = j + 1;
    const rest: string[] = [];
    while (i < lines.length && lines[i].trim() !== "") {
      const next = listMarker(lines[i]);
      if (next && next.indent <= indent) break;
      if (!next && indentOf(lines[i]) <= indent) break;
      rest.push(lines[i]);
      i += 1;
    }
    const body = [marker.text, ...rest.map((line) => dedent(line, marker.contentIndent))].join("\n");
    items.push({ blocks: parseBlocks(body) });
  }
  return { block: { type: "list", ordered, items }, next: i };
}

function splitRow(line: string): string[] {
  let raw = line.trim();
  if (raw.startsWith("|")) raw = raw.slice(1);
  if (raw.endsWith("|") && !raw.endsWith("\\|")) raw = raw.slice(0, -1);
  const cells: string[] = [];
  let current = "";
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === "\\" && raw[i + 1] === "|") {
      current += "|";
      i += 1;
      continue;
    }
    if (raw[i] === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += raw[i];
  }
  cells.push(current.trim());
  return cells;
}

function separator(line: string): Align[] | undefined {
  if (!line.trim().startsWith("|")) return undefined;
  const cells = splitRow(line);
  if (cells.length === 0 || cells.some((cell) => !/^:?-+:?$/.test(cell))) return undefined;
  return cells.map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}

function isTableStart(lines: string[], index: number): boolean {
  if (!lines[index]?.trim().startsWith("|")) return false;
  const align = index + 1 < lines.length ? separator(lines[index + 1]) : undefined;
  return align !== undefined && align.length === splitRow(lines[index]).length;
}

function fit(cells: string[], width: number): string[] {
  const fitted = cells.slice(0, width);
  while (fitted.length < width) fitted.push("");
  return fitted;
}

function readTable(
  lines: string[],
  start: number,
): { block: Extract<Block, { type: "table" }>; next: number } {
  const header = splitRow(lines[start]);
  const align = separator(lines[start + 1]) ?? header.map(() => "left" as const);
  const rows: Inline[][][] = [];
  let i = start + 2;
  while (i < lines.length && lines[i].trim().startsWith("|")) {
    rows.push(fit(splitRow(lines[i]), header.length).map((cell) => parseInlines(cell)));
    i += 1;
  }
  return {
    block: { type: "table", align, header: header.map((cell) => parseInlines(cell)), rows },
    next: i,
  };
}

const ESCAPES = new Set(["\\", "*", "`", "|"]);

function canOpen(input: string, index: number, length: number): boolean {
  const next = input[index + length];
  return next !== undefined && !/\s/.test(next);
}

function canClose(input: string, index: number): boolean {
  const prev = input[index - 1];
  return prev !== undefined && !/\s/.test(prev);
}

/**
 * Inline marks pair when they would open and close on a word. An unmatched
 * mark, a `#` heading, and a link stay as they were written. A backslash
 * keeps the following mark from counting.
 */
function parseInlines(input: string): Inline[] {
  return readInlines(input, 0, null).nodes;
}

function readInlines(
  input: string,
  start: number,
  closer: "*" | "**" | null,
): { nodes: Inline[]; pos: number; closed: boolean } {
  const nodes: Inline[] = [];
  let buf = "";
  let i = start;

  const flush = (): void => {
    if (!buf) return;
    nodes.push({ type: "text", text: buf });
    buf = "";
  };

  while (i < input.length) {
    const ch = input[i];
    if (ch === "\\" && i + 1 < input.length && ESCAPES.has(input[i + 1])) {
      buf += input[i + 1];
      i += 2;
      continue;
    }
    if (ch === "`") {
      const close = input.indexOf("`", i + 1);
      if (close !== -1) {
        flush();
        nodes.push({ type: "code", text: input.slice(i + 1, close) });
        i = close + 1;
        continue;
      }
    }
    if (input.startsWith("**", i)) {
      if (closer === "**" && canClose(input, i)) {
        flush();
        return { nodes, pos: i + 2, closed: true };
      }
      if (canOpen(input, i, 2)) {
        const inner = readInlines(input, i + 2, "**");
        if (inner.closed) {
          flush();
          nodes.push({ type: "strong", children: inner.nodes });
          i = inner.pos;
          continue;
        }
      }
      buf += "*";
      i += 1;
      continue;
    }
    if (ch === "*") {
      if (closer === "*" && canClose(input, i)) {
        flush();
        return { nodes, pos: i + 1, closed: true };
      }
      if (canOpen(input, i, 1)) {
        const inner = readInlines(input, i + 1, "*");
        if (inner.closed) {
          flush();
          nodes.push({ type: "em", children: inner.nodes });
          i = inner.pos;
          continue;
        }
      }
      buf += "*";
      i += 1;
      continue;
    }
    buf += ch;
    i += 1;
  }

  flush();
  return { nodes, pos: input.length, closed: false };
}
