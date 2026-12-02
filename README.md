# Ulysses

An exposition of *Ulysses*, episode by episode, for meditation.

The folder sits inside the Lectio repository so the reader can be borrowed while
the work is written. It is meant to leave: when it becomes its own project,
`ulysses/` is the project root, and the content is already where a forked reader
expects it, at `src/content/ulysses/`.

## What is here

| Path | Role |
| --- | --- |
| `PLAN.md` | how an episode is cut, the hard episodes, the open questions |
| `src/content/ulysses/types.ts` | `Episode`, `SectionPlan`, `Book` |
| `src/content/ulysses/episodes.ts` | the eighteen episodes, their schema and their sections |
| `src/content/ulysses/split.ts` | cutting an episode into slices, one sitting each |
| `src/content/ulysses/ulysses.test.ts` | the structure and the cutters |

Nothing under `src/content/ulysses/` imports the reader. The folder has no
dependency on Lectio and can be copied out without a rewrite.

## Three levels

- **Episode** — the chapter the reader navigates; eighteen of them.
- **Section** — the exposition's cut inside an episode. Joyce divides nothing,
  so every section is ours, and every section title is a working title.
- **Slice** — one sitting: the passage on the page with its exposition.

## The two lines this folder borrows

Until it moves, the host runs its tests and type-checks it:

- `vitest.config.ts` — `ulysses/**/*.test.ts` in `include`
- `tsconfig.app.json` — `ulysses/src` in `include`

Take both out when the folder leaves.

## How an episode becomes a chapter

When the work is registered in a reader, one adapter maps this folder onto the
reader's shapes:

| Here | Reader |
| --- | --- |
| `books[]` | `Work.parts[]` |
| `episodes[]` | `Chapter` — `number`, `title`, `heading` (hour · place · technique), `capLabel: "Episode"` |
| `SectionPlan` | `Paragraph` — `n`, `title` |
| a slice | `Segment` — the episode text, with `exposition` and `meditation` in `translations` |
| `words` | the cutter's target, in place of the reader's Latin `TARGET_WORDS = 60` |

Two things are needed on the reader that Lectio does not have yet: a `meditation`
beside `english` on a lectio unit, and a `text` name in place of `latin`. Both
belong to the fork, not to this folder.

## Text and rights

*Ulysses* is public domain: the 1922 Shakespeare and Company text is free in the
United States (published before 1929) and in the European Union (Joyce died in
1941). Cite the edition that is copied, and keep one canonical copy per episode.

Gilbert's schema is facts — hours, places, techniques — and facts may be stated.
Gilbert's prose may not: *James Joyce's Ulysses* (1930) is still in copyright, as
is a modern edition's apparatus.

## Next

The cut and its checklist are in [`PLAN.md`](PLAN.md).
