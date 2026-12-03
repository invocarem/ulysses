import type { Align, Block, Inline, ListItem, Note } from "./note";

/**
 * The notes column. Every string is inserted as text, so a tag in the note
 * cannot become an element.
 */
export function renderNotes(note: Note): HTMLElement {
  const aside = document.createElement("aside");
  aside.className = "notes";

  const label = document.createElement("p");
  label.className = "notes-label";
  label.textContent = "Notes";
  aside.append(label);

  if (note.title) {
    const title = document.createElement("h2");
    title.textContent = note.title;
    aside.append(title);
  }

  if (note.span) {
    const span = document.createElement("p");
    span.className = "note-span";
    span.textContent = note.span;
    aside.append(span);
  }

  for (const block of note.blocks) {
    if (block.type === "paragraph") {
      aside.append(renderParagraph(block.children, beatOf(block.children, note.beats)));
    } else {
      aside.append(renderBlock(block));
    }
  }
  return aside;
}

/** The plain words of a paragraph, for matching it to a beat. */
function plainText(children: Inline[]): string {
  return children
    .map((node) => {
      if (node.type === "text" || node.type === "code") return node.text;
      return plainText(node.children);
    })
    .join("");
}

/**
 * The number of the beat a paragraph opens with, if any. A beat is the exact
 * phrase from the sitting, and the note paragraph that reads it begins with
 * those words; case does not matter.
 */
function beatOf(children: Inline[], beats?: string[]): number | undefined {
  if (!beats?.length) return undefined;
  const text = plainText(children).trim().toLowerCase();
  for (let i = 0; i < beats.length; i += 1) {
    if (text.startsWith(beats[i].toLowerCase())) return i + 1;
  }
  return undefined;
}

/** The body of a note, a place, or a person. Every string is inserted as text. */
export function renderBlocks(blocks: Block[]): HTMLElement {
  const body = document.createElement("div");
  for (const block of blocks) {
    body.append(block.type === "paragraph" ? renderParagraph(block.children) : renderBlock(block));
  }
  return body;
}

function renderBlock(block: Block): HTMLElement {
  if (block.type === "paragraph") return renderParagraph(block.children);
  if (block.type === "list") return renderList(block.ordered, block.items);
  return renderTable(block.align, block.header, block.rows);
}

function renderParagraph(children: Inline[], beat?: number): HTMLParagraphElement {
  const p = document.createElement("p");
  if (beat !== undefined) {
    const number = document.createElement("span");
    number.className = "beat-number";
    number.textContent = String(beat);
    number.setAttribute("aria-hidden", "true");
    p.append(number, document.createTextNode(" "));
  }
  appendInlines(p, children);
  return p;
}

function renderList(ordered: boolean, items: ListItem[]): HTMLElement {
  const list = document.createElement(ordered ? "ol" : "ul");
  for (const item of items) {
    const li = document.createElement("li");
    const [only] = item.blocks;
    if (item.blocks.length === 1 && only?.type === "paragraph") appendInlines(li, only.children);
    else for (const block of item.blocks) li.append(renderBlock(block));
    list.append(li);
  }
  return list;
}

function renderTable(align: Align[], header: Inline[][], rows: Inline[][][]): HTMLTableElement {
  const table = document.createElement("table");
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  header.forEach((cell, index) => headRow.append(renderCell("th", cell, align[index])));
  head.append(headRow);
  table.append(head);
  const body = document.createElement("tbody");
  for (const row of rows) {
    const tr = document.createElement("tr");
    row.forEach((cell, index) => tr.append(renderCell("td", cell, align[index])));
    body.append(tr);
  }
  table.append(body);
  return table;
}

function renderCell(tag: "th" | "td", children: Inline[], align: Align | undefined): HTMLElement {
  const cell = document.createElement(tag);
  if (tag === "th") cell.scope = "col";
  if (align === "right") cell.className = "align-right";
  if (align === "center") cell.className = "align-center";
  appendInlines(cell, children);
  return cell;
}

function appendInlines(parent: HTMLElement, nodes: Inline[]): void {
  for (const node of nodes) {
    if (node.type === "text") {
      parent.append(document.createTextNode(node.text));
      continue;
    }
    if (node.type === "code") {
      const code = document.createElement("code");
      code.textContent = node.text;
      parent.append(code);
      continue;
    }
    const el = document.createElement(node.type === "em" ? "em" : "strong");
    appendInlines(el, node.children);
    parent.append(el);
  }
}
