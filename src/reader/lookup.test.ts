// @vitest-environment happy-dom

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderBlocks } from "./note-view";
import {
  assemble,
  checkLookup,
  matchEntry,
  parsePerson,
  parsePlace,
  viewBoxOf,
  type Entry,
  type Place,
  lookupBoards,
  lookupEntries,
} from "./lookup";
import { ulysses } from "./ulysses";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

document.body.innerHTML = '<div id="app"></div>';
document.head.innerHTML = '<meta name="theme-color" content="#f3efe4" />';
const { start } = await import("./app");
start();

function show(hash: string): void {
  window.location.hash = hash;
  window.dispatchEvent(new Event("hashchange"));
}

function sittingHash(snippet: string): string {
  for (const book of ulysses.books) {
    for (const episode of book.episodes) {
      const index = episode.sittings.findIndex((sitting) => sitting.text.includes(snippet));
      if (index >= 0) return `#/ulysses/${episode.number}/${index + 1}`;
    }
  }
  throw new Error(snippet);
}

/** Select a phrase in the passage and return the element the release happens on. */
function selectPhrase(snippet: string): HTMLElement {
  const prose = document.querySelector(".prose");
  if (!(prose instanceof HTMLElement)) throw new Error("no passage");
  const walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const text = node.textContent ?? "";
    const at = text.indexOf(snippet);
    if (at >= 0 && node.parentElement) {
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + snippet.length);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      return node.parentElement;
    }
    node = walker.nextNode();
  }
  throw new Error(snippet);
}

function release(target: HTMLElement): void {
  target.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
}

function press(target: HTMLElement): void {
  target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
}

function place(id: string, names: string[], drawing = "dublin-city"): Place {
  return { kind: "place", id, names, drawing, x: 0.5, y: 0.5, blocks: [] };
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  window.getSelection()?.removeAllRanges();
});

describe("matching a name", () => {
  test("Strasburg is the terrace, and the French city is not an entry", () => {
    expect(matchEntry("Strasburg", lookupEntries)?.entry.id).toBe("strasburg-terrace");
    expect(matchEntry("Strasburg terrace", lookupEntries)?.heading).toBe("Strasburg terrace");
    expect(matchEntry("burg", lookupEntries)).toBeUndefined();
    expect(matchEntry("Strasbourg", lookupEntries)).toBeUndefined();
    const richie: Entry = { kind: "person", id: "richie", names: ["Richie"], blocks: [] };
    expect(matchEntry("rich", [richie])).toBeUndefined();
    expect(matchEntry("Richie", [richie])?.entry.id).toBe("richie");
  });

  test("Sally, Sara, Aunt Sara, and aunt Sally are one person", () => {
    for (const name of ["Sally", "Sara", "Aunt Sara", "aunt Sally"]) {
      const hit = matchEntry(name, lookupEntries);
      expect(hit?.entry.kind).toBe("person");
      expect(hit?.entry.id).toBe("sara-goulding");
    }
    expect(matchEntry("Sally", lookupEntries)?.heading).toBe("aunt Sally");
    expect(matchEntry("Sara", lookupEntries)?.heading).toBe("Aunt Sara");
  });

  test("Cochrane is the boy in Nestor, and the hoarding is not him", () => {
    const hit = matchEntry("Cochrane", lookupEntries, "nestor");
    expect(hit?.entry.kind).toBe("person");
    expect(hit?.entry.id).toBe("cochrane");
    expect(hit?.heading).toBe("Cochrane");
    expect(matchEntry("Cochrane", lookupEntries, "lotus-eaters")).toBeUndefined();
    expect(matchEntry("Cochrane", lookupEntries)).toBeUndefined();
  });

  test("Armstrong, Comyn and Talbot are the other boys in the classroom", () => {
    for (const [name, id] of [
      ["Armstrong", "armstrong"],
      ["Comyn", "comyn"],
      ["Talbot", "talbot"],
    ] as const) {
      const hit = matchEntry(name, lookupEntries, "nestor");
      expect(hit?.entry.kind).toBe("person");
      expect(hit?.entry.id).toBe(id);
      expect(hit?.heading).toBe(name);
      expect(matchEntry(name, lookupEntries, "telemachus")).toBeUndefined();
    }
  });

  test("O'Connell is the Liberator where the man is meant, and not the street", () => {
    for (const episode of ["nestor", "hades", "circe"]) {
      expect(matchEntry("O'Connell", lookupEntries, episode)?.entry.id).toBe("daniel-oconnell");
    }
    expect(matchEntry("O'Connell", lookupEntries, "hades")?.heading).toBe("Daniel O'Connell");
    expect(matchEntry("Daniel O'Connell", lookupEntries, "nestor")?.entry.id).toBe("daniel-oconnell");
    expect(matchEntry("Liberator", lookupEntries, "hades")?.heading).toBe("Liberator");
    expect(matchEntry("O'Connell", lookupEntries, "aeolus")).toBeUndefined();
    expect(matchEntry("O'Connell", lookupEntries, "lestrygonians")).toBeUndefined();
  });

  test("Deasy is the master, and Mr is not one of his names", () => {
    for (const episode of ["nestor", "proteus", "aeolus", "scylla-and-charybdis", "circe"]) {
      expect(matchEntry("Deasy", lookupEntries, episode)?.entry.id).toBe("garrett-deasy");
    }
    expect(matchEntry("Deasy", lookupEntries, "nestor")?.heading).toBe("Garrett Deasy");
    expect(matchEntry("Garrett Deasy", lookupEntries, "aeolus")?.entry.id).toBe("garrett-deasy");
    expect(matchEntry("Mr", lookupEntries, "nestor")).toBeUndefined();
    expect(matchEntry("Deasy", lookupEntries, "telemachus")).toBeUndefined();
  });

  test("Florence Mac Cabe is one slip, both spellings and the husband", () => {
    expect(matchEntry("Florence Mac Cabe", lookupEntries, "proteus")?.entry.id).toBe("florence-maccabe");
    expect(matchEntry("Florence MacCabe", lookupEntries, "aeolus")?.entry.id).toBe("florence-maccabe");
    expect(matchEntry("Mac Cabe", lookupEntries, "proteus")?.entry.id).toBe("florence-maccabe");
    expect(matchEntry("MacCabe", lookupEntries, "aeolus")?.heading).toBe("Florence MacCabe");
    expect(matchEntry("Patk MacCabe", lookupEntries, "proteus")?.heading).toBe("Patk MacCabe");
    expect(matchEntry("Florence", lookupEntries, "proteus")?.heading).toBe("Florence Mac Cabe");
    expect(matchEntry("Mrs", lookupEntries, "proteus")).toBeUndefined();
    expect(matchEntry("MacCabe", lookupEntries, "nestor")).toBeUndefined();
  });

  test("Mulligan and Haines cross the book, so neither lists an episode", () => {
    for (const episode of ["telemachus", "nestor", "scylla-and-charybdis", "oxen-of-the-sun", "circe"]) {
      expect(matchEntry("Mulligan", lookupEntries, episode)?.entry.id).toBe("buck-mulligan");
      expect(matchEntry("Haines", lookupEntries, episode)?.entry.id).toBe("haines");
    }
    expect(matchEntry("Mulligan", lookupEntries, "telemachus")?.heading).toBe("Malachi Mulligan");
    expect(matchEntry("Buck Mulligan", lookupEntries, "telemachus")?.heading).toBe("Buck Mulligan");
    expect(matchEntry("Malachi Mulligan", lookupEntries, "oxen-of-the-sun")?.entry.id).toBe("buck-mulligan");
    expect(matchEntry("Buck", lookupEntries, "oxen-of-the-sun")?.entry.id).toBe("buck-mulligan");
    expect(matchEntry("Kinch", lookupEntries, "telemachus")).toBeUndefined();
  });

  test("John Rogerson is the quay, and John quay is not", () => {
    const hit = matchEntry("John Rogerson", lookupEntries);
    expect(hit?.entry.id).toBe("sir-john-rogersons-quay");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.heading).toBe("sir John Rogerson's quay");
    expect(matchEntry("Rogerson", lookupEntries)?.entry.id).toBe("sir-john-rogersons-quay");
    expect(matchEntry("Rogerson’s", lookupEntries)?.entry.id).toBe("sir-john-rogersons-quay");
    expect(matchEntry("John quay", lookupEntries)).toBeUndefined();
  });

  test("Lime and Lime street are the street", () => {
    expect(matchEntry("Lime", lookupEntries)?.entry.id).toBe("lime-street");
    expect(matchEntry("Lime street", lookupEntries)?.heading).toBe("Lime street");
  });

  test("a selection longer than every name matches nothing", () => {
    const longest = lookupEntries.reduce(
      (max, entry) => Math.max(max, ...entry.names.map((name) => name.length)),
      0,
    );
    expect(matchEntry("x".repeat(longest + 1), lookupEntries)).toBeUndefined();
  });

  test("a word two entries would claim matches nothing", () => {
    const entries = [place("lime", ["Lime street"]), place("townsend", ["Townsend street"])];
    expect(matchEntry("street", entries)).toBeUndefined();
    expect(matchEntry("Lime", entries)?.entry.id).toBe("lime");
  });
});

describe("the files", () => {
  test("every place and person parses, and the boards hold their pins", () => {
    const places = readdirSync(join(root, "places")).filter((file) => file.endsWith(".md"));
    const people = readdirSync(join(root, "people")).filter((file) => file.endsWith(".md"));
    expect(places.length).toBeGreaterThan(0);
    expect(people.length).toBeGreaterThan(0);
    const read = (dir: string, file: string) => readFileSync(join(root, dir, file), "utf8");
    const index = assemble(
      places.map((file) => ({ id: file.replace(/\.md$/, ""), source: read("places", file) })),
      people.map((file) => ({ id: file.replace(/\.md$/, ""), source: read("people", file) })),
      lookupBoards.map((board) => ({ id: board.id, source: board.svg })),
    );
    expect(() => checkLookup(index.entries, index.drawings)).not.toThrow();
    const terrace = index.entries.find((entry) => entry.id === "strasburg-terrace");
    const lime = index.entries.find((entry) => entry.id === "lime-street");
    const bay = index.drawings.find((board) => board.id === "dublin-bay");
    const city = index.drawings.find((board) => board.id === "dublin-city");
    if (terrace?.kind !== "place" || lime?.kind !== "place" || !bay?.view || !city?.view) {
      throw new Error("the first boards");
    }
    expect(terrace.drawing).toBe("dublin-bay");
    expect(lime.drawing).toBe("dublin-city");
    const terracePin = { x: terrace.x * bay.view.width, y: terrace.y * bay.view.height };
    const limePin = { x: lime.x * city.view.width, y: lime.y * city.view.height };
    expect(terracePin.x).toBeGreaterThanOrEqual(0);
    expect(terracePin.x).toBeLessThanOrEqual(bay.view.width);
    expect(terracePin.y).toBeGreaterThanOrEqual(0);
    expect(terracePin.y).toBeLessThanOrEqual(bay.view.height);
    expect(limePin.x).toBeGreaterThanOrEqual(0);
    expect(limePin.x).toBeLessThanOrEqual(city.view.width);
    expect(limePin.y).toBeGreaterThanOrEqual(0);
    expect(limePin.y).toBeLessThanOrEqual(city.view.height);
  });

  test("a listed name twice, or two strands, or a pin off the board, fails", () => {
    const sally = parsePerson("one", "---\nnames:\n  - Sally\n---\n\nOne.\n");
    const other = parsePerson("two", "---\nnames:\n  - sally\n---\n\nTwo.\n");
    expect(() => checkLookup([sally, other], [])).toThrow(/sally/i);
    const strand = { ...place("a", ["Sandymount"]), episodePlace: "The Strand" };
    const again = { ...place("b", ["the shore"]), episodePlace: "The Strand" };
    expect(() => checkLookup([strand, again], [{ id: "dublin-city", svg: "<svg></svg>", view: { width: 1, height: 1 } }])).toThrow(/The Strand/);
    const off = { ...place("off", ["Away"]), x: 1.4 };
    expect(() => checkLookup([off], [{ id: "dublin-city", svg: "<svg></svg>", view: { width: 10, height: 10 } }])).toThrow(/outside/);
    expect(() => checkLookup([place("lost", ["Away"], "missing")], [])).toThrow(/no view/);
    expect(() => checkLookup([], [{ id: "bare", svg: "<svg></svg>" }])).toThrow(/viewBox/);
  });

  test("a file that does not parse fails, and an empty book does not", () => {
    expect(() => parsePlace("x", "no header\n")).toThrow();
    expect(() => parsePlace("x", "---\nnames:\n  - Here\n---\n\nBody.\n")).toThrow(/drawing/);
    expect(viewBoxOf("<svg></svg>")).toBeUndefined();
    expect(() => checkLookup([], [])).not.toThrow();
  });

  test("a person opens in the episodes listed, and a place lists none", () => {
    const boy = parsePerson("boy", "---\nnames:\n  - Boy\nepisodes:\n  - nestor\n---\n\nA boy.\n");
    expect(boy.episodes).toEqual(["nestor"]);
    expect(matchEntry("Boy", [boy], "nestor")?.entry.id).toBe("boy");
    expect(matchEntry("Boy", [boy], "telemachus")).toBeUndefined();
    expect(matchEntry("Boy", [boy])).toBeUndefined();
    const two = parsePerson(
      "two",
      "---\nnames:\n  - Two\nepisodes:\n  - nestor\n  - lotus-eaters\n---\n\nTwo.\n",
    );
    expect(two.episodes).toEqual(["nestor", "lotus-eaters"]);
    expect(() => checkLookup([two], [])).not.toThrow();
    expect(matchEntry("Two", [two], "nestor")?.entry.id).toBe("two");
    expect(matchEntry("Two", [two], "lotus-eaters")?.entry.id).toBe("two");
    expect(matchEntry("Two", [two], "telemachus")).toBeUndefined();
    const all = parsePerson("all", "---\nnames:\n  - All\n---\n\nEverywhere.\n");
    expect(all.episodes).toBeUndefined();
    expect(matchEntry("All", [all], "telemachus")?.entry.id).toBe("all");
    expect(matchEntry("All", [all])?.entry.id).toBe("all");
    const nowhere = parsePerson("nowhere", "---\nnames:\n  - Nowhere\nepisodes:\n  - no-such-episode\n---\n\nBody.\n");
    expect(() => checkLookup([nowhere], [])).toThrow(/no-such-episode/);
    expect(() =>
      parsePlace(
        "p",
        "---\nnames:\n  - P\nepisodes:\n  - nestor\ndrawing: dublin-city\nx: 0.5\ny: 0.5\n---\n\nBody.\n",
      ),
    ).toThrow(/episodes/);
    expect(() => parsePerson("empty", "---\nnames:\n  - Empty\nepisodes:\n---\n\nBody.\n")).toThrow(/names none/);
    expect(() => parsePerson("scalar", "---\nnames:\n  - Scalar\nepisodes: nestor\n---\n\nBody.\n")).toThrow(/one value/);
    expect(() => parsePerson("typo", "---\nnames:\n  - Typo\nepisode:\n  - nestor\n---\n\nBody.\n")).toThrow(/neither names nor episodes/);
  });

  test("the body is the note reader, and a tag stays text", () => {
    const person = parsePerson("marked", "---\nnames:\n  - Marked\n---\n\nShe is *here*, and <script>alert(1)</script> is not.\n");
    const body = renderBlocks(person.blocks);
    expect(body.querySelector("script")).toBeNull();
    expect(body.querySelector("em")?.textContent).toBe("here");
    expect(body.textContent).toContain("<script>alert(1)</script>");
  });
});

describe("the slip", () => {
  test("a sitting with no match still renders, and no slip is present", () => {
    show("#/ulysses/1/1");
    expect(document.querySelector(".prose")?.textContent?.length).toBeGreaterThan(100);
    expect(document.querySelector(".slip")).toBeNull();
  });

  test("the release opens the match beside the note and leaves it open", () => {
    show(sittingHash("Strasburg terrace"));
    const target = selectPhrase("Strasburg");
    press(target);
    release(target);
    const slip = document.querySelector(".side .slip");
    expect(slip).not.toBeNull();
    expect(document.querySelector(".prose .slip")).toBeNull();
    expect(slip?.querySelector("h2")?.textContent).toBe("Strasburg terrace");
    expect(document.activeElement).toBe(slip?.querySelector("h2"));
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("The Strand");
    expect(slip?.textContent).toContain("does not go");
    const notesTab = document.querySelector<HTMLButtonElement>("#tab-notes");
    const lookupTab = document.querySelector<HTMLButtonElement>("#tab-lookup");
    expect(notesTab?.textContent).toBe("Notes");
    expect(lookupTab?.textContent).toBe("Strasburg terrace");
    expect(lookupTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.querySelector("#panel-notes")?.hasAttribute("hidden")).toBe(true);
    notesTab?.click();
    expect(notesTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.querySelector("#panel-lookup")?.hasAttribute("hidden")).toBe(true);
    expect(document.querySelector(".notes")).not.toBeNull();
    lookupTab?.click();
    expect(document.querySelector("#panel-lookup")?.hasAttribute("hidden")).toBe(false);
    const heading = document.querySelector("h1");
    if (!(heading instanceof HTMLElement)) throw new Error("no heading");
    press(heading);
    release(heading);
    expect(document.querySelector(".slip")).not.toBeNull();
  });

  test("Escape closes the slip and returns focus to the passage", () => {
    show(sittingHash("aunt Sally"));
    release(selectPhrase("Sally"));
    expect(document.querySelector(".slip svg")).toBeNull();
    expect(document.querySelector(".slip")?.textContent).toContain("Stephen's aunt");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(document.querySelector(".slip")).toBeNull();
    expect(document.querySelector(".side-tabs")).toBeNull();
    expect(document.querySelector(".notes")).not.toBeNull();
    expect(document.activeElement).toBe(document.querySelector(".prose"));
  });

  test("John Rogerson opens the quay, and Lime street opens the city board", () => {
    show(sittingHash("Lime street"));
    release(selectPhrase("John Rogerson"));
    const quay = document.querySelector(".slip");
    expect(quay?.querySelector("h2")?.textContent).toBe("sir John Rogerson's quay");
    expect(quay?.querySelector("svg")).not.toBeNull();
    expect(quay?.textContent).toContain("lord mayor");
    expect(quay?.textContent).not.toContain("The Strand");
    release(selectPhrase("Lime street"));
    const street = document.querySelector(".slip");
    expect(document.querySelectorAll(".slip").length).toBe(1);
    expect(street?.querySelector("h2")?.textContent).toBe("Lime street");
    expect(street?.textContent).toContain("Townsend street");
    expect(street?.textContent).toContain("Westland row");
  });

  test("Cochrane opens the boy beside the classroom note", () => {
    show(sittingHash("Cochrane, what city sent for him?"));
    release(selectPhrase("Cochrane"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Cochrane");
    expect(slip?.querySelector("svg")).toBeNull();
    expect(slip?.textContent).toContain("Dalkey");
    expect(slip?.textContent).toContain("Asculum");
    expect(document.querySelector("#tab-lookup")?.textContent).toBe("Cochrane");
  });

  test("Armstrong, Comyn and Talbot open their boys in the classroom", () => {
    show(sittingHash("Cochrane, what city sent for him?"));
    release(selectPhrase("Armstrong"));
    const boy = document.querySelector(".slip");
    expect(boy?.querySelector("h2")?.textContent).toBe("Armstrong");
    expect(boy?.textContent).toContain("figrolls");
    release(selectPhrase("Comyn"));
    expect(document.querySelectorAll(".slip").length).toBe(1);
    expect(document.querySelector(".slip h2")?.textContent).toBe("Comyn");
    release(selectPhrase("Talbot"));
    expect(document.querySelectorAll(".slip").length).toBe(1);
    const reader = document.querySelector(".slip");
    expect(reader?.querySelector("h2")?.textContent).toBe("Talbot");
    expect(reader?.textContent).toContain("Lycidas");
  });

  test("Cochrane opens nothing in Lotus Eaters, where the name is a ginger ale", () => {
    show(sittingHash("Cantrell and Cochrane"));
    release(selectPhrase("Cochrane"));
    expect(document.querySelector(".slip")).toBeNull();
  });

  test("the Liberator opens in Hades, on the form the carriage passes under", () => {
    show(sittingHash("hugecloaked Liberator"));
    release(selectPhrase("Liberator"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Liberator");
    expect(slip?.textContent).toContain("Glasnevin");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Deasy opens in the study, on the settlement", () => {
    show(sittingHash("our little financial settlement"));
    release(selectPhrase("Deasy"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Garrett Deasy");
    expect(slip?.textContent).toContain("savingsbox");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Florence Mac Cabe opens on the strand, in her birth notice", () => {
    show(sittingHash("relict of the late Patk MacCabe"));
    release(selectPhrase("Florence Mac Cabe"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Florence Mac Cabe");
    expect(slip?.textContent).toContain("Bride");
    expect(slip?.textContent).toContain("crubeen");
  });

  test("Mulligan and Haines open in the tower, and Mulligan again in Circe", () => {
    show("#/ulysses/1/1");
    release(selectPhrase("Buck Mulligan"));
    const buck = document.querySelector(".slip");
    expect(buck?.querySelector("h2")?.textContent).toBe("Buck Mulligan");
    expect(buck?.textContent).toContain("Gogarty");
    release(selectPhrase("Haines"));
    const englishman = document.querySelector(".slip");
    expect(englishman?.querySelector("h2")?.textContent).toBe("Haines");
    expect(englishman?.textContent).toContain("black panther");
    expect(document.querySelectorAll(".slip").length).toBe(1);
    show(sittingHash("Dr Malachi Mulligan, sex specialist"));
    release(selectPhrase("Mulligan"));
    expect(document.querySelector(".slip h2")?.textContent).toBe("Malachi Mulligan");
  });
});
