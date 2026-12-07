# Joyce

The reader is Joyce. *Ulysses* is the first book on its shelf: the 1922
Shakespeare and Company text, cut into sittings. A sitting can carry a note
beside the passage, and a sitting without one still opens and reads.

## What is here

| Path | Role |
| --- | --- |
| `PLAN.md` | how an episode is cut, the hard episodes, the open questions |
| `text/` | the eighteen episodes, one file each, from the 1922 text |
| `notes/` | one markdown note per sitting that has one, named in `docs/notes.md` |
| `src/content/ulysses/` | the episodes, their sections, and the cutter. This folder does not import the reader |
| `src/reader/` | the shelf, the contents, and one sitting with its note |
| `docs/cut.md` | the cut as it stands: each episode's sections and sittings, generated |
| `docs/notes.md` | what a note is, how it is named, and where it appears |
| `docs/lookup.md` | a selected word: a map for a place, an entry for a person, a note for a word |
| `docs/maps.md` | the drawings: a board's tables, `npm run map`, and the pin rule |
| `docs/ios.md` | the iPhone app: what the shell is, and how to build it on a Mac |
| `maps/` | the drawings' geometry: one markdown table per board, rendered by `npm run map` |
| `capacitor.config.ts` | the app id, the name, and the folder the phone is handed |
| `assets/` | the drawings, generated from `maps/`, and the icon and splash sources |
| `ios/` | the Xcode project the app is built from |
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
Arrow keys move between sittings, a flick of one finger turns the page on a
phone, and the last place is kept in this browser.
The page follows the system's light or dark setting until you press Dark in
the top row; the choice is kept in this browser too.

## iPhone

The same reader is an iPhone app: Capacitor hands the built page to a WKWebView
inside the Xcode project in `ios/`, so there is one reader, one cut, and one set
of notes.

```bash
npm run cap:sync     # build, then copy the page into the Xcode project
npm run ios:open     # on a Mac: open the project in Xcode
npm run ios:assets   # after the mark or the palettes change
```

Nothing in the build needs a Mac; compiling, signing, and archiving do. The
whole of it — the safe areas, the status bar, the splash, the flick, and the
first build in Xcode — is in [`docs/ios.md`](docs/ios.md).

## Tests

```bash
npm test
```

`npm run doc` regenerates `docs/cut.md` from the episodes and the text; the
test fails when the file no longer matches them. `src/reader/ios.test.ts` fails
when the page and the Xcode project drift apart.

## Text and rights

*Ulysses* is public domain: the 1922 Shakespeare and Company text is free in the
United States (published before 1929) and in the European Union (Joyce died in
1941). Cite the edition that is copied, and keep one canonical copy per episode.

Gilbert's schema is facts — hours, places, techniques — and facts may be stated.
Gilbert's prose may not: *James Joyce's Ulysses* (1930) is still in copyright, as
is a modern edition's apparatus.

## Next

The cut and its checklist are in [`PLAN.md`](PLAN.md).
