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
    const bare = ulysses.books.flatMap((book) => book.episodes).flatMap((episode) =>
      episode.sittings.map((sitting, index) => ({ episode, sitting, index })),
    ).find((item) => item.sitting.note === undefined);
    if (!bare) throw new Error("every sitting has a note");
    show(`#/ulysses/${bare.episode.number}/${bare.index + 1}`);
    const opening = bare.sitting.text.trim().split(/\s+/).slice(0, 4).join(" ");
    expect(document.querySelector(".prose")?.textContent).toContain(opening);
    expect(document.querySelector(".notes")).toBeNull();
    expect(document.querySelector(".section-label")?.textContent).toBe(bare.sitting.sectionTitle);
  });

  test("Calypso's first sitting shows its note with the passage", () => {
    show("#/ulysses/4/1");
    expect(document.querySelector(".prose")?.textContent).toContain("Mr Leopold Bloom");
    const notes = document.querySelector(".notes");
    expect(notes?.querySelector(".notes-label")?.textContent).toBe("Notes");
    expect(notes?.querySelector("h2")?.textContent).toBe("The kitchen, first sitting");
    expect(notes?.querySelector("table")).not.toBeNull();
    expect(notes?.querySelector("script")).toBeNull();
    expect(notes?.textContent).not.toContain("Mr Leopold Bloom ate with relish");
  });
});
