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
  parseWord,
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

  test("Corny Kelleher is the undertaker's man, and crosses the book", () => {
    for (const episode of [
      "lotus-eaters",
      "hades",
      "lestrygonians",
      "wandering-rocks",
      "cyclops",
      "circe",
      "eumaeus",
    ]) {
      expect(matchEntry("Corny Kelleher", lookupEntries, episode)?.entry.id).toBe("corny-kelleher");
    }
    expect(matchEntry("Kelleher", lookupEntries, "hades")?.entry.id).toBe("corny-kelleher");
    expect(matchEntry("Kelleher", lookupEntries, "hades")?.heading).toBe("Cornelius Kelleher");
    expect(matchEntry("Cornelius Kelleher", lookupEntries, "cyclops")?.entry.id).toBe("corny-kelleher");
    expect(matchEntry("Corny", lookupEntries, "lotus-eaters")?.entry.id).toBe("corny-kelleher");
  });

  test("Martin Cunningham is the carriage and the whip, across the book", () => {
    for (const episode of [
      "hades",
      "wandering-rocks",
      "cyclops",
      "circe",
      "eumaeus",
      "lotus-eaters",
      "aeolus",
      "ithaca",
      "penelope",
    ]) {
      expect(matchEntry("Martin Cunningham", lookupEntries, episode)?.entry.id).toBe("martin-cunningham");
    }
    expect(matchEntry("Cunningham", lookupEntries, "circe")?.heading).toBe("Martin Cunningham");
    expect(matchEntry("Martin", lookupEntries, "hades")?.entry.id).toBe("martin-cunningham");
  });

  test("Power is the man and not the whiskey, and Fleming is the charwoman", () => {
    for (const episode of [
      "hades",
      "wandering-rocks",
      "cyclops",
      "circe",
      "lestrygonians",
      "ithaca",
      "eumaeus",
      "penelope",
    ]) {
      expect(matchEntry("Jack Power", lookupEntries, episode)?.entry.id).toBe("jack-power");
    }
    expect(matchEntry("Power", lookupEntries, "hades")?.heading).toBe("Jack Power");
    expect(matchEntry("Power", lookupEntries, "sirens")).toBeUndefined();
    expect(matchEntry("Mr Power", lookupEntries, "hades")).toBeUndefined();
    expect(matchEntry("John", lookupEntries, "eumaeus")?.entry.id).toBe("sir-john-rogersons-quay");
    for (const episode of ["hades", "ithaca", "penelope"]) {
      expect(matchEntry("Fleming", lookupEntries, episode)?.entry.id).toBe("mrs-fleming");
    }
    expect(matchEntry("Fleming", lookupEntries, "lotus-eaters")).toBeUndefined();
    expect(matchEntry("Mrs", lookupEntries, "hades")).toBeUndefined();
  });

  test("Hume street is the place on the green board", () => {
    const hit = matchEntry("Hume street", lookupEntries, "hades");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("hume-street");
    expect(hit?.heading).toBe("Hume street");
    expect(matchEntry("Hume", lookupEntries, "hades")?.entry.id).toBe("hume-street");
    const hume = lookupEntries.find((entry) => entry.id === "hume-street");
    if (hume?.kind !== "place") throw new Error("expected Hume street");
    expect(hume.drawing).toBe("dublin-green");
    const board = lookupBoards.find((item) => item.id === "dublin-green");
    if (!board?.view) throw new Error("expected the green board");
    expect(board.view.width).toBeGreaterThan(0);
    expect(hume.x).toBeGreaterThanOrEqual(0);
    expect(hume.x).toBeLessThanOrEqual(1);
    expect(hume.y).toBeGreaterThanOrEqual(0);
    expect(hume.y).toBeLessThanOrEqual(1);
  });

  test("Mary Anderson is the touring artist of Hades, and no other Anderson", () => {
    expect(matchEntry("Mary Anderson", lookupEntries, "hades")?.entry.id).toBe("mary-anderson");
    expect(matchEntry("Mary Anderson", lookupEntries, "hades")?.heading).toBe("Mary Anderson");
    expect(matchEntry("Anderson", lookupEntries, "hades")?.entry.id).toBe("mary-anderson");
    expect(matchEntry("Mary", lookupEntries, "hades")?.entry.id).toBe("mary-anderson");
    expect(matchEntry("Anderson", lookupEntries, "wandering-rocks")).toBeUndefined();
    expect(matchEntry("Anderson", lookupEntries, "cyclops")).toBeUndefined();
    expect(matchEntry("Mary", lookupEntries, "circe")).toBeUndefined();
  });

  test("Mervyn Brown is the man of the vaults, and the colour opens him in Hades", () => {
    expect(matchEntry("Mervyn Brown", lookupEntries, "hades")?.entry.id).toBe("mervyn-brown");
    expect(matchEntry("Mervyn Brown", lookupEntries, "hades")?.heading).toBe("Mervyn Brown");
    expect(matchEntry("Mervyn", lookupEntries, "hades")?.entry.id).toBe("mervyn-brown");
    expect(matchEntry("Brown", lookupEntries, "hades")?.entry.id).toBe("mervyn-brown");
    expect(matchEntry("Mervyn Brown", lookupEntries, "circe")).toBeUndefined();
    expect(matchEntry("Mervyn", lookupEntries, "circe")).toBeUndefined();
    expect(matchEntry("Brown", lookupEntries, "lotus-eaters")).toBeUndefined();
  });

  test("Coffey is the priest of the funeral and the Circe chaplain, and Father is no name", () => {
    expect(matchEntry("Coffey", lookupEntries, "hades")?.entry.id).toBe("coffey");
    expect(matchEntry("Coffey", lookupEntries, "hades")?.heading).toBe("Coffey");
    expect(matchEntry("Coffey", lookupEntries, "circe")?.entry.id).toBe("coffey");
    expect(matchEntry("Father Coffey", lookupEntries, "hades")).toBeUndefined();
    expect(matchEntry("Father", lookupEntries, "hades")).toBeUndefined();
    expect(matchEntry("Coffey", lookupEntries, "lestrygonians")).toBeUndefined();
    expect(matchEntry("Coffey", lookupEntries, "ithaca")).toBeUndefined();
  });

  test("Cissy Caffrey is the twins' big sister, and no Caffrey claims the bare word", () => {
    for (const episode of ["nausicaa", "circe"]) {
      expect(matchEntry("Cissy Caffrey", lookupEntries, episode)?.entry.id).toBe("cissy-caffrey");
      expect(matchEntry("Cissy", lookupEntries, episode)?.entry.id).toBe("cissy-caffrey");
      expect(matchEntry("Ciss", lookupEntries, episode)?.entry.id).toBe("cissy-caffrey");
    }
    expect(matchEntry("Cissy", lookupEntries, "nausicaa")?.heading).toBe("Cissy Caffrey");
    expect(matchEntry("Cissycums", lookupEntries, "nausicaa")?.entry.id).toBe("cissy-caffrey");
    expect(matchEntry("Caffrey", lookupEntries, "nausicaa")).toBeUndefined();
    expect(matchEntry("Caffrey", lookupEntries, "circe")).toBeUndefined();
    expect(matchEntry("Cissy", lookupEntries, "hades")).toBeUndefined();
  });

  test("Edy Boardman is the baby's sister, and Boardman alone opens neither", () => {
    for (const episode of ["nausicaa", "circe"]) {
      expect(matchEntry("Edy Boardman", lookupEntries, episode)?.entry.id).toBe("edy-boardman");
      expect(matchEntry("Edy", lookupEntries, episode)?.entry.id).toBe("edy-boardman");
    }
    expect(matchEntry("Edy", lookupEntries, "nausicaa")?.heading).toBe("Edy Boardman");
    expect(matchEntry("Boardman", lookupEntries, "nausicaa")).toBeUndefined();
    expect(matchEntry("Boardman", lookupEntries, "circe")).toBeUndefined();
    expect(matchEntry("Edy", lookupEntries, "proteus")).toBeUndefined();
  });

  test("Tommy and Jacky Caffrey are the twins, each on his own word", () => {
    for (const episode of ["nausicaa", "circe"]) {
      expect(matchEntry("Tommy Caffrey", lookupEntries, episode)?.entry.id).toBe("tommy-caffrey");
      expect(matchEntry("Jacky Caffrey", lookupEntries, episode)?.entry.id).toBe("jacky-caffrey");
      expect(matchEntry("Tommy", lookupEntries, episode)?.entry.id).toBe("tommy-caffrey");
      expect(matchEntry("Jacky", lookupEntries, episode)?.entry.id).toBe("jacky-caffrey");
    }
    expect(matchEntry("Tommy", lookupEntries, "nausicaa")?.heading).toBe("Tommy Caffrey");
    expect(matchEntry("Jacky", lookupEntries, "nausicaa")?.heading).toBe("Jacky Caffrey");
    expect(matchEntry("Tommy", lookupEntries, "lestrygonians")).toBeUndefined();
    expect(matchEntry("Jacky", lookupEntries, "cyclops")).toBeUndefined();
  });

  test("the baby in the pushcar opens on baby and on Boardman junior", () => {
    expect(matchEntry("baby Boardman", lookupEntries, "nausicaa")?.entry.id).toBe("baby-boardman");
    expect(matchEntry("baby", lookupEntries, "nausicaa")?.entry.id).toBe("baby-boardman");
    expect(matchEntry("baby", lookupEntries, "circe")?.entry.id).toBe("baby-boardman");
    expect(matchEntry("Boardman junior", lookupEntries, "nausicaa")?.entry.id).toBe("baby-boardman");
    expect(matchEntry("junior", lookupEntries, "nausicaa")?.heading).toBe("Boardman junior");
    expect(matchEntry("baby", lookupEntries, "hades")).toBeUndefined();
    expect(matchEntry("junior", lookupEntries, "ithaca")).toBeUndefined();
  });

  test("Gerty MacDowell is the girl on the rocks, in both spellings and Gertrude", () => {
    for (const episode of ["wandering-rocks", "cyclops", "nausicaa", "circe", "ithaca"]) {
      expect(matchEntry("Gerty", lookupEntries, episode)?.entry.id).toBe("gerty-macdowell");
    }
    expect(matchEntry("MacDowell", lookupEntries, "nausicaa")?.entry.id).toBe("gerty-macdowell");
    expect(matchEntry("Mac Dowell", lookupEntries, "circe")?.entry.id).toBe("gerty-macdowell");
    expect(matchEntry("Gertrude", lookupEntries, "ithaca")?.entry.id).toBe("gerty-macdowell");
    expect(matchEntry("Gerty MacDowell", lookupEntries, "nausicaa")?.heading).toBe("Gerty MacDowell");
    expect(matchEntry("Gerty", lookupEntries, "nausicaa")?.heading).toBe("Gerty Mac Dowell");
    expect(matchEntry("Gerty", lookupEntries, "nestor")).toBeUndefined();
    expect(matchEntry("Gerty", lookupEntries, "hades")).toBeUndefined();
  });

  test("Pyrrhus is the king of the lesson, and the pier of the lesson opens nothing", () => {
    expect(matchEntry("Pyrrhus", lookupEntries, "nestor")?.entry.kind).toBe("word");
    expect(matchEntry("Pyrrhus", lookupEntries, "nestor")?.entry.id).toBe("pyrrhus");
    expect(matchEntry("Pyrrhus", lookupEntries, "nestor")?.heading).toBe("Pyrrhus");
    expect(matchEntry("Pyrrhus", lookupEntries, "telemachus")).toBeUndefined();
    expect(matchEntry("Pyrrhus", lookupEntries, "hades")).toBeUndefined();
    expect(matchEntry("pier", lookupEntries, "nestor")).toBeUndefined();
  });

  test("Chrysostomos is Mulligan's mouth in Telemachus, and a gold of Circe", () => {
    for (const episode of ["telemachus", "circe"]) {
      expect(matchEntry("Chrysostomos", lookupEntries, episode)?.entry.kind).toBe("word");
      expect(matchEntry("Chrysostomos", lookupEntries, episode)?.entry.id).toBe("chrysostomos");
    }
    expect(matchEntry("Chrysostomos", lookupEntries, "nestor")).toBeUndefined();
  });

  test("Smith O'Brien is the statue and the duellist, and no other O'Brien", () => {
    expect(matchEntry("Smith O'Brien", lookupEntries, "hades")?.entry.id).toBe("smith-obrien");
    expect(matchEntry("Smith O'Brien", lookupEntries, "circe")?.entry.id).toBe("smith-obrien");
    expect(matchEntry("O'Brien", lookupEntries, "hades")?.entry.id).toBe("smith-obrien");
    expect(matchEntry("O'Brien", lookupEntries, "ithaca")).toBeUndefined();
    expect(matchEntry("O'Brien", lookupEntries, "eumaeus")).toBeUndefined();
    expect(matchEntry("O'Brien", lookupEntries, "calypso")).toBeUndefined();
  });

  test("Hugh Boylan is the real name, and Blazes crosses the book", () => {
    for (const episode of [
      "calypso",
      "hades",
      "lestrygonians",
      "sirens",
      "wandering-rocks",
      "cyclops",
      "circe",
      "eumaeus",
      "ithaca",
      "penelope",
    ]) {
      expect(matchEntry("Blazes Boylan", lookupEntries, episode)?.entry.id).toBe("hugh-boylan");
    }
    expect(matchEntry("Hugh Boylan", lookupEntries, "penelope")?.entry.id).toBe("hugh-boylan");
    expect(matchEntry("Hugh Boylan", lookupEntries, "penelope")?.heading).toBe("Hugh Boylan");
    expect(matchEntry("Boylan", lookupEntries, "sirens")?.heading).toBe("Blazes Boylan");
    expect(matchEntry("Blazes", lookupEntries, "penelope")?.entry.id).toBe("hugh-boylan");
    expect(matchEntry("Hugh", lookupEntries, "wandering-rocks")?.entry.id).toBe("hugh-boylan");
  });

  test("Werner, Doyle and MacCormack are the tour's hopes, each where it is meant", () => {
    expect(matchEntry("Louis Werner", lookupEntries, "hades")?.entry.id).toBe("louis-werner");
    expect(matchEntry("Lewis Werner", lookupEntries, "wandering-rocks")?.entry.id).toBe("louis-werner");
    expect(matchEntry("Werner", lookupEntries, "wandering-rocks")?.heading).toBe("Louis Werner");
    expect(matchEntry("Werner", lookupEntries, "sirens")).toBeUndefined();

    expect(matchEntry("J. C. Doyle", lookupEntries, "hades")?.entry.id).toBe("j-c-doyle");
    expect(matchEntry("J. C. Doyle", lookupEntries, "calypso")?.entry.id).toBe("j-c-doyle");
    expect(matchEntry("Doyle", lookupEntries, "hades")?.heading).toBe("J. C. Doyle");
    expect(matchEntry("Doyle", lookupEntries, "ithaca")).toBeUndefined();
    expect(matchEntry("Doyle", lookupEntries, "penelope")).toBeUndefined();

    expect(matchEntry("John MacCormack", lookupEntries, "hades")?.entry.id).toBe("john-maccormack");
    expect(matchEntry("MacCormack", lookupEntries, "hades")?.heading).toBe("John MacCormack");
    expect(matchEntry("MacCormack", lookupEntries, "calypso")).toBeUndefined();
  });

  test("John Barleycorn is the drink, and John is now a miss in Hades", () => {
    expect(matchEntry("John Barleycorn", lookupEntries, "hades")?.entry.id).toBe("john-barleycorn");
    expect(matchEntry("Barleycorn", lookupEntries, "hades")?.heading).toBe("John Barleycorn");
    expect(matchEntry("Barleycorn", lookupEntries, "sirens")).toBeUndefined();
    expect(matchEntry("John", lookupEntries, "hades")).toBeUndefined();
    expect(matchEntry("John", lookupEntries, "eumaeus")?.entry.id).toBe("sir-john-rogersons-quay");
  });

  test("Kernan is the tea merchant of the funeral, and no other Kernan", () => {
    for (const episode of [
      "hades",
      "lotus-eaters",
      "lestrygonians",
      "sirens",
      "wandering-rocks",
      "circe",
      "eumaeus",
      "ithaca",
      "penelope",
    ]) {
      expect(matchEntry("Tom Kernan", lookupEntries, episode)?.entry.id).toBe("thomas-kernan");
    }
    expect(matchEntry("Kernan", lookupEntries, "hades")?.heading).toBe("Thomas Kernan");
    expect(matchEntry("Thomas Kernan", lookupEntries, "ithaca")?.entry.id).toBe("thomas-kernan");
    expect(matchEntry("Tom", lookupEntries, "sirens")?.entry.id).toBe("thomas-kernan");
    expect(matchEntry("Thomas", lookupEntries, "cyclops")?.entry.id).toBe("thomas-kernan");
    expect(matchEntry("McKernan", lookupEntries, "nestor")).toBeUndefined();
  });

  test("Clonsilla is the place on the canal board", () => {
    const hit = matchEntry("Clonsilla", lookupEntries, "hades");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("clonsilla");
    expect(hit?.heading).toBe("Clonsilla");
    const place = lookupEntries.find((entry) => entry.id === "clonsilla");
    if (place?.kind !== "place") throw new Error("expected Clonsilla");
    expect(place.drawing).toBe("dublin-canal");
    const board = lookupBoards.find((item) => item.id === "dublin-canal");
    if (!board?.view) throw new Error("expected the canal board");
    expect(place.x).toBeGreaterThanOrEqual(0);
    expect(place.x).toBeLessThanOrEqual(1);
    expect(place.y).toBeGreaterThanOrEqual(0);
    expect(place.y).toBeLessThanOrEqual(1);
  });

  test("Dunphy's corner is the place on the canal board", () => {
    const hit = matchEntry("Dunphy's corner", lookupEntries, "hades");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("dunphys-corner");
    expect(hit?.heading).toBe("Dunphy's corner");
    expect(matchEntry("Dunphy’s", lookupEntries, "hades")?.entry.id).toBe("dunphys-corner");
    expect(matchEntry("Dunphy", lookupEntries, "hades")?.heading).toBe("Dunphy's corner");
    const place = lookupEntries.find((entry) => entry.id === "dunphys-corner");
    if (place?.kind !== "place") throw new Error("expected Dunphy's corner");
    expect(place.drawing).toBe("dublin-canal");
  });

  test("Dorset street is the place on its own board", () => {
    const hit = matchEntry("Dorset street", lookupEntries, "calypso");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("dorset-street");
    expect(hit?.heading).toBe("Dorset street");
    expect(matchEntry("Dorset", lookupEntries, "sirens")?.entry.id).toBe("dorset-street");
    const place = lookupEntries.find((entry) => entry.id === "dorset-street");
    if (place?.kind !== "place") throw new Error("expected Dorset street");
    expect(place.drawing).toBe("dublin-dorset");
    const board = lookupBoards.find((item) => item.id === "dublin-dorset");
    if (!board?.view) throw new Error("expected the Dorset street board");
    expect(place.x).toBeGreaterThanOrEqual(0);
    expect(place.x).toBeLessThanOrEqual(1);
    expect(place.y).toBeGreaterThanOrEqual(0);
    expect(place.y).toBeLessThanOrEqual(1);
  });

  test("Berkeley road is the place on its own board, and Berkeley street is not it", () => {
    const hit = matchEntry("Berkeley road", lookupEntries, "calypso");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("berkeley-road");
    expect(hit?.heading).toBe("Berkeley road");
    expect(matchEntry("Berkeley", lookupEntries, "calypso")?.entry.id).toBe("berkeley-road");
    expect(matchEntry("Berkeley street", lookupEntries, "hades")).toBeUndefined();
    const place = lookupEntries.find((entry) => entry.id === "berkeley-road");
    if (place?.kind !== "place") throw new Error("expected Berkeley road");
    expect(place.drawing).toBe("dublin-berkeley");
    const board = lookupBoards.find((item) => item.id === "dublin-berkeley");
    if (!board?.view) throw new Error("expected the Berkeley road board");
    expect(place.x).toBeGreaterThanOrEqual(0);
    expect(place.x).toBeLessThanOrEqual(1);
    expect(place.y).toBeGreaterThanOrEqual(0);
    expect(place.y).toBeLessThanOrEqual(1);
  });

  test("O'Rourke's is the pub on the Dorset street board", () => {
    const hit = matchEntry("Larry O'Rourke's", lookupEntries, "calypso");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("larry-orourkes");
    expect(hit?.heading).toBe("Larry O'Rourke's");
    expect(matchEntry("O'Rourke's", lookupEntries, "calypso")?.entry.id).toBe("larry-orourkes");
    expect(matchEntry("O’Rourke’s", lookupEntries, "calypso")?.entry.id).toBe("larry-orourkes");
    const place = lookupEntries.find((entry) => entry.id === "larry-orourkes");
    if (place?.kind !== "place") throw new Error("expected O'Rourke's");
    expect(place.drawing).toBe("dublin-dorset");
    const board = lookupBoards.find((item) => item.id === "dublin-dorset");
    if (!board?.view) throw new Error("expected the Dorset street board");
    expect(place.x).toBeGreaterThanOrEqual(0);
    expect(place.x).toBeLessThanOrEqual(1);
    expect(place.y).toBeGreaterThanOrEqual(0);
    expect(place.y).toBeLessThanOrEqual(1);
  });

  test("Brunswick street is the place on the city board", () => {
    const hit = matchEntry("Brunswick street", lookupEntries, "hades");
    expect(hit?.entry.kind).toBe("place");
    expect(hit?.entry.id).toBe("brunswick-street");
    expect(hit?.heading).toBe("Brunswick street");
    expect(matchEntry("Brunswick", lookupEntries, "lotus-eaters")?.entry.id).toBe("brunswick-street");
    const place = lookupEntries.find((entry) => entry.id === "brunswick-street");
    if (place?.kind !== "place") throw new Error("expected Brunswick street");
    expect(place.drawing).toBe("dublin-city");
  });

  test("Dan Dawson is the speech and the dinner, and no other Dawson", () => {
    for (const episode of ["hades", "aeolus", "wandering-rocks", "circe"]) {
      expect(matchEntry("Dan Dawson", lookupEntries, episode)?.entry.id).toBe("dan-dawson");
    }
    expect(matchEntry("Dan Dawson", lookupEntries, "hades")?.heading).toBe("Dan Dawson");
    expect(matchEntry("Dawson", lookupEntries, "aeolus")?.entry.id).toBe("dan-dawson");
    expect(matchEntry("Dawson", lookupEntries, "lestrygonians")).toBeUndefined();
    expect(matchEntry("Dawson", lookupEntries, "scylla-and-charybdis")).toBeUndefined();
  });

  test("Cuffe is the salesmaster, and Cuffe street is not him", () => {
    for (const episode of ["hades", "oxen-of-the-sun", "cyclops", "circe", "ithaca", "penelope"]) {
      expect(matchEntry("Joe Cuffe", lookupEntries, episode)?.entry.id).toBe("joseph-cuffe");
    }
    expect(matchEntry("Cuffe", lookupEntries, "hades")?.entry.id).toBe("joseph-cuffe");
    expect(matchEntry("Cuffe", lookupEntries, "hades")?.heading).toBe("Joseph Cuffe");
    expect(matchEntry("Joseph Cuffe", lookupEntries, "ithaca")?.entry.id).toBe("joseph-cuffe");
    expect(matchEntry("Cuffe", lookupEntries, "nausicaa")).toBeUndefined();
  });

  test("James M'Cann is the ferry, and McCann of the debt list is not", () => {
    expect(matchEntry("James M'Cann", lookupEntries, "hades")?.entry.id).toBe("james-mcann");
    expect(matchEntry("M’Cann", lookupEntries, "hades")?.heading).toBe("James M'Cann");
    expect(matchEntry("M'Cann", lookupEntries, "hades")?.entry.id).toBe("james-mcann");
    expect(matchEntry("M'Cann", lookupEntries, "nestor")).toBeUndefined();
    expect(matchEntry("McCann", lookupEntries, "nestor")).toBeUndefined();
    expect(matchEntry("McCann", lookupEntries, "hades")).toBeUndefined();
  });

  test("Ned Lambert is the warehouse and the funeral, and Lambert Simnel is not", () => {
    for (const episode of [
      "hades",
      "aeolus",
      "wandering-rocks",
      "sirens",
      "cyclops",
      "circe",
      "eumaeus",
      "ithaca",
    ]) {
      expect(matchEntry("Ned Lambert", lookupEntries, episode)?.entry.id).toBe("ned-lambert");
    }
    expect(matchEntry("Lambert", lookupEntries, "hades")?.heading).toBe("Ned Lambert");
    expect(matchEntry("Lambert", lookupEntries, "proteus")).toBeUndefined();
    expect(matchEntry("Edward", lookupEntries, "hades")).toBeUndefined();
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
  test("every place, person and word parses, and the boards hold their pins", () => {
    const places = readdirSync(join(root, "places")).filter((file) => file.endsWith(".md"));
    const people = readdirSync(join(root, "people")).filter((file) => file.endsWith(".md"));
    const words = readdirSync(join(root, "words")).filter((file) => file.endsWith(".md"));
    expect(places.length).toBeGreaterThan(0);
    expect(people.length).toBeGreaterThan(0);
    expect(words.length).toBeGreaterThan(0);
    const read = (dir: string, file: string) => readFileSync(join(root, dir, file), "utf8");
    const index = assemble(
      places.map((file) => ({ id: file.replace(/\.md$/, ""), source: read("places", file) })),
      people.map((file) => ({ id: file.replace(/\.md$/, ""), source: read("people", file) })),
      words.map((file) => ({ id: file.replace(/\.md$/, ""), source: read("words", file) })),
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

  test("a word takes the person's header, and a name is only one entry's", () => {
    const word = parseWord("word", "---\nnames:\n  - Chrysostomos\nepisodes:\n  - telemachus\n---\n\nThe golden mouth.\n");
    expect(word.kind).toBe("word");
    expect(word.names).toEqual(["Chrysostomos"]);
    expect(word.episodes).toEqual(["telemachus"]);
    expect(matchEntry("Chrysostomos", [word], "telemachus")?.entry.id).toBe("word");
    expect(matchEntry("Chrysostomos", [word], "nestor")).toBeUndefined();
    const anywhere = parseWord("anywhere", "---\nnames:\n  - Golden\n---\n\nEverywhere.\n");
    expect(anywhere.episodes).toBeUndefined();
    expect(matchEntry("Golden", [anywhere], "circe")?.entry.id).toBe("anywhere");
    expect(() =>
      parseWord("w", "---\nnames:\n  - Word\ndrawing: dublin-city\n---\n\nBody.\n"),
    ).toThrow(/neither names nor episodes/);
    const nowhere = parseWord("w", "---\nnames:\n  - Word\nepisodes:\n  - no-such-episode\n---\n\nBody.\n");
    expect(() => checkLookup([nowhere], [])).toThrow(/no-such-episode/);
    const man = parsePerson("p", "---\nnames:\n  - Pyrrhus\n---\n\nA man.\n");
    const king = parseWord("w", "---\nnames:\n  - Pyrrhus\n---\n\nThe king.\n");
    expect(() => checkLookup([man, king], [])).toThrow(/Pyrrhus/);
  });

  test("the body is the note reader, and a tag stays text", () => {
    const person = parsePerson("marked", "---\nnames:\n  - Marked\n---\n\nShe is *here*, and <script>alert(1)</script> is not.\n");
    const body = renderBlocks(person.blocks);
    expect(body.querySelector("script")).toBeNull();
    expect(body.querySelector("em")?.textContent).toBe("here");
    expect(body.textContent).toContain("<script>alert(1)</script>");
  });
});

describe("the boards", () => {
  function distanceToSegment(
    x: number,
    y: number,
    line: { x1: number; y1: number; x2: number; y2: number },
  ): number {
    const dx = line.x2 - line.x1;
    const dy = line.y2 - line.y1;
    const length = dx * dx + dy * dy;
    if (length === 0) return Math.hypot(x - line.x1, y - line.y1);
    const t = Math.max(0, Math.min(1, ((x - line.x1) * dx + (y - line.y1) * dy) / length));
    return Math.hypot(x - (line.x1 + t * dx), y - (line.y1 + t * dy));
  }

  test("every pin sits on a line or in a box of its own board", () => {
    for (const entry of lookupEntries) {
      if (entry.kind !== "place") continue;
      const board = lookupBoards.find((item) => item.id === entry.drawing);
      if (!board?.view) throw new Error(`${entry.id} names no board with a view`);
      const doc = new DOMParser().parseFromString(board.svg, "image/svg+xml");
      const x = entry.x * board.view.width;
      const y = entry.y * board.view.height;
      const lines = Array.from(doc.querySelectorAll("line")).map((line) => ({
        x1: Number(line.getAttribute("x1")),
        y1: Number(line.getAttribute("y1")),
        x2: Number(line.getAttribute("x2")),
        y2: Number(line.getAttribute("y2")),
      }));
      const rects = Array.from(doc.querySelectorAll("rect")).map((rect) => ({
        x: Number(rect.getAttribute("x")),
        y: Number(rect.getAttribute("y")),
        width: Number(rect.getAttribute("width")),
        height: Number(rect.getAttribute("height")),
      }));
      const onLine = lines.some((line) => distanceToSegment(x, y, line) <= 1);
      const inBox = rects.some(
        (rect) =>
          x >= rect.x - 1 &&
          x <= rect.x + rect.width + 1 &&
          y >= rect.y - 1 &&
          y <= rect.y + rect.height + 1,
      );
      expect(onLine || inBox, `${entry.id} floats on ${board.id}`).toBe(true);
    }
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

  test("Pyrrhus opens in the classroom, with the note and no map", () => {
    show(sittingHash("Pyrrhus, a pier"));
    release(selectPhrase("Pyrrhus"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Pyrrhus");
    expect(slip?.textContent).toContain("Epirus");
    expect(slip?.textContent).toContain("Pyrrhic");
    expect(slip?.querySelector("svg")).toBeNull();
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

  test("Corny Kelleher opens in Lotus Eaters, on the job he bagged", () => {
    show(sittingHash("Daresay Corny Kelleher"));
    release(selectPhrase("Corny Kelleher"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Corny Kelleher");
    expect(slip?.textContent).toContain("O'Neill");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Martin Cunningham opens in Hades, at the carriage", () => {
    show(sittingHash("poked his silkhatted head"));
    release(selectPhrase("Martin Cunningham"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Martin Cunningham");
    expect(slip?.textContent).toContain("whip");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Mr Power opens in the carriage, and Mrs Fleming at her darning", () => {
    show(sittingHash("poked his silkhatted head"));
    release(selectPhrase("Power"));
    const power = document.querySelector(".slip");
    expect(power?.querySelector("h2")?.textContent).toBe("Jack Power");
    expect(power?.textContent).toContain("G man");

    show(sittingHash("Mrs Fleming had darned these socks better"));
    release(selectPhrase("Fleming"));
    const fleming = document.querySelector(".slip");
    expect(fleming?.querySelector("h2")?.textContent).toBe("Fleming");
    expect(fleming?.textContent).toContain("charwoman");
    expect(fleming?.querySelector("svg")).toBeNull();
  });

  test("Hume street opens in Hades, with the green board and its pin", () => {
    show(sittingHash("Had his office in Hume street"));
    release(selectPhrase("Hume street"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Hume street");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("Tweedy");
    expect(slip?.textContent).toContain("crown solicitor");
  });

  test("Mary Anderson opens in the carriage, on the concert tour", () => {
    show(sittingHash("Mary Anderson is up there now"));
    release(selectPhrase("Mary Anderson"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Mary Anderson");
    expect(slip?.textContent).toContain("concert tour");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Smith O'Brien opens in Hades, at the flowers", () => {
    show(sittingHash("Must be his deathday"));
    release(selectPhrase("Smith O’Brien"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Smith O'Brien");
    expect(slip?.textContent).toContain("Van Diemen's Land");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Boylan opens in Hades, airing his quiff", () => {
    show(sittingHash("There he is airing his quiff"));
    release(selectPhrase("Blazes Boylan"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Blazes Boylan");
    expect(slip?.textContent).toContain("tan shoes");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("MacCormack opens in Hades, and Doyle again in Calypso", () => {
    show(sittingHash("John MacCormack I hope"));
    release(selectPhrase("John MacCormack"));
    const mac = document.querySelector(".slip");
    expect(mac?.querySelector("h2")?.textContent).toBe("John MacCormack");
    expect(mac?.textContent).toContain("Feis Ceoil");

    show(sittingHash("Là ci darem with J. C. Doyle"));
    release(selectPhrase("J. C. Doyle"));
    const doyle = document.querySelector(".slip");
    expect(doyle?.querySelector("h2")?.textContent).toBe("J. C. Doyle");
    expect(doyle?.textContent).toContain("Là ci darem");
  });

  test("John Barleycorn opens in Hades, on the blazing face", () => {
    show(sittingHash("Too much John Barleycorn"));
    release(selectPhrase("John Barleycorn"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("John Barleycorn");
    expect(slip?.textContent).toContain("personification");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Kernan opens in Hades, on the insurance and the tea", () => {
    show(sittingHash("the policy was heavily mortgaged"));
    release(selectPhrase("Kernan"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Thomas Kernan");
    expect(slip?.textContent).toContain("Pulbrook");
    expect(slip?.querySelector("svg")).toBeNull();
  });

  test("Clonsilla opens in Hades, with the canal board and its lock", () => {
    show(sittingHash("dicky meat off the train at Clonsilla"));
    release(selectPhrase("Clonsilla"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Clonsilla");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("Royal canal");
    expect(slip?.textContent).toContain("Leixlip");
  });

  test("Dunphy's opens in Hades, at the corner before the bridge", () => {
    show(sittingHash("as the carriage turned right"));
    release(selectPhrase("Dunphy’s"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Dunphy's corner");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("Crossguns");
    expect(slip?.textContent).toContain("Tiptop position");
  });

  test("Dorset street opens in Calypso, on the walk back", () => {
    show(sittingHash("Turning into Dorset street"));
    release(selectPhrase("Dorset street"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Dorset street");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("Agendath Netaim");
    expect(slip?.textContent).toContain("O'Rourke");
  });

  test("Berkeley road opens in Calypso, on the sunlight", () => {
    show(sittingHash("Quick warm sunlight came running from Berkeley Road"));
    release(selectPhrase("Berkeley Road"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Berkeley road");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("slim sandals");
    expect(slip?.textContent).toContain("the Basin");
  });

  test("O'Rourke's opens in Calypso, on the doorway", () => {
    show(sittingHash("He approached Larry O’Rourke"));
    release(selectPhrase("Larry O’Rourke’s"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Larry O'Rourke's");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("city traffic");
  });

  test("Brunswick street opens in Hades, on the route out of Ringsend", () => {
    show(sittingHash("Ringsend. Brunswick street"));
    release(selectPhrase("Brunswick street"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Brunswick street");
    expect(slip?.querySelector("svg")).not.toBeNull();
    expect(slip?.textContent).toContain("Ringsend");
    expect(slip?.textContent).toContain("Westland row");
  });

  test("Dan Dawson opens in Hades, in the second sitting", () => {
    const hash = sittingHash("Did you read Dan Dawson’s speech?");
    expect(hash).toBe("#/ulysses/6/2");
    show(hash);
    release(selectPhrase("Dan Dawson"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Dan Dawson");
    expect(slip?.querySelector("svg")).toBeNull();
    expect(slip?.textContent).toContain("Glencree dinner");
  });

  test("Cuffe opens in Hades, on the drove of cattle", () => {
    show(sittingHash("Cuffe sold them about twentyseven quid each"));
    release(selectPhrase("Cuffe"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Joseph Cuffe");
    expect(slip?.querySelector("svg")).toBeNull();
    expect(slip?.textContent).toContain("Smithfield");
    expect(slip?.textContent).toContain("springers");
  });

  test("James M'Cann opens in Hades, on the canal bank", () => {
    show(sittingHash("James M’Cann’s hobby"));
    release(selectPhrase("James M’Cann’s"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("James M'Cann");
    expect(slip?.querySelector("svg")).toBeNull();
    expect(slip?.textContent).toContain("Crossguns bridge");
    expect(slip?.textContent).toContain("o'er the ferry");
  });

  test("Ned Lambert opens in Hades, in the funeral party", () => {
    show(sittingHash("Ned Lambert said softly, clasping hands"));
    release(selectPhrase("Ned Lambert"));
    const slip = document.querySelector(".slip");
    expect(slip?.querySelector("h2")?.textContent).toBe("Ned Lambert");
    expect(slip?.querySelector("svg")).toBeNull();
    expect(slip?.textContent).toContain("Mary's abbey");
    expect(slip?.textContent).toContain("whip");
  });
});
