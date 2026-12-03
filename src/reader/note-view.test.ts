/**
 * @vitest-environment happy-dom
 */
import { parseNote } from "./note";
import { renderNotes } from "./note-view";
import { ulysses } from "./ulysses";

document.body.innerHTML = '<div id="app"></div>';
window.location.hash = "#/ulysses/1/1";

const { start } = await import("./app");

describe("rendering a note", () => {
  test("marks become elements, and tags stay text", () => {
    const note = parseNote(`---
title: Sample
---

See <script>alert(1)</script> and <em>no</em>.

*em* and **str** and \`code\`.

- one
- two

| A | B |
| --- | ---: |
| left | right |
`);
    const region = renderNotes(note);
    expect(region.className).toBe("notes");
    expect(region.querySelector(".notes-label")?.textContent).toBe("Notes");
    expect(region.querySelector("h2")?.textContent).toBe("Sample");
    expect(region.querySelector("script")).toBeNull();
    expect(region.querySelector("img")).toBeNull();
    expect(region.textContent).toContain("<script>alert(1)</script>");
    expect(region.textContent).toContain("<em>no</em>");
    const paragraph = region.querySelector("p:not(.notes-label)");
    const scriptText = (paragraph ? Array.from(paragraph.childNodes) : []).find((node) =>
      node.textContent?.includes("<script>"),
    );
    expect(scriptText?.nodeType).toBe(Node.TEXT_NODE);
    expect(region.querySelector("em")?.textContent).toBe("em");
    expect(region.querySelector("strong")?.textContent).toBe("str");
    expect(region.querySelector("code")?.textContent).toBe("code");
    expect(region.querySelectorAll("li")).toHaveLength(2);
    expect(region.querySelector("td.align-right")?.textContent).toBe("right");
    expect(region.querySelector("th")?.textContent).toBe("A");
  });

  test("a span is a line, and a beat numbers the paragraph that opens with it", () => {
    const note = parseNote(`---
title: Sample
span: From "one" to "two"
beats: ["one", "two"]
---

One is first.

Two is second.

Hand on.
`);
    const region = renderNotes(note);
    expect(region.querySelector(".note-span")?.textContent).toBe('From "one" to "two"');
    const paragraphs = region.querySelectorAll("p:not(.notes-label):not(.note-span)");
    expect(paragraphs).toHaveLength(3);
    expect(paragraphs[0]?.querySelector(".beat-number")?.textContent).toBe("1");
    expect(paragraphs[1]?.querySelector(".beat-number")?.textContent).toBe("2");
    expect(paragraphs[2]?.querySelector(".beat-number")).toBeNull();
  });
});

function show(hash: string): void {
  window.location.hash = hash;
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

describe("a sitting page", () => {
  beforeAll(() => {
    start();
  });

  test("a sitting with no note still reads, and the notes region is absent", () => {
    const episode = ulysses.books[0].episodes[0];
    const sitting = episode.sittings[0];
    const note = sitting.note;
    sitting.note = undefined;
    try {
      show(`#/ulysses/${episode.number}/1`);
      const opening = sitting.text.trim().split(/\s+/).slice(0, 4).join(" ");
      expect(document.querySelector(".prose")?.textContent).toContain(opening);
      expect(document.querySelector(".notes")).toBeNull();
      expect(document.querySelector(".section-label")?.textContent).toBe(sitting.sectionTitle);
    } finally {
      sitting.note = note;
    }
  });

  test("Calypso's first sitting shows its note with the passage", () => {
    show("#/ulysses/4/1");
    expect(document.querySelector(".prose")?.textContent).toContain("Mr Leopold Bloom");
    const notes = document.querySelector(".notes");
    expect(notes?.querySelector(".notes-label")?.textContent).toBe("Notes");
    expect(notes?.querySelector("h2")?.textContent).toBe("The kitchen, first sitting");
    expect(notes?.querySelector("table")).not.toBeNull();
    expect(notes?.querySelector("script")).toBeNull();
    const marks = document.querySelectorAll(".prose .beat");
    expect(marks[0]?.textContent).toContain("Mr Leopold Bloom ate with relish");
    expect(notes?.querySelector("p .beat-number")?.textContent).toBe("1");
  });

  test("Penelope's first sitting marks its beats, and the note is numbered to match", () => {
    show("#/ulysses/18/1");
    const marks = document.querySelectorAll(".prose .beat");
    expect(marks).toHaveLength(5);
    expect(marks[0]?.querySelector(".beat-number")?.textContent).toBe("1");
    expect(marks[0]?.textContent).toContain("Yes because he never did a thing like that before");
    expect(marks[1]?.textContent).toContain("since the City Arms hotel");
    expect(marks[4]?.textContent).toContain("the day before yesterday he was scribbling something");

    const notes = document.querySelector(".notes");
    expect(notes?.querySelector(".note-span")?.textContent).toContain("if you please.");
    const paragraphs = notes?.querySelectorAll("p:not(.notes-label):not(.note-span)") ?? [];
    expect(paragraphs).toHaveLength(6);
    expect(paragraphs[0]?.querySelector(".beat-number")?.textContent).toBe("1");
    expect(paragraphs[1]?.querySelector(".beat-number")?.textContent).toBe("2");
    expect(paragraphs[4]?.querySelector(".beat-number")?.textContent).toBe("5");
    expect(paragraphs[5]?.querySelector(".beat-number")).toBeNull();
  });

  test("every Penelope beat is marked in its passage and numbered in its note", () => {
    const penelope = ulysses.books.flatMap((book) => book.episodes).find((episode) => episode.number === 18);
    if (!penelope) throw new Error("No Penelope");
    penelope.sittings.forEach((sitting, index) => {
      show(`#/ulysses/18/${index + 1}`);
      const beats = sitting.note?.beats ?? [];
      expect(beats.length, sitting.id).toBeGreaterThan(0);
      expect(document.querySelectorAll(".prose .beat"), sitting.id).toHaveLength(beats.length);
      expect(document.querySelectorAll(".notes p > .beat-number"), sitting.id).toHaveLength(beats.length);
    });
  });
});
