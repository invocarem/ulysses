# Places and people

**Status.** Specified, not built. A selection in the passage still only selects.
The first place is Strasburg terrace. The first person is Aunt Sally.

Two lookups share one gesture. The reader selects a word in the passage. If
that word is a place, a map shows where it is. If it is a person, a short entry
says who they are. The 1922 text is not marked up to make this happen: the
files in `text/` stay the printing, and the match is a list we write.

This is the same rule as a note. The exposition sits beside the passage and
does not rewrite it. A place and a person sit on the word the reader chose, and
do not rewrite it either.

## The gesture

The gesture is a selection, the one the page already allows. On a desk the
reader drags across the word. On the phone a long press selects it. A flick
still turns the page: a slow drag is a selection, as `src/reader/swipe.ts`
already decides, and this feature uses that drag. It does not add a second
target over the prose, and it does not underline names in advance.

The selected string is trimmed, and case is ignored. It matches a name when it
is that name, or when it is a whole word of that name. `Strasburg` matches
`Strasburg terrace`. `Sally` matches `aunt Sally`. `rich` does not match
`Richie`, and `burg` does not match `Strasburg`.

A selection longer than the longest name matches nothing. The reader who
drags out the whole sentence keeps a selection and gets no slip. A selection
that matches no name does what a selection does today.

One string belongs to one entry. A name claimed by two entries is an error, and
a test fails on it. `Sara` and `Sally` are two names of one person, so both
open her. They are not two people.

## The slip

A match opens a slip on the page, under the word, in the passage column. It is
part of the page: the same paper, the same type, a heading and then the body.
It is not a second column, and it does not cover the passage. The note, when
the sitting has one, stays where it is.

The slip has a heading, so a reader who cannot see it lands on the name. Escape
closes it and returns to the passage. A click on the page outside it closes it.
A new selection replaces it. Turning the page drops it, because the sitting is
gone.

A place and a person use the same slip. A place shows the map and then the
prose. A person shows the prose. A place whose drawing does not contain it
shows the prose alone.

## The map

The map is a drawing of ours, an SVG bundled with the page. It uses the ink
and the paper of the theme. It does not call a tile server, and it does not
need a key. The phone reads with no network, and the text is already on the
device; the map travels the same way.

There is no geocoder. The letters `Strasburg` are the terrace in Irishtown
because that is the name we listed. They are not sent out to be resolved, and
they cannot land on the city that shares them.

Each drawing names its corners as two coordinates, a north-west and a
south-east. A place is a latitude and a longitude, projected into that frame,
so a new place inside the frame is a new file and not a new picture. A place
outside every drawing is still an entry: the slip gives the prose and leaves
the map out, rather than pin the point on the wrong sheet.

The first drawing is the south shore of Dublin Bay, wide enough to hold the
Tower, Sandymount strand, Irishtown, and the Pigeon House. The selected place
is the mark. When the episode's place is itself an entry on that drawing, it
is a second, quieter mark, so the reader can see the two together.

The mark is the place, not a footprint. Proteus stands on the strand. The text
says *Here* and does not give a step we can survey, so the strand is marked as
the strand.

### Strasburg terrace

The terrace is the first place.

| | |
| --- | --- |
| Names | `Strasburg`, `Strasburg terrace` |
| Where | Irishtown, Dublin, a short terrace off Strand Street |
| Point | 53.34006 N, 6.22191 W, the terrace as it stands |
| Drawing | the bay |

In this sitting Stephen is on the strand and asks whether he is going to his
aunt's. He pulls the bell in his mind. He does not go. In 1904 the sea came up
to the strip of land beyond the terrace, and the walk from the strand was a
short one across the sand, northwest. The shore has since been pushed out, and
the pin is the terrace, which is still there. The slip says that he stays on
the strand. The pin is the house he does not visit.

Sandymount strand is the second place, the quieter mark while Proteus is open.
Its names are `Sandymount` and `Sandymount strand`. It is the place the episode
already calls `The Strand`. One entry may stand for one episode place. Two
entries standing for `The Strand` are an error.

## People

A person is one markdown file, written by hand and committed, the way a note
is. The body uses the markdown in `docs/notes.md`: paragraphs, lists, tables,
and the three inline marks. Nothing in the file is HTML. The same reader
parses it.

The body is ours. It says who the person is in the book, and, where the life
behind them is a fact, who that was. A date, a street, and a relation may be
stated. Another book's sentences may not be copied: not Gilbert, not a
commentator's note, not an index entry. `npm run doc` does not write these
files.

### Aunt Sally

She is the first person. The file is `people/sara-goulding.md`.

| | |
| --- | --- |
| Names | `Sally`, `Sara`, `Aunt Sara`, `aunt Sally` |
| In the book | Sara Goulding, Richie Goulding's wife, Stephen's aunt. Simon Dedalus's voice calls her Sally. The house he names is Strasburg terrace |
| In the life | Drawn from Josephine Murray, born Giltrap (1863–1924), Joyce's aunt. She lived on that terrace with William Murray, the uncle Richie Goulding is drawn from |

The entry says both, and keeps them apart: Sally is Stephen's aunt in the
book, and she is drawn from Joyce's aunt. The sitting composes a visit. The
entry does not move Stephen to the door.

`Aunt Sara` in the sentence before and `aunt Sally` in Simon's question open
the same slip. A later sitting that says only `Sally` — Hades, *Down with his
aunt Sally* — opens it too. The entry is a person, not a note on one sitting,
so the same file serves every time the name is selected.

## The files

```
places/strasburg-terrace.md
places/sandymount-strand.md
people/sara-goulding.md
assets/dublin-bay.svg
```

Places and people live beside `notes/` and `text/`, one file each, bundled at
build. The name of the file is the id, and it is stable: `sara-goulding`, not
the spelling the selection happened to use.

A place file:

```
---
names:
  - Strasburg
  - Strasburg terrace
lat: 53.34006
lng: -6.22191
drawing: dublin-bay
---

A short terrace in Irishtown, off Strand Street. ...
```

`names`, `lat`, `lng`, and `drawing` are the header. A place that stands for
an episode's place adds one field, `episodePlace: The Strand`. The body is the
prose of the slip, after the map.

A person file:

```
---
names:
  - Sally
  - Sara
  - Aunt Sara
  - aunt Sally
---

Sara Goulding, Stephen's aunt. ...
```

`names` is the only header field a person needs. The body is the slip.

The drawing records its frame next to the SVG, in the same commit: the two
corners, in coordinates, that the projection uses. A pin is computed from
those corners and the place. It is not positioned by hand in the file.

## What the page does once this is built

The passage is rendered as it is now. On selection end, the selected string is
tested against the names. A miss leaves the selection. A hit opens the slip
under the word and moves focus to its heading.

The map is the bay drawing with the projected pin. While the episode's place
has an entry on that drawing, that pin is drawn too, quieter, and labeled with
the episode's place. Proteus therefore shows the terrace and the strand on the
one sheet.

No new route. The slip is not a page, and the hash does not change. The last
place and the theme stay the only things the page writes.

## Tests

- `Strasburg` matches the terrace. `Strasburg terrace` matches it. `burg` does
  not, and a string that is only the city in France matches nothing, because
  that city is not an entry.
- `Sally`, `Sara`, `Aunt Sara`, and `aunt Sally` match one person.
- A selection longer than the longest name matches nothing.
- A name listed twice, in one file or across two, fails.
- Two places with `episodePlace: The Strand` fail.
- A place without a point, or with a point outside every drawing it names,
  fails. A drawing without its two corners fails.
- The terrace's point falls inside the bay frame, and the projected pin falls
  inside the drawing's view.
- The body parses with the note reader, and text is never treated as HTML.
- A `.md` file in `places/` or `people/` that does not parse fails. An empty
  folder is not an error: a book with no places yet still reads.
- A sitting with no match still renders, and no slip is present.

## Not this

The text is not linked. The note is not a map. The map is not a walk we invent
for him: the strand is the episode's place, the terrace is the house, and the
prose says he does not go. Paris, the Tower, and Eccles street wait until a
selection needs them. Each one is a file, and a drawing only when the bay no
longer holds it.
