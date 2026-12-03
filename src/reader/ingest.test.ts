import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { episodes } from "../content/ulysses/episodes";
import { countWords } from "../content/ulysses/split";
import { openEpisode } from "./ingest";
import { ulysses, works } from "./ulysses";
import { episodeCount, findEpisode, sittingCount } from "./work";

const textDir = join(dirname(fileURLToPath(import.meta.url)), "../../text");

function source(number: number): string {
  const name = readdirSync(textDir).find((file) => file.startsWith(`${String(number).padStart(2, "0")}-`));
  if (!name) throw new Error(`No file for episode ${number}`);
  return readFileSync(join(textDir, name), "utf8");
}

describe("openEpisode", () => {
  test("the sittings and the dateline cover every word", () => {
    for (const episode of episodes) {
      const opened = openEpisode(episode, source(episode.number));
      const sittingWords = opened.sittings.reduce((sum, sitting) => sum + countWords(sitting.text), 0);
      const colophonWords = opened.colophon ? countWords(opened.colophon) : 0;
      expect(sittingWords + colophonWords, episode.title).toBe(countWords(source(episode.number)));
      expect(opened.sittings.length, episode.title).toBeGreaterThan(0);
      expect(opened.sittings[0].text.startsWith(episode.sections[0].anchor ?? ""), episode.title).toBe(true);
    }
  });

  test("Penelope is twenty-eight sittings, cut at turns, and ends Yes", () => {
    const penelope = episodes.find((episode) => episode.number === 18);
    if (!penelope) throw new Error("No episode 18");
    const opened = openEpisode(penelope, source(18));
    expect(opened.sittings).toHaveLength(28);
    expect(opened.sittings.map((sitting) => countWords(sitting.text))).toEqual([
      935, 901, 917, 986, 882, 816, 862, 924, 920, 929, 854, 849, 469, 700, 778, 857, 875, 873, 877,
      981, 832, 810, 788, 779, 933, 943, 920, 882,
    ]);
    // The first sitting opens the sentence; the second opens at a turn.
    expect(opened.sittings[1].text.startsWith("O no thank you")).toBe(true);
    expect(opened.sittings[27].text.endsWith("Yes.")).toBe(true);
    expect(opened.colophon).toBe("Trieste-Zurich-Paris,\n1914-1921.");
    expect(opened.sittings.some((sitting) => sitting.text.includes("Trieste-Zurich-Paris"))).toBe(false);
  });

  test("Calypso is four sections and nine sittings", () => {
    const calypso = episodes.find((episode) => episode.number === 4);
    if (!calypso) throw new Error("No episode 4");
    const opened = openEpisode(calypso, source(4));
    expect(opened.sittings.map((sitting) => sitting.sectionId)).toEqual([
      "calypso-1",
      "calypso-1",
      "calypso-2",
      "calypso-2",
      "calypso-3",
      "calypso-3",
      "calypso-3",
      "calypso-3",
      "calypso-4",
    ]);
    // Kitchen through "Mn."; the street; the shop through "What matter?"; the cloud;
    // the letters and the tray; the book through the burnt kidney; Milly's letter
    // through "M."; what the letter does to him; the garden.
    expect(opened.sittings.map((sitting) => countWords(sitting.text))).toEqual([
      602, 585, 907, 583, 574, 844, 295, 600, 893,
    ]);
    expect(opened.sittings[0].text.endsWith("—Mn.")).toBe(true);
    expect(opened.sittings[2].text.endsWith("What matter?")).toBe(true);
    expect(opened.sittings[5].text.endsWith("trickle over it.")).toBe(true);
    expect(opened.sittings[6].text.endsWith("M.")).toBe(true);
  });

  test("each sitting follows the one before it, with nothing skipped or repeated", () => {
    for (const episode of episodes) {
      const opened = openEpisode(episode, source(episode.number));
      const text = source(episode.number).replace(/\r\n/g, "\n").trim();
      let at = 0;
      for (const sitting of opened.sittings) {
        const where = `${episode.title} ${sitting.id}`;
        const found = text.indexOf(sitting.text, at);
        expect(found, where).toBeGreaterThanOrEqual(0);
        // Only the whitespace between sittings may be passed over.
        expect(text.slice(at, found).trim(), where).toBe("");
        at = found + sitting.text.length;
      }
      expect(text.slice(at).trim(), episode.title).toBe(opened.colophon ?? "");
    }
  });
});

describe("the shelf", () => {
  test("Ulysses is the work, eighteen episodes, and Telemachus opens on the stairhead", () => {
    expect(works).toHaveLength(1);
    expect(works[0]).toBe(ulysses);
    expect(ulysses.id).toBe("ulysses");
    expect(episodeCount(ulysses)).toBe(18);
    expect(sittingCount(ulysses)).toBeGreaterThan(18);
    const telemachus = findEpisode(ulysses, 1);
    expect(telemachus?.sittings[0].text.startsWith("Stately, plump Buck Mulligan")).toBe(true);
  });
});
