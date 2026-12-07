/**
 * A selected name opens in the side column, beside the note. When the sitting
 * has a note, the column gains two tabs: Notes, and the name. A place draws
 * its board and then the prose. A person or a word draws the prose.
 */

import {
  episodeMark,
  lookupBoards,
  lookupEntries,
  matchEntry,
  type Hit,
  type Place,
} from "./lookup";
import { renderBlocks } from "./note-view";

const SVG = "http://www.w3.org/2000/svg";

function pin(x: number, y: number, radius: number, filled: boolean): SVGCircleElement {
  const mark = document.createElementNS(SVG, "circle");
  mark.setAttribute("cx", String(x));
  mark.setAttribute("cy", String(y));
  mark.setAttribute("r", String(radius));
  if (filled) {
    mark.setAttribute("fill", "currentColor");
  } else {
    mark.setAttribute("fill", "none");
    mark.setAttribute("stroke", "currentColor");
    mark.setAttribute("stroke-width", "1.25");
  }
  return mark;
}

function boardSvg(source: string): SVGElement | undefined {
  const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
  const root = parsed.documentElement;
  if (root.tagName.toLowerCase() !== "svg") return undefined;
  const node = document.importNode(root, true);
  return node instanceof SVGElement ? node : undefined;
}

/** The board, with the selected place marked and the episode's place quieter. */
function renderMap(place: Place, episodePlace: string): HTMLElement | undefined {
  const board = lookupBoards.find((item) => item.id === place.drawing);
  if (!board?.view) return undefined;
  if (place.x < 0 || place.x > 1 || place.y < 0 || place.y > 1) return undefined;
  const svg = boardSvg(board.svg);
  if (!svg) return undefined;
  const { width, height } = board.view;
  const x = place.x * width;
  const y = place.y * height;
  const other = episodeMark(place, episodePlace, lookupEntries);
  const label = other ? `Map of ${place.names[0] ?? place.id}. ${other.episodePlace} is also marked.` : `Map of ${place.names[0] ?? place.id}.`;
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  if (other) {
    const group = document.createElementNS(SVG, "g");
    group.setAttribute("class", "map-quiet");
    const ox = other.x * width;
    const oy = other.y * height;
    group.append(pin(ox, oy, 4, false));
    const text = document.createElementNS(SVG, "text");
    text.textContent = other.episodePlace ?? "";
    text.setAttribute("x", String(ox + 8));
    text.setAttribute("y", String(oy - 8));
    text.setAttribute("font-size", "12");
    text.setAttribute("fill", "currentColor");
    group.append(text);
    svg.append(group);
  }
  svg.append(pin(x, y, 5.5, true));
  const figure = document.createElement("figure");
  figure.className = "slip-map";
  figure.append(svg);
  return figure;
}

function renderSlip(hit: Hit, episodePlace: string): HTMLElement {
  const slip = document.createElement("aside");
  slip.className = "slip";
  const heading = document.createElement("h2");
  heading.textContent = hit.heading;
  slip.append(heading);
  if (hit.entry.kind === "place") {
    const map = renderMap(hit.entry, episodePlace);
    if (map) slip.append(map);
  }
  const body = renderBlocks(hit.entry.blocks);
  body.className = "slip-body";
  slip.append(body);
  return slip;
}

function tabButton(id: string, panelId: string, label: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = "side-tab";
  button.textContent = label;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", panelId);
  return button;
}

function selectTab(side: HTMLElement, which: "notes" | "lookup"): void {
  const notesTab = side.querySelector<HTMLButtonElement>("#tab-notes");
  const lookupTab = side.querySelector<HTMLButtonElement>("#tab-lookup");
  const notesPanel = side.querySelector<HTMLElement>("#panel-notes");
  const lookupPanel = side.querySelector<HTMLElement>("#panel-lookup");
  const showNotes = which === "notes";
  notesTab?.setAttribute("aria-selected", String(showNotes));
  lookupTab?.setAttribute("aria-selected", String(!showNotes));
  notesTab?.setAttribute("tabindex", showNotes ? "0" : "-1");
  lookupTab?.setAttribute("tabindex", showNotes ? "-1" : "0");
  notesPanel?.toggleAttribute("hidden", !showNotes);
  lookupPanel?.toggleAttribute("hidden", showNotes);
}

/** The column beside the passage. Created on the first match when the sitting has no note. */
function column(): HTMLElement | undefined {
  const reading = document.querySelector(".reading");
  if (!(reading instanceof HTMLElement)) return undefined;
  const existing = reading.querySelector(".side");
  if (existing instanceof HTMLElement) return existing;
  const side = document.createElement("div");
  side.className = "side";
  reading.append(side);
  return side;
}

function showTab(side: HTMLElement, which: "notes" | "lookup"): void {
  selectTab(side, which);
  side.querySelector<HTMLButtonElement>(which === "notes" ? "#tab-notes" : "#tab-lookup")?.focus();
}

/**
 * Put the match in the side column. A sitting with a note gains a tab for it.
 * A later match replaces that tab and leaves the note where it was.
 */
function mountLookup(hit: Hit, episodePlace: string): HTMLElement | undefined {
  const side = column();
  if (!side) return undefined;
  const slip = renderSlip(hit, episodePlace);
  const notes = side.querySelector(".notes");
  if (!notes) {
    side.replaceChildren(slip);
    return slip;
  }
  let lookupTab = side.querySelector<HTMLButtonElement>("#tab-lookup");
  if (!lookupTab) {
    const tabs = document.createElement("div");
    tabs.className = "side-tabs";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Beside the passage");
    const notesTab = tabButton("tab-notes", "panel-notes", "Notes");
    lookupTab = tabButton("tab-lookup", "panel-lookup", hit.heading);
    tabs.append(notesTab, lookupTab);
    const notesPanel = document.createElement("div");
    notesPanel.id = "panel-notes";
    notesPanel.setAttribute("role", "tabpanel");
    notesPanel.setAttribute("aria-labelledby", "tab-notes");
    notesPanel.append(notes);
    const lookupPanel = document.createElement("div");
    lookupPanel.id = "panel-lookup";
    lookupPanel.setAttribute("role", "tabpanel");
    lookupPanel.setAttribute("aria-labelledby", "tab-lookup");
    lookupPanel.append(slip);
    side.replaceChildren(tabs, notesPanel, lookupPanel);
    notesTab.addEventListener("click", () => showTab(side, "notes"));
    lookupTab.addEventListener("click", () => showTab(side, "lookup"));
    tabs.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      event.stopPropagation();
      showTab(side, event.key === "ArrowLeft" ? "notes" : "lookup");
    });
  } else {
    lookupTab.textContent = hit.heading;
    side.querySelector("#panel-lookup")?.replaceChildren(slip);
  }
  selectTab(side, "lookup");
  return slip;
}

function closeSlip(focusPassage: boolean): void {
  const side = document.querySelector(".side");
  if (!(side instanceof HTMLElement) || !side.querySelector(".slip")) return;
  const notes = side.querySelector(".notes");
  if (notes) side.replaceChildren(notes);
  else side.remove();
  if (!focusPassage) return;
  const prose = document.querySelector(".prose");
  if (!(prose instanceof HTMLElement)) return;
  prose.tabIndex = -1;
  prose.focus();
}

function openFromSelection(target: EventTarget | null): void {
  const prose = document.querySelector(".prose");
  if (!(prose instanceof HTMLElement)) return;
  if (!(target instanceof Node) || !prose.contains(target)) return;
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;
  const anchor = selection.anchorNode;
  if (!anchor || !prose.contains(anchor)) return;
  const hit = matchEntry(selection.toString(), lookupEntries, prose.dataset.episode);
  if (!hit) return;
  const slip = mountLookup(hit, prose.dataset.place ?? "");
  const heading = slip?.querySelector("h2");
  if (heading instanceof HTMLElement) {
    heading.tabIndex = -1;
    heading.focus();
  }
}

/** Selection in the passage opens the side column. Escape puts the note back. */
export function bindLookup(): void {
  document.addEventListener("mouseup", (event) => openFromSelection(event.target));
  document.addEventListener("touchend", (event) => openFromSelection(event.target));
  window.addEventListener("keyup", (event) => {
    if (event.key === "Escape") return;
    const selecting = event.key === "Shift" || (event.shiftKey && event.key.startsWith("Arrow"));
    if (selecting) openFromSelection(document.querySelector(".prose"));
  });
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!document.querySelector(".slip")) return;
    event.preventDefault();
    closeSlip(true);
  });
}
