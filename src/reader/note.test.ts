import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { episodes } from "../content/ulysses/episodes";
import { openEpisode } from "./ingest";
import { noteFileName, parseNote, parseNoteName, type Block, type Inline } from "./note";
import { findEpisode } from "./work";
import { ulysses } from "./ulysses";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const notesDir = join(root, "notes");
const textDir = join(root, "text");

function source(number: number): string {
  const name = readdirSync(textDir).find((file) => file.startsWith(`${String(number).padStart(2, "0")}-`));
  if (!name) throw new Error(`No file for episode ${number}`);
  return readFileSync(join(textDir, name), "utf8");
}

/** Marks written out, so a test can see emphasis without building a page. */
function show(nodes: Inline[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text") return node.text;
      if (node.type === "code") return `\`${node.text}\``;
      const tag = node.type === "em" ? "em" : "strong";
      return `<${tag}>${show(node.children)}</${tag}>`;
    })
    .join("");
}

/** The words of a paragraph, marks stripped. */
function plain(nodes: Inline[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text" || node.type === "code") return node.text;
      return plain(node.children);
    })
    .join("");
}

function paragraph(block: Block | undefined): string {
  if (block?.type !== "paragraph") throw new Error("expected a paragraph");
  return show(block.children);
}

describe("note names", () => {
  test("the file name is the episode, the section, and the sitting", () => {
    expect(noteFileName(4, "calypso-1:1")).toBe("04-calypso-1.1.md");
    expect(noteFileName(4, "calypso-3:4")).toBe("04-calypso-3.4.md");
    expect(noteFileName(9, "scylla-and-charybdis-4:3")).toBe("09-scylla-and-charybdis-4.3.md");
    expect(noteFileName(10, "wandering-rocks-19:1")).toBe("10-wandering-rocks-19.1.md");
    expect(noteFileName(18, "penelope-VIII:1")).toBe("18-penelope-VIII.1.md");
    expect(parseNoteName("04-calypso-1.1.md")).toEqual({ episode: 4, sittingId: "calypso-1:1" });
    expect(parseNoteName("not-a-note.md")).toBeUndefined();
    expect(parseNoteName("04-calypso-1.md")).toBeUndefined();
  });

  test("every note names a sitting that exists, and the shelf carries it", () => {
    const files = readdirSync(notesDir).filter((file) => file.endsWith(".md"));
    expect(files.length).toBeGreaterThan(0);
    const opened = new Map(episodes.map((episode) => [episode.number, openEpisode(episode, source(episode.number))]));

    for (const file of files) {
      const named = parseNoteName(file);
      expect(named, file).toBeDefined();
      if (!named) continue;
      expect(noteFileName(named.episode, named.sittingId), file).toBe(file);
      const sitting = opened.get(named.episode)?.sittings.find((item) => item.id === named.sittingId);
      expect(sitting, file).toBeDefined();
      const note = parseNote(readFileSync(join(notesDir, file), "utf8"));
      expect(note.blocks.length, file).toBeGreaterThan(0);
      const onTheShelf = findEpisode(ulysses, named.episode)?.sittings.find((item) => item.id === named.sittingId);
      expect(onTheShelf?.note, file).toEqual(note);
    }
  });

  test("a sitting with no note is still a sitting", () => {
    const sitting = ulysses.books.flatMap((book) => book.episodes).flatMap((episode) => episode.sittings)[0];
    const note = sitting.note;
    sitting.note = undefined;
    try {
      expect(sitting.text.length).toBeGreaterThan(0);
      expect(sitting.note).toBeUndefined();
    } finally {
      sitting.note = note;
    }
  });
});

describe("note beats", () => {
  test("a span and beats are read from the header", () => {
    const note = parseNote(`---
title: Sample
span: From "one" to "two"
beats: ["one", "two"]
---

One is first.

Two is second.
`);
    expect(note.title).toBe("Sample");
    expect(note.span).toBe('From "one" to "two"');
    expect(note.beats).toEqual(["one", "two"]);
  });

  test("a malformed beats line is no beats", () => {
    const note = parseNote(`---
title: Sample
beats: one, two
---

Body.
`);
    expect(note.beats).toBeUndefined();
  });

  test("every beat is in its sitting, in order, and opens a note paragraph", () => {
    const files = readdirSync(notesDir).filter((file) => file.endsWith(".md"));
    const opened = new Map(
      episodes.map((episode) => [episode.number, openEpisode(episode, source(episode.number))]),
    );
    for (const file of files) {
      const named = parseNoteName(file);
      if (!named) continue;
      const note = parseNote(readFileSync(join(notesDir, file), "utf8"));
      if (!note.beats?.length) continue;
      const sitting = opened.get(named.episode)?.sittings.find((item) => item.id === named.sittingId);
      expect(sitting, file).toBeDefined();
      if (!sitting) continue;
      let from = 0;
      for (const beat of note.beats) {
        expect(beat, `${file}: ${beat}`).not.toContain("\n");
        const at = sitting.text.indexOf(beat, from);
        expect(at, `${file}: ${beat}`).toBeGreaterThanOrEqual(0);
        from = at + beat.length;
      }
      const paragraphs = note.blocks.filter((block) => block.type === "paragraph");
      for (const beat of note.beats) {
        const opens = paragraphs.some(
          (block) =>
            block.type === "paragraph" &&
            plain(block.children).trim().toLowerCase().startsWith(beat.toLowerCase()),
        );
        expect(opens, `${file}: ${beat}`).toBe(true);
      }
    }
  });
});

describe("note markdown", () => {
  test("a title, paragraphs, and emphasis inside strong", () => {
    const note = parseNote(`---
title: The kitchen, first sitting
---

**The answer to *Mn* is the first sentence.**

# Not a heading

A [link](http://example.test) stays text.
`);
    expect(note.title).toBe("The kitchen, first sitting");
    expect(note.blocks).toHaveLength(3);
    expect(paragraph(note.blocks[0])).toBe("<strong>The answer to <em>Mn</em> is the first sentence.</strong>");
    expect(paragraph(note.blocks[1])).toBe("# Not a heading");
    expect(paragraph(note.blocks[2])).toBe("A [link](http://example.test) stays text.");
  });

  test("a missing title leaves the note untitled", () => {
    expect(parseNote("Just the passage.\n").title).toBeUndefined();
    expect(parseNote("---\n---\n\nBody.\n").title).toBeUndefined();
  });

  test("lists nest by indentation, and a wrapped item stays one item", () => {
    const note = parseNote(`- the hat: *Plasto's*, still safe
  inside the headband;
- the key

1. first
   1. nested
2. second
`);
    const bullets = note.blocks[0];
    const numbers = note.blocks[1];
    if (bullets?.type !== "list" || numbers?.type !== "list") throw new Error("expected lists");
    expect(bullets.ordered).toBe(false);
    expect(bullets.items).toHaveLength(2);
    expect(paragraph(bullets.items[0].blocks[0])).toBe("the hat: <em>Plasto's</em>, still safe inside the headband;");
    expect(numbers.ordered).toBe(true);
    expect(numbers.items).toHaveLength(2);
    const nested = numbers.items[0].blocks[1];
    if (nested?.type !== "list") throw new Error("expected a nested list");
    expect(nested.ordered).toBe(true);
    expect(paragraph(nested.items[0].blocks[0])).toBe("nested");
  });

  test("a table keeps alignment, emphasis, and a pipe written inside a cell", () => {
    const note = parseNote(`| Sound | Who | Pipe |
| --- | :---: | ---: |
| *Mkgnao* | the cat | a \\| b |
`);
    const table = note.blocks[0];
    if (table?.type !== "table") throw new Error("expected a table");
    expect(table.align).toEqual(["left", "center", "right"]);
    expect(table.header.map(show)).toEqual(["Sound", "Who", "Pipe"]);
    expect(table.rows).toHaveLength(1);
    expect(table.rows[0].map(show)).toEqual(["<em>Mkgnao</em>", "the cat", "a | b"]);
  });

  test("inline marks, and text that is not a mark", () => {
    const note = parseNote("Use \\*literally\\* and `*code*` and <em>not emphasis</em>.");
    expect(paragraph(note.blocks[0])).toBe("Use *literally* and `*code*` and <em>not emphasis</em>.");
    const code = note.blocks[0];
    if (code?.type !== "paragraph") throw new Error("expected a paragraph");
    expect(code.children.some((node) => node.type === "em")).toBe(false);
    expect(code.children.some((node) => node.type === "code" && node.text === "*code*")).toBe(true);
  });

  test("Calypso's first two notes are a table and a list", () => {
    const kitchen = parseNote(readFileSync(join(notesDir, "04-calypso-1.1.md"), "utf8"));
    const street = parseNote(readFileSync(join(notesDir, "04-calypso-1.2.md"), "utf8"));
    expect(kitchen.title).toBe("The kitchen, first sitting");
    const table = kitchen.blocks.find((block) => block.type === "table");
    if (table?.type !== "table") throw new Error("expected Calypso's table");
    expect(table.rows).toHaveLength(5);
    expect(show(table.rows[0][0])).toBe("<em>Mkgnao</em>");
    expect(show(table.rows[4][0])).toBe("<em>Mn</em>");
    const list = street.blocks.find((block) => block.type === "list");
    if (list?.type !== "list") throw new Error("expected Calypso's list");
    expect(list.items).toHaveLength(3);
    expect(paragraph(list.items[0].blocks[0])).toContain("inside the headband");
  });
});
