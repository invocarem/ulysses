import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderCutDoc } from "../content/ulysses/cut-doc";
import { ulysses } from "./ulysses";

const docPath = join(dirname(fileURLToPath(import.meta.url)), "../../docs/cut.md");

/** Sittings per section, as the shelf's ingest counted them. */
function counts(): Map<string, number> {
  const counted = new Map<string, number>();
  for (const book of ulysses.books) {
    for (const episode of book.episodes) {
      for (const sitting of episode.sittings) {
        counted.set(sitting.sectionId, (counted.get(sitting.sectionId) ?? 0) + 1);
      }
    }
  }
  return counted;
}

test("docs/cut.md is the cut", () => {
  const expected = renderCutDoc(counts());
  if (import.meta.env.MODE === "doc") {
    mkdirSync(dirname(docPath), { recursive: true });
    writeFileSync(docPath, expected, "utf8");
    return;
  }
  expect(readFileSync(docPath, "utf8")).toBe(expected);
});
