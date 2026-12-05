/**
 * The drawings, from the tables in `maps/`. A board is one markdown file: a
 * viewBox, and the lines, boxes and labels of the sheet. `npm run map` writes
 * `assets/<board>.svg`, which is what the page bundles. The coordinates are
 * ours, written down here, so a sheet can be read and corrected.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (text) => text.replace(/[&<>"]/g, (ch) => ESCAPES[ch]);

/** The rows of the markdown table under `## heading`, header and rule dropped. */
function rowsOf(source, heading) {
  const lines = source.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`);
  if (start < 0) return [];
  const rows = [];
  let seen = 0;
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (line.startsWith("## ")) break;
    if (!line.startsWith("|")) continue;
    seen += 1;
    if (seen <= 2) continue;
    const cells = line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
    if (cells.every((cell) => cell === "")) continue;
    rows.push(cells);
  }
  return rows;
}

function parseBoard(source, id) {
  const viewBox = /^viewBox:\s*(.+)$/m.exec(source);
  if (!viewBox) throw new Error(`${id} has no viewBox`);
  const title = rowsOf(source, "Title")[0];
  return {
    id,
    viewBox: viewBox[1].trim(),
    title: title ? { x: title[0], y: title[1], text: title[2] ?? "" } : undefined,
    lines: rowsOf(source, "Lines").map(([x1, y1, x2, y2, width]) => ({ x1, y1, x2, y2, width })),
    rects: rowsOf(source, "Rects").map(([x, y, width, height]) => ({ x, y, width, height })),
    labels: rowsOf(source, "Labels").map(([x, y, text]) => ({ x, y, text: text ?? "" })),
  };
}

function renderBoard(board) {
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${board.viewBox}">`];
  if (board.title) {
    out.push(
      `  <text x="${board.title.x}" y="${board.title.y}" text-anchor="middle" font-size="13" fill="currentColor">${esc(board.title.text)}</text>`,
    );
  }
  for (const line of board.lines) {
    out.push(
      `  <line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="currentColor" stroke-width="${line.width}"/>`,
    );
  }
  for (const rect of board.rects) {
    out.push(
      `  <rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
    );
  }
  for (const label of board.labels) {
    out.push(`  <text x="${label.x}" y="${label.y}" font-size="12" fill="currentColor">${esc(label.text)}</text>`);
  }
  out.push("</svg>");
  return `${out.join("\n")}\n`;
}

const maps = join(root, "maps");
const files = readdirSync(maps).filter((name) => name.endsWith(".md")).sort();
if (files.length === 0) throw new Error("no boards in maps/");
for (const file of files) {
  const id = file.slice(0, -".md".length);
  const board = parseBoard(readFileSync(join(maps, file), "utf8"), id);
  writeFileSync(join(root, "assets", `${id}.svg`), renderBoard(board));
  console.log(`assets/${id}.svg`);
}
