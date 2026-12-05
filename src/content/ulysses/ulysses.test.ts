import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { books, episodes } from "./episodes";
import { cutParagraphs, cutSentences, countWords, sliceSection } from "./split";
import type { Episode } from "./types";

const textDir = join(dirname(fileURLToPath(import.meta.url)), "../../../text");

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

  test("every episode has a slug, the slugs are unique, and its sections begin with it", () => {
    const slugs = episodes.map((e) => e.slug);
    expect(slugs).toHaveLength(18);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const e of episodes) {
      for (const section of e.sections) {
        expect(section.id.startsWith(`${e.slug}-`)).toBe(true);
      }
    }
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

  test("Penelope is eight sentences, each cut at a turn", () => {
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
    for (const section of penelope.sections) {
      expect(section.words, section.id).toBe(1000);
      if (section.id === "penelope-III") {
        expect(section.breaks, section.id).toBeUndefined();
        expect(section.midSentence, section.id).toBeUndefined();
        continue;
      }
      expect(section.midSentence, section.id).toBe(true);
      expect(section.breaks?.length, section.id).toBeGreaterThan(0);
    }
  });

  test("Penelope's eight sentences make twenty-eight sittings, each at a named turn", () => {
    const penelope = episode(18);
    const text = readFileSync(join(textDir, "18-penelope.txt"), "utf8");
    const sentences = text
      .trim()
      .split(/\n[ \t]*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
      .slice(0, 8);
    const sittings = sentences.flatMap((sentence, index) =>
      sliceSection(sentence, penelope.sections[index]),
    );

    expect(sittings).toHaveLength(28);
    expect(sittings.every((slice) => countWords(slice) <= 1000)).toBe(true);
    expect(sittings.join(" ")).toBe(sentences.join(" "));

    // Each later sitting opens on its break, so it begins mid-sentence.
    penelope.sections.forEach((section, index) => {
      const own = sliceSection(sentences[index], section);
      (section.breaks ?? []).forEach((opening, k) => {
        expect(own[k + 1].startsWith(opening), opening).toBe(true);
      });
    });
  });

  test("Wandering Rocks is nineteen scenes, one sitting each", () => {
    const scenes = episode(10).sections;
    expect(scenes).toHaveLength(19);
    expect(scenes.every((section) => section.words === 0)).toBe(true);
    expect(scenes.map((section) => section.title)).toEqual([
      "Father Conmee",
      "Corny Kelleher",
      "The sailor",
      "The sisters",
      "Boylan",
      "Artifoni",
      "Miss Dunne",
      "The warehouse",
      "The disk",
      "The bookstall",
      "The auction",
      "Mr Kernan",
      "The chain",
      "The piano",
      "The castleyard",
      "Mulligan and Haines",
      "The square",
      "Master Dignam",
      "The cavalcade",
    ]);
  });

  test("Oxen is nine months, and the later months name their styles", () => {
    const oxen = episode(14);
    expect(oxen.sections.map((section) => section.title)).toEqual([
      "The charms",
      "The alliteration",
      "The middle ages",
      "The fellowship",
      "The cups",
      "The thunder",
      "The students",
      "The voices",
      "The street",
    ]);
    expect(oxen.sections[0].breaks).toBeUndefined();
    expect(oxen.sections[5].breaks?.length).toBeGreaterThan(0);
    expect(oxen.sections[8].breaks?.length).toBeGreaterThan(0);
  });

  test("the day's episodes follow the reading", () => {
    expect(episode(7).sections.map((s) => s.title)).toEqual([
      "The Freeman",
      "The Telegraph",
      "Stephen",
      "The parable",
    ]);
    expect(episode(8).sections.map((s) => s.title)).toEqual([
      "The streets",
      "The Burton",
      "Davy Byrne's",
      "The library",
    ]);
    expect(episode(9).sections.map((s) => s.title)).toEqual([
      "The librarian",
      "The ghost",
      "Mulligan",
      "The father",
    ]);
    expect(episode(11).sections.map((s) => s.title)).toEqual([
      "The overture",
      "The bar",
      "The song",
      "The street",
    ]);
    expect(episode(12).sections.map((s) => s.title)).toEqual([
      "The way",
      "The pub",
      "The citizen",
      "The tin",
    ]);
    expect(episode(13).sections.map((s) => s.title)).toEqual(["The strand", "Bloom"]);
    expect(episode(16).sections.map((s) => s.title)).toEqual([
      "The walk",
      "The shelter",
      "The sailor",
      "The talk",
    ]);
    expect(episode(17).sections.map((s) => s.title)).toEqual([
      "The return",
      "The kitchen",
      "The talk",
      "The garden",
      "The house",
      "The drawers",
      "The bed",
    ]);
    expect(episode(17).sections.every((section) => section.atQuestion)).toBe(true);
  });
});

describe("anchors", () => {
  test("each anchor opens a paragraph, in reading order", () => {
    const files = readdirSync(textDir);
    for (const e of episodes) {
      const name = files.find((file) => file.startsWith(`${String(e.number).padStart(2, "0")}-`));
      expect(name, e.title).toBeTruthy();
      const text = readFileSync(join(textDir, name ?? ""), "utf8");
      let from = 0;
      e.sections.forEach((section, index) => {
        expect(section.anchor, section.id).toBeTruthy();
        const anchor = section.anchor ?? "";
        const at = text.indexOf(anchor, from);
        expect(at, section.id).toBeGreaterThanOrEqual(0);
        expect(at === 0 || text.slice(at - 2, at) === "\n\n", section.id).toBe(true);
        if (index === 0) expect(at, section.id).toBe(0);
        from = at + anchor.length;
        for (const opening of section.breaks ?? []) {
          const breakAt = text.indexOf(opening, from);
          expect(breakAt, `${section.id} ${opening}`).toBeGreaterThanOrEqual(0);
          const paragraph = breakAt > 0 && text.slice(breakAt - 2, breakAt) === "\n\n";
          const word = breakAt > 0 && /\s/.test(text[breakAt - 1]);
          expect(paragraph || (section.midSentence === true && word), section.id).toBe(true);
          from = breakAt + opening.length;
        }
      });
    }
  });
});

describe("cutParagraphs", () => {
  const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");

  test("divides a section over the target at a paragraph break", () => {
    const text = [words(40), words(40), words(40)].join("\n\n");
    expect(cutParagraphs(text, 80)).toHaveLength(2);
  });

  test("a section that fits the target stays one sitting", () => {
    const text = [words(300), words(300), words(300)].join("\n\n");
    expect(cutParagraphs(text, 900)).toEqual([text]);
  });

  test("a longer section divides equally at paragraph breaks, not at exact halves", () => {
    // 1,187 words in four paragraphs: 600 + 587, not 594 + 593.
    const text = [words(300), words(300), words(300), words(287)].join("\n\n");
    const slices = cutParagraphs(text, 900);
    expect(slices.map((slice) => countWords(slice))).toEqual([600, 587]);
  });

  test("the count is the fewest whose average is under the target", () => {
    const text = [words(400), words(400), words(400), words(400), words(400)].join("\n\n");
    const slices = cutParagraphs(text, 900);
    expect(slices).toHaveLength(3);
    expect(slices.every((slice) => countWords(slice) <= 900)).toBe(true);
  });

  test("a tail too small to read is folded back into the section", () => {
    const text = [words(1000), words(20)].join("\n\n");
    expect(cutParagraphs(text, 900)).toEqual([text]);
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

  test("named breaks replace the even cut", () => {
    const text = ["Question here.", "—Mn.", "The rest of the walk."].join("\n\n");
    expect(
      sliceSection(text, { id: "x", n: "1", title: "The kitchen", words: 1, breaks: ["—Mn."] }),
    ).toEqual(["Question here.", "—Mn.\n\nThe rest of the walk."]);
  });

  test("a catechism starts each sitting on a question", () => {
    const text = ["What first?", "An answer here.", "What second?", "Another answer."].join("\n\n");
    const slices = sliceSection(text, { id: "x", n: "", title: "", words: 6, atQuestion: true });
    expect(slices).toEqual(["What first?\n\nAn answer here.", "What second?\n\nAnother answer."]);
  });

  test("a section kept whole is one slice", () => {
    const text = "a b c d e f";
    expect(sliceSection(text, { id: "x", n: "", title: "", words: 0 })).toEqual([text]);
  });

  test("a sentence with no internal stop stays one slice", () => {
    const text = Array.from({ length: 2000 }, () => "yes").join(" ");
    expect(cutParagraphs(text, 900)).toEqual([text]);
  });

  test("a mid-sentence break cuts inside a paragraph", () => {
    const text = "one two three four five six seven eight";
    expect(
      sliceSection(text, {
        id: "x",
        n: "",
        title: "",
        words: 1000,
        midSentence: true,
        breaks: ["five six"],
      }),
    ).toEqual(["one two three four", "five six seven eight"]);
  });

  test("a break inside a paragraph needs midSentence", () => {
    const text = "one two three four five six seven eight";
    expect(() =>
      sliceSection(text, { id: "x", n: "", title: "", words: 1000, breaks: ["five six"] }),
    ).toThrow();
  });

  test("a mid-sentence break must start a word", () => {
    const text = "one two three four five six seven eight";
    expect(() =>
      sliceSection(text, {
        id: "x",
        n: "",
        title: "",
        words: 1000,
        midSentence: true,
        breaks: ["ive six"],
      }),
    ).toThrow();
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
