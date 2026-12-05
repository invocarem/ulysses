# The maps

**Status.** Six boards, one per ground: the bay, the city, the green, the canal,
Dorset street, and Berkeley road. They are generated from tables in `maps/` by
`npm run map`, and a test fails if a place's pin is not on a line or in a box of
its board.

## What a board is

A board is one drawing: an SVG with a viewBox, drawn from lines, boxes and
labels, in the ink of the theme. The page bundles it, and the slip shows it
above the prose. It is ours, it calls no tile server, and it needs no key: the
phone reads with no network and the map travels with the page.

The board is not a survey and not a scan. A scanned sheet of 1904 would be
someone else's map, and it would not take this ink. The lines are ours, and a
yard either way does not matter: the pin is chosen so the association reads.

## The file

One file per board, `maps/<board>.md`. The board's id is the file's name, and
that id is what a place names in `drawing`. The file holds the viewBox and four
tables:

```
viewBox: 0 0 300 280
```

| Section | Columns | For |
| --- | --- | --- |
| `## Title` | `x`, `y`, `text` | the sheet's name, in the larger hand, centred |
| `## Lines` | `x1`, `y1`, `x2`, `y2`, `width` | streets, the shore, the canal |
| `## Rects` | `x`, `y`, `width`, `height` | a park, a reservoir, a building |
| `## Labels` | `x`, `y`, `text` | the name beside a line or a box |

`## Title` is optional, and a board with no lines or no boxes has no table for
them. The coordinates are in the viewBox's own units, from its top left, and
they are written by hand: the geometry is ours to read and correct.

## The generator

`npm run map` runs `scripts/map.mjs`. It reads every `maps/*.md` and writes
`assets/<board>.svg`, which is what the page bundles. A sheet is changed by
changing its table and never by editing the SVG: the SVG is the generated thing,
the table is the source. A second run writes the same bytes, and a board with no
viewBox stops the generator.

## The pin

A place names its board and a fraction of it: `x` and `y`, from 0 to 1, from the
top left. The pin is that fraction of the viewBox. It must sit on the ground the
sheet draws — on a line, or in a box — and a test fails if it does not, naming
the place and the board. A place that floats is a place the sheet does not hold.

## The levels

The first level is the sheets as they are: hand-written coordinates, each sheet
joining the streets it names where they meet, so it can be read as the street
network it says it is.

The second level, still to come, is a true crop of Dublin for each sheet, drawn
from positions written down and corrected against them, so each pin is the
place's real position. The tables are where those positions will go.

## Not this

The map is not a geocoder. The letters `Strasburg` are the terrace in Irishtown
because that is the name we listed; they are not sent out to be resolved, and
they cannot land on the city that shares them. The map is not a page, and the
hash does not change for it. A company, a prospectus, or a place outside Dublin
— Agendath Netaim in its advert, with its office in Berlin — has no board and
no file.
