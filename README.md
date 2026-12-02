# Ulysses

A reader for James Joyce's works. *Ulysses* is the first book on the shelf: the
1922 Shakespeare and Company text, cut into sittings. Exposition and meditation
are not written yet. The page is the text.

## What is here

| Path | Role |
| --- | --- |
| `PLAN.md` | how an episode is cut, the hard episodes, the open questions |
| `text/` | the eighteen episodes, one file each, from the 1922 text |
| `src/content/ulysses/` | the episodes, their sections, and the cutter. This folder does not import the reader |
| `src/reader/` | the shelf, the contents, and one sitting |
| `index.html` | the page |

## Three levels

- **Episode** — the chapter the reader navigates; eighteen of them.
- **Section** — our cut inside an episode. Joyce divides nothing, so every section title is a working title.
- **Slice** — one sitting: the passage on the page.

## Read

```bash
npm install
npm run dev
```

The shelf is `#/`. *Ulysses* is `#/ulysses`. A sitting is `#/ulysses/1/1`.
Arrow keys move between sittings, and the last place is kept in this browser.
The page follows the system's light or dark setting until you press Dark in
the top row; the choice is kept in this browser too.

## Tests

```bash
npm test
```

## Text and rights

*Ulysses* is public domain: the 1922 Shakespeare and Company text is free in the
United States (published before 1929) and in the European Union (Joyce died in
1941). Cite the edition that is copied, and keep one canonical copy per episode.

Gilbert's schema is facts — hours, places, techniques — and facts may be stated.
Gilbert's prose may not: *James Joyce's Ulysses* (1930) is still in copyright, as
is a modern edition's apparatus.

## Next

The cut and its checklist are in [`PLAN.md`](PLAN.md).
