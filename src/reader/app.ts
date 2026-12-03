import { href, parseRoute, type Route } from "./route";
import { readPlace, writePlace } from "./place";
import { works, workById } from "./ulysses";
import { episodeCount, findEpisode, sittingCount, type Work, type WorkEpisode } from "./work";
import { clampSitting, neighbor, resolve } from "./navigation";
import { applyTheme, effectiveTheme, readTheme, writeTheme } from "./theme";
import { faviconHref, paperColor, readerMark, themeIcon, workMark } from "./mark";
import { renderNotes } from "./note-view";
import { startShell, syncShell } from "./native";
import { bindFlicks } from "./swipe";

const app = document.querySelector("#app");
if (!app) throw new Error("Missing #app");
const root = app;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: { className?: string; text?: string; href?: string } = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props.className) node.className = props.className;
  if (props.text) node.textContent = props.text;
  if (props.href && node instanceof HTMLAnchorElement) node.href = props.href;
  return node;
}

/**
 * The passage. A beat is an exact phrase the note names: it is marked in the
 * passage and numbered, and the note paragraph that opens with it carries the
 * same number. A beat that is not in the passage is left unmarked.
 */
function prose(text: string, beats: string[] = []): HTMLElement {
  const block = el("div", { className: "prose" });
  let beat = 0;
  for (const paragraph of text.split(/\n[ \t]*\n/)) {
    const p = el("p");
    if (paragraph.trim() === "∎") p.className = "point";
    let cursor = 0;
    while (beat < beats.length) {
      const at = paragraph.indexOf(beats[beat], cursor);
      if (at === -1) break;
      appendLines(p, paragraph.slice(cursor, at));
      const mark = el("span", { className: "beat" });
      mark.setAttribute("data-beat", String(beat + 1));
      const number = el("span", { className: "beat-number", text: String(beat + 1) });
      number.setAttribute("aria-hidden", "true");
      mark.append(number);
      appendLines(mark, beats[beat]);
      p.append(mark);
      cursor = at + beats[beat].length;
      beat += 1;
    }
    appendLines(p, paragraph.slice(cursor));
    block.append(p);
  }
  return block;
}

/** Text with a line break kept: a line break inside a paragraph is verse or a prefix. */
function appendLines(parent: HTMLElement, text: string): void {
  text.split("\n").forEach((line, index) => {
    if (index > 0) parent.append(document.createElement("br"));
    parent.append(document.createTextNode(line));
  });
}

/**
 * The theme switch: one button, dark on or off. Until the reader presses it
 * the page follows the system, so a first visit needs no choice; once pressed
 * the choice is kept, and the button keeps up if the system changes under it.
 */
/** The tab icon follows the theme the page is showing, not only the system. */
function applyFavicon(dark: boolean): void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) return;
  link.type = "image/svg+xml";
  link.href = faviconHref(dark ? "dark" : "light");
}

/**
 * The colour the browser tints its own bar with, and the colour the phone shows
 * above the page. Both theme-color lines are set, so the shown theme wins over
 * the system one the page was served with.
 */
function applyThemeColor(dark: boolean): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = paperColor(dark ? "dark" : "light");
  });
}

function themeToggle(): HTMLElement {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const button = el("button", { className: "theme-toggle" });
  button.type = "button";
  button.setAttribute("aria-label", "Dark mode");
  button.append(themeIcon());

  const paint = () => {
    const dark = effectiveTheme(readTheme(), system.matches) === "dark";
    button.setAttribute("aria-pressed", String(dark));
    applyFavicon(dark);
    applyThemeColor(dark);
    // The status bar above the page is the shell's, and it follows the page.
    void syncShell(dark);
  };

  paint();
  button.addEventListener("click", () => {
    const dark = effectiveTheme(readTheme(), system.matches) === "dark";
    const next = dark ? "light" : "dark";
    applyTheme(next, document.documentElement);
    writeTheme(next);
    paint();
  });
  system.addEventListener("change", paint);
  return button;
}

/** The top row of every page: where the reader is, and the theme switch. */
function masthead(
  back: { href: string; text: string } | { text: string },
  mark: SVGSVGElement,
): HTMLElement {
  const row = el("div", { className: "masthead" });
  const brand = el("div", { className: "brand" });
  brand.append(mark);
  brand.append("href" in back
    ? el("a", { className: "kicker", href: back.href, text: back.text })
    : el("p", { className: "kicker", text: back.text }));
  row.append(brand, themeToggle());
  return row;
}

/** A work's title with its own mark beside it. A work without one is the title alone. */
function workTitle(tag: "h1" | "h2", work: Work): HTMLElement {
  const row = el("div", { className: "work-name" });
  const mark = workMark(work.id);
  if (mark) row.append(mark);
  row.append(el(tag, { text: work.title }));
  return row;
}

function renderShelf(): void {
  document.title = "Joyce";
  const page = el("main", { className: "page" });
  page.append(masthead({ text: "James Joyce" }, readerMark()));
  page.append(el("h1", { text: "Works" }));
  const list = el("ul", { className: "shelf-list" });
  const place = readPlace();
  for (const work of works) {
    const item = el("li");
    const card = el("a", { className: "work-card", href: href({ name: "contents", workId: work.id }) });
    card.append(workTitle("h2", work));
    card.append(el("p", { className: "edition", text: work.edition }));
    card.append(el("p", { className: "meta", text: `${episodeCount(work)} episodes · ${sittingCount(work)} sittings` }));
    item.append(card);
    if (place?.workId === work.id) {
      const episode = findEpisode(work, place.episode);
      if (episode && episode.sittings.length > 0) {
        const sitting = clampSitting(episode, place.sitting);
        item.append(
          el("a", {
            className: "continue",
            href: href({ name: "sitting", workId: work.id, episode: episode.number, sitting }),
            text: `Continue · ${episode.title}, ${sitting} of ${episode.sittings.length}`,
          }),
        );
      }
    }
    list.append(item);
  }
  page.append(list);
  root.replaceChildren(page);
}

function renderContents(work: Work): void {
  document.title = work.title;
  const page = el("main", { className: "page" });
  page.append(masthead({ href: href({ name: "shelf" }), text: "James Joyce" }, readerMark()));
  page.append(workTitle("h1", work));
  page.append(el("p", { className: "edition", text: work.edition }));
  const place = readPlace();
  const here = place?.workId === work.id ? place : undefined;
  for (const book of work.books) {
    page.append(el("h2", { text: `${book.roman} · ${book.title}` }));
    const list = el("ul", { className: "episode-list" });
    for (const episode of book.episodes) {
      const item = el("li");
      const resume =
        here && here.episode === episode.number && episode.sittings.length > 0 ? here : undefined;
      const sitting = resume ? clampSitting(episode, resume.sitting) : 1;
      const link = el("a", {
        className: "episode-link",
        href: href({ name: "sitting", workId: work.id, episode: episode.number, sitting }),
      });
      if (resume) link.setAttribute("aria-current", "true");
      link.append(el("strong", { text: `${episode.number}. ${episode.title}` }));
      const meta = el("p", { className: "meta" });
      meta.textContent = `${episode.hour} · ${episode.place} · ${episode.sittings.length} sittings`;
      if (resume) meta.textContent += ` · in progress (${sitting} of ${episode.sittings.length})`;
      link.append(meta);
      item.append(link);
      list.append(item);
    }
    page.append(list);
  }
  root.replaceChildren(page);
}

function renderSitting(work: Work, episode: WorkEpisode, sittingNumber: number): void {
  const count = episode.sittings.length;
  const position = clampSitting(episode, sittingNumber);
  document.title = `${episode.title} · ${work.title}`;

  const page = el("main", { className: "page" });
  page.append(masthead(
    { href: href({ name: "contents", workId: work.id }), text: work.title },
    workMark(work.id) ?? readerMark(),
  ));
  const heading = el("h1", { text: episode.title });
  if (count > 0) {
    // The heading is where focus lands after a turn of the page, so it carries
    // the sitting: "Telemachus, sitting 3 of 8" for a reader who cannot see it.
    heading.append(el("span", { className: "visually-hidden", text: `, sitting ${position} of ${count}` }));
  }
  page.append(heading);
  page.append(el("p", { className: "meta", text: `${episode.hour} · ${episode.place} · ${episode.technique}` }));

  if (count === 0) {
    page.append(el("p", { className: "note", text: "No sittings yet." }));
    root.replaceChildren(page);
    return;
  }

  const sitting = episode.sittings[position - 1];
  writePlace({ workId: work.id, episode: episode.number, sitting: position });

  // A note is the exposition of this sitting. Wide screens put it beside the
  // passage; a narrow screen and the printed page put it after. A sitting
  // with no note is the passage alone: no empty column, no placeholder.
  const notes = sitting.note ? renderNotes(sitting.note) : null;
  if (notes) {
    const reading = el("div", { className: "reading" });
    const passage = el("div", { className: "passage" });
    if (sitting.sectionTitle) passage.append(el("p", { className: "section-label", text: sitting.sectionTitle }));
    passage.append(prose(sitting.text, sitting.note?.beats ?? []));
    if (position === count && episode.colophon) {
      passage.append(el("p", { className: "colophon", text: episode.colophon }));
    }
    reading.append(passage, notes);
    page.append(reading);
  } else {
    if (sitting.sectionTitle) page.append(el("p", { className: "section-label", text: sitting.sectionTitle }));
    page.append(prose(sitting.text));
    if (position === count && episode.colophon) {
      page.append(el("p", { className: "colophon", text: episode.colophon }));
    }
  }

  const nav = el("nav", { className: "nav" });
  nav.setAttribute("aria-label", "Sitting");
  const previous = neighbor(work, episode, position, -1);
  const next = neighbor(work, episode, position, 1);
  if (previous) {
    const link = el("a", { href: href({ name: "sitting", ...previous }), text: "Previous" });
    link.rel = "prev";
    nav.append(link);
  } else {
    nav.append(el("span", { className: "muted", text: "Previous" }));
  }
  nav.append(el("span", { className: "count", text: `${position} / ${count}` }));
  if (next) {
    const link = el("a", { className: "next", href: href({ name: "sitting", ...next }), text: "Next" });
    link.rel = "next";
    nav.append(link);
  } else {
    nav.append(el("span", { className: "next muted", text: "Next" }));
  }
  page.append(nav);
  root.replaceChildren(page);
}

function paint(route: Route): void {
  if (route.name === "shelf") {
    renderShelf();
    return;
  }
  const work = workById(route.workId);
  if (!work) {
    renderShelf();
    return;
  }
  if (route.name === "contents") {
    renderContents(work);
    return;
  }
  const episode = findEpisode(work, route.episode);
  if (!episode) {
    renderContents(work);
    return;
  }
  renderSitting(work, episode, route.sitting);
}

/**
 * Paint a route and start it at the top. The route is resolved first, so the
 * page shown and the address bar always agree: an unknown work, an unknown
 * episode, or a sitting past the end is replaced by the nearest page that
 * exists. `focus` moves the reader's focus to the new heading, so a keyboard
 * or screen-reader reader lands in the page that replaced the link they
 * pressed rather than on the document body.
 */
function render(route: Route, focus = false): void {
  const resolved = resolve(works, route);
  paint(resolved);
  const canonical = href(resolved);
  if (window.location.hash !== canonical) {
    try {
      history.replaceState(null, "", canonical);
    } catch {
      // A document opened from disk has no history to rewrite. It still reads.
    }
  }
  window.scrollTo(0, 0);
  if (!focus) return;
  const heading = root.querySelector("h1");
  if (heading instanceof HTMLElement) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function current(): Route {
  return parseRoute(window.location.hash);
}

/** True when the key press belongs to a text field rather than to the reader. */
function typing(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.closest("input, textarea, select") !== null;
}

/**
 * Turn the page by one sitting: the arrow keys on a desk, a flick on a phone,
 * the Previous and Next links everywhere. True when there was a page to turn
 * to, so the caller knows whether the press was used.
 */
function turn(step: -1 | 1): boolean {
  const route = current();
  if (route.name !== "sitting") return false;
  const work = workById(route.workId);
  const episode = work && findEpisode(work, route.episode);
  if (!work || !episode) return false;
  const place = neighbor(work, episode, clampSitting(episode, route.sitting), step);
  if (!place) return false;
  window.location.hash = href({ name: "sitting", ...place });
  return true;
}

export function start(): void {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const dark = effectiveTheme(readTheme(), system.matches) === "dark";
  applyTheme(readTheme(), document.documentElement);
  applyThemeColor(dark);
  // The phone's clock and splash wait for the page: the shell is told once the
  // first sitting is on it. In a browser this does nothing at all.
  void startShell(dark);
  window.addEventListener("hashchange", () => render(current(), true));
  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (typing(event.target)) return;
    const step: -1 | 1 = event.key === "ArrowRight" ? 1 : -1;
    if (turn(step)) event.preventDefault();
  });
  bindFlicks(document, turn);
  render(current());
}
