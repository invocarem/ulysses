import { faviconSvg } from "./mark";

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

  test("both are the same letter, cut through the stems", () => {
    expect(letter(faviconSvg("light"))).toBe(letter(faviconSvg("dark")));
    expect(letter(faviconSvg("light")).length).toBeGreaterThan(100);
    expect(faviconSvg("light")).toContain("<clipPath");
  });
});
