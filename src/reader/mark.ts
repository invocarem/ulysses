/**
 * The mark: Palatino's capital U, cut through the stems. The same drawing is
 * the tab icon and the mark in the masthead. One drawing covers both themes;
 * the page colors it, and the tab is given the colors of the theme that is
 * actually showing. Keep the two palettes in step with reader.css.
 */

const MARK =
  "M8.5 9.87 8.75 9.66Q16.39 9.9 17.56 9.9Q18.61 9.9 26.41 9.66L26.65 9.87V11.41L26.41 11.63Q24.28 11.69 23.12 11.81Q21.97 11.94 21.44 12.28Q20.92 12.61 20.75 13.86Q20.58 15.11 20.58 17.33L20.52 24.42V34.22Q20.52 39.06 20.72 41.32Q20.92 43.59 21.58 45.14Q22.25 46.7 23.6 47.83Q24.96 48.95 27.48 49.66Q30.01 50.37 33.22 50.37Q36.61 50.37 39.55 49.43Q42.49 48.49 44.04 46.7Q45.58 44.91 46.05 42Q46.53 39.09 46.53 33.91V24.42Q46.53 22.01 46.45 17.81Q46.38 13.6 46.08 12.97Q45.79 12.34 45.01 12.01Q44.22 11.69 40.64 11.63L40.4 11.38V9.93L40.64 9.66Q45.21 9.9 47.95 9.9Q50.29 9.9 55.22 9.66L55.5 9.9V11.38L55.22 11.63Q52.33 11.69 51.45 11.86Q50.57 12.03 50.21 12.37Q49.86 12.71 49.69 13.42Q49.52 14.12 49.46 17.48L49.37 24.42V33.79Q49.37 39.4 48.94 42.63Q48.5 45.87 47.01 47.95Q45.51 50.03 43.46 51.43Q41.42 52.83 38.21 53.59Q35 54.34 31.55 54.34Q27.24 54.34 23.93 53.39Q20.61 52.43 18.7 50.86Q16.79 49.29 15.96 47.55Q15.13 45.81 14.88 43.45Q14.63 41.09 14.63 36.25V24.42L14.57 18.41Q14.54 14.9 14.4 13.88Q14.26 12.86 13.97 12.52Q13.68 12.18 12.85 11.97Q12.01 11.75 8.75 11.63L8.5 11.41Z";

const PALETTE = {
  light: { paper: "#f3efe4", ink: "#221e18" },
  dark: { paper: "#14120f", ink: "#e9e3d6" },
} as const;

const SVG = "http://www.w3.org/2000/svg";

function cut(id: string): SVGClipPathElement {
  const clip = document.createElementNS(SVG, "clipPath");
  clip.id = id;
  for (const box of [
    { y: "0", height: "25.04" },
    { y: "30.03", height: "33.97" },
  ]) {
    const rect = document.createElementNS(SVG, "rect");
    rect.setAttribute("width", "64");
    rect.setAttribute("y", box.y);
    rect.setAttribute("height", box.height);
    clip.append(rect);
  }
  return clip;
}

/** The mark as it sits on the page: ink, with the page showing through the cut. */
export function pageMark(): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "mark");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  const defs = document.createElementNS(SVG, "defs");
  defs.append(cut("mark-cut"));
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute("clip-path", "url(#mark-cut)");
  path.setAttribute("d", MARK);
  svg.append(defs, path);
  return svg;
}

/**
 * A crescent for the theme switch. One shape: the button fills it while dark
 * is on. It is not a second mark.
 */
export function themeIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "theme-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", "M15 3.5a8 8 0 1 0 6.2 12.4A6.4 6.4 0 1 1 15 3.5z");
  svg.append(path);
  return svg;
}

/** The tab icon, colored for the theme the page is showing. */
export function faviconSvg(theme: "light" | "dark"): string {
  const { paper, ink } = PALETTE[theme];
  return `<svg xmlns="${SVG}" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="${paper}"/><defs><clipPath id="cut"><rect width="64" height="25.04"/><rect y="30.03" width="64" height="33.97"/></clipPath></defs><path fill="${ink}" clip-path="url(#cut)" d="${MARK}"/></svg>`;
}

export function faviconHref(theme: "light" | "dark"): string {
  return `data:image/svg+xml,${encodeURIComponent(faviconSvg(theme))}`;
}
