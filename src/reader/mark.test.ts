/**
 * @vitest-environment happy-dom
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { faviconSvg, markDrawing, paperColor, workMark } from "./mark";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function letter(svg: string): string {
  return svg.match(/ d="([^"]+)"/)?.[1] ?? "";
}

describe("the mark", () => {
  test("light and dark are the page's own paper and ink", () => {
    expect(faviconSvg("light")).toContain('fill="#f3efe4"');
    expect(faviconSvg("light")).toContain('fill="#221e18"');
    expect(faviconSvg("dark")).toContain('fill="#14120f"');
    expect(faviconSvg("dark")).toContain('fill="#e9e3d6"');
  });

  test("the tab icon is the reader, the same page in both themes", () => {
    const drawn = markDrawing();
    expect(letter(faviconSvg("light"))).toBe(drawn);
    expect(letter(faviconSvg("dark"))).toBe(drawn);
    expect(faviconSvg("light")).not.toContain(markDrawing("ulysses"));
    expect(faviconSvg("light")).not.toContain("<clipPath");
  });

  test("the static icon is that same reader", () => {
    const file = readFileSync(join(root, "public/icon.svg"), "utf8");
    expect(file).toContain(markDrawing());
    expect(file).not.toContain(markDrawing("ulysses"));
  });

  test("Ulysses keeps its U, cut through the stems", () => {
    const ulysses = workMark("ulysses");
    expect(ulysses?.querySelector("path")?.getAttribute("d")).toBe(markDrawing("ulysses"));
    expect(ulysses?.querySelector("clipPath")).not.toBeNull();
    expect(workMark("portrait")).toBeNull();
  });

  test("the paper of the theme is the page's paper", () => {
    expect(paperColor("light")).toBe("#f3efe4");
    expect(paperColor("dark")).toBe("#14120f");
  });
});
