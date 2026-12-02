import { books, episodes } from "./episodes";
import { cutParagraphs, cutSentences, sliceSection } from "./split";
import type { Episode } from "./types";

function episode(number: number): Episode {
  const found = episodes.find((e) => e.number === number);
  if (!found) throw new Error(`No episode ${number}`);
  return found;
}

describe("episodes", () => {
  test("eighteen episodes, in three books", () => {
    expect(episodes).toHaveLength(18);
    expect(books.map((book) => [book.from, book.to])).toEqual([
      [1, 3],
      [4, 15],
      [16, 18],
    ]);
  });

  test("episode numbers run 1 to 18 in reading order", () => {
    expect(episodes.map((e) => e.number)).toEqual(
      Array.from({ length: 18 }, (_, index) => index + 1),
    );
  });

  test("the books cover every episode exactly once", () => {
    const covered = books.flatMap((book) =>
      episodes.filter((e) => e.number >= book.from && e.number <= book.to),
    );
    expect(covered).toHaveLength(18);
    expect(new Set(covered).size).toBe(18);
    for (const book of books) {
      for (const e of episodes.filter((ep) => ep.book === book.id)) {
        expect(e.number).toBeGreaterThanOrEqual(book.from);
        expect(e.number).toBeLessThanOrEqual(book.to);
      }
    }
  });

  test("every episode has sections, and every section an id and a target", () => {
    for (const e of episodes) {
      expect(e.sections.length).toBeGreaterThan(0);
      for (const section of e.sections) {
        expect(section.id.length).toBeGreaterThan(0);
        expect(Number.isInteger(section.words)).toBe(true);
      }
    }
  });

  test("section ids are unique across the book", () => {
    const ids = episodes.flatMap((e) => e.sections.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("a slice is one sitting: the ordinary target stays between 250 and 1500 words", () => {
    for (const e of episodes) {
      for (const section of e.sections) {
        if (section.words === 0) continue;
        expect(section.words).toBeGreaterThanOrEqual(250);
        expect(section.words).toBeLessThanOrEqual(1500);
      }
    }
  });

  test("Circe follows the night's order and closes on Rudy", () => {
    const circe = episode(15);
    expect(circe.hour).toBe("12.00 midnight");
    expect(circe.sections.map((s) => s.title)).toEqual([
      "Mabbot Street",
      "The masque",
      "Bella Cohen's",
      "Private Carr",
      "Rudy",
    ]);
  });

  test("the early episodes follow the reading", () => {
    expect(episode(2).sections.map((s) => s.title)).toEqual(["The classroom", "Deasy's office"]);
    expect(episode(2).technique).toBe("Catechism (personal)");
    expect(episode(3).sections.map((s) => s.title)).toEqual([
      "Ineluctable modality",
      "Paris",
      "The cocklepickers",
      "The ship",
    ]);
    expect(episode(4).sections.map((s) => s.title)).toEqual([
      "The kitchen",
      "The shop",
      "Molly",
      "The outhouse",
    ]);
    expect(episode(5).sections.map((s) => s.title)).toEqual([
      "The letter",
      "The church",
      "The chemist",
      "The bath",
    ]);
    expect(episode(5).technique).toBe("Narcissism");
    expect(episode(6).sections.map((s) => s.title)).toEqual([
      "The carriage",
      "The burial",
      "The graves",
    ]);
    expect(episode(6).technique).toBe("Incubism");
    expect(episode(7).technique).toBe("Enthymemic");
  });

  test("Penelope is eight sentences, one sitting each", () => {
    const penelope = episode(18);
    expect(penelope.hour).toBe("∞");
    expect(penelope.sections).toHaveLength(8);
    expect(penelope.sections.map((s) => s.n)).toEqual([
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
    ]);
    expect(penelope.sections.every((s) => s.words === 0)).toBe(true);
  });

  test("Wandering Rocks counts nineteen vignettes", () => {
    expect(episode(10).sections[0].slices).toBe(19);
  });

  test("Oxen is nine months, and the style count is left open", () => {
    const oxen = episode(14).sections[0];
    expect(oxen.title).toBe("The nine months");
    expect(oxen.slices).toBeUndefined();
  });
});

describe("cutParagraphs", () => {
  const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");

  test("cuts at a paragraph break once the target is reached", () => {
    const text = [words(40), words(40), words(40)].join("\n\n");
    expect(cutParagraphs(text, 80)).toHaveLength(2);
  });

  test("never splits a short paragraph", () => {
    const text = [words(10), words(10)].join("\n\n");
    expect(cutParagraphs(text, 100)).toEqual([text]);
  });

  test("cuts a paragraph too long for one slice at its sentences", () => {
    const sentence = "one two three four five six seven eight nine ten.";
    const text = Array.from({ length: 6 }, () => sentence).join(" ");
    const slices = cutParagraphs(text, 20);
    expect(slices.length).toBeGreaterThan(1);
    expect(slices.join(" ")).toBe(text);
  });

  test("no text, no slices", () => {
    expect(cutParagraphs("", 100)).toEqual([]);
    expect(cutParagraphs("  \n\n  ", 100)).toEqual([]);
  });

  test("a section kept whole is one slice", () => {
    const text = "a b c d e f";
    expect(sliceSection(text, { id: "x", n: "", title: "", words: 0 })).toEqual([text]);
  });

  test("a sentence with no internal stop stays one slice", () => {
    const text = Array.from({ length: 2000 }, () => "yes").join(" ");
    expect(cutParagraphs(text, 900)).toEqual([text]);
  });

  test("keeps a line break inside a sentence", () => {
    const text =
      "one two three four\nfive six seven eight nine ten. Eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen.";
    const slices = cutParagraphs(text, 8);
    expect(slices[0]).toContain("\n");
    expect(slices).toHaveLength(2);
  });
});

describe("cutSentences", () => {
  test("eight unpunctuated sentences cut into eight", () => {
    const text = Array.from({ length: 8 }, (_, i) => `yes sentence ${i + 1}`).join(". ") + ".";
    const sentences = cutSentences(text);
    expect(sentences).toHaveLength(8);
    expect(sentences[0]).toBe("yes sentence 1.");
    expect(sentences[7]).toBe("yes sentence 8.");
  });

  test("keeps a closing quote with its sentence", () => {
    expect(cutSentences('He said "go." Then he went.')).toEqual([
      'He said "go."',
      "Then he went.",
    ]);
  });

  test("does not cut at an ellipsis", () => {
    expect(cutSentences("He went... then he stopped. Done.")).toEqual([
      "He went... then he stopped.",
      "Done.",
    ]);
  });

  test("does not cut inside a number or an abbreviation", () => {
    expect(cutSentences("It cost 3.50 and that was that.")).toEqual([
      "It cost 3.50 and that was that.",
    ]);
    expect(cutSentences("Mr. Bloom walked on. He did.")).toEqual([
      "Mr. Bloom walked on.",
      "He did.",
    ]);
  });

  test("no text, no sentences", () => {
    expect(cutSentences("")).toEqual([]);
  });
});
