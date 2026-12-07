# Places, people and words

**Status.** A known name, selected in the passage, opens a slip.
The first place is Strasburg terrace. The first person is Aunt Sally. The first
word is Pyrrhus. The bay does not hold the walk in Lotus Eaters, so Sir John
Rogerson's quay and Lime street are places in this same spec, on a second
drawing.

Three lookups share one gesture. The reader selects a word in the passage. If
that word is a place, a map shows where it is. If it is a person, a short entry
says who they are. If it is a word the book turns on — Pyrrhus, Chrysostomos — a
short entry says what it means and where it appears. The files in `people/` are
the characters, the files in `words/` are the words, and the drawings are the
map. All are read from the word. The 1922 text is not marked up to make this
happen: the files in `text/` stay the printing, and the match is a list we write.

This is the same rule as a note. The exposition sits beside the passage and
does not rewrite it. A place, a person, and a word sit on the selection, and do
not rewrite it either.

## The gesture

The gesture is a selection, the one the page already allows. On a desk the
reader drags across the word. On the phone a long press selects it. A flick
still turns the page: a slow drag is a selection, as `src/reader/swipe.ts`
already decides, and this feature uses that drag. It does not add a second
target over the prose, and it does not underline names in advance.

The selected string is trimmed, and case is ignored. A word is a run of
letters. An apostrophe, straight or curled as in the 1922 text, and a
possessive *s* after it, are not part of the word. The selection matches a
name when it is that name, or a whole word of it, or a contiguous run of its
words. `Strasburg` matches `Strasburg terrace`. `Sally` matches `aunt Sally`.
`John Rogerson` matches `sir John Rogerson's quay`, and so does `Rogerson`.
`rich` does not match `Richie`, `burg` does not match `Strasburg`, and
`John quay` does not match the quay: those two words are not contiguous in
the name.

A selection longer than the longest name matches nothing. The reader who
drags out the whole sentence keeps a selection and gets no slip. A selection
that matches no name does what a selection does today. A selection that two
entries would claim matches nothing either. Once two streets are listed,
`street` is that case. It is a miss. It is not the error below.

One listed name belongs to one entry. The same name written twice, in one
file or across two, ignoring case, is an error, and a test fails on it.
`Sara` and `Sally` are two names of one person, so both open her. They are
not two people.

## The slip

A match opens in the side column, the one that holds the note. Wide screens
put that column beside the passage. A narrow screen and the printed page put
it after. The passage is not rewritten, and the slip does not cover it.

When the sitting has a note, the column gains two tabs: **Notes**, and the
name. The name tab is selected. **Notes** shows the exposition again and
leaves the name tab in place. A sitting with no note has no column until a
match, and then the column is the slip alone.

The heading is the longest listed name the selection matched, so a reader who
cannot see the slip lands on `Strasburg terrace` from `Strasburg`, and on the
quay's name from `John Rogerson`. Escape closes the lookup, restores the note
when there is one, and returns focus to the passage. A new selection replaces
the name tab. Turning the page drops it, because the sitting is gone.

A place, a person and a word use the same slip. A place shows the map and then
the prose. A person and a word show the prose. A place whose drawing does not
contain it shows the prose alone.

## The map

The map is a drawing of ours, an SVG bundled with the page. It uses the ink
and the paper of the theme. It does not call a tile server, and it does not
need a key. The phone reads with no network, and the text is already on the
device; the map travels the same way. A scanned sheet of 1904 would be
someone else's map, and it would not take this ink.

There is no geocoder. The letters `Strasburg` are the terrace in Irishtown
because that is the name we listed. They are not sent out to be resolved, and
they cannot land on the city that shares them.

Each drawing is a board: an SVG with a viewBox, drawn from lines and labels,
in the ink of the theme. A place names the board and a position on it. `x`
and `y` are fractions of that box, from the top left. The pin is that
position. It is chosen so the association reads — the terrace inland of the
strand, Lime street turning off the quay — and a yard either way does not
matter. The lines and the pin share the viewBox. A new place on the same
board is a new file and not a new picture. A place outside its board is still
an entry: the slip gives the prose and leaves the map out, rather than pin
the point off the sheet.

The sheets themselves — how a board is written, generated, and checked — are in
`docs/maps.md`. The drawing is ours, and the pin is the place.

The mark is the place, not a footprint. Proteus stands on the strand. The
text says *Here* and does not give a step we can survey, so the strand is
marked as the strand. The selected place is the mark. When the episode's
place is itself another entry on that drawing, it is a second, quieter mark,
labeled with the episode's place, so the reader can see the two together.

### The bay

The bay is the south shore of Dublin Bay, wide enough to hold the Tower,
Sandymount strand, Irishtown, and the Pigeon House. It is the sheet for
Proteus. It is the wrong scale for a street: Lime street on that sheet would
be too small to see. The bay does not hold the quay.

### The city

The city is the south bank Bloom walks in the first sitting of Lotus Eaters,
and no further: Sir John Rogerson's quay, Lime street running south from it,
Townsend street, Westland row, and Brunswick street, which Westland row runs
down to. Those five are drawn, so the turn inland can be seen. The quay, Lime
street and Brunswick street are entries. Townsend street and Westland row are
on the sheet for the sake of that turn; each becomes a file when a selection
needs it, and the sheet is already large enough.

### The green

The green is the ground south of the Liffey that the city sheet does not hold:
St Stephen's green, and Hume street running east from it into Ely place. The
city sheet is the walk in Lotus Eaters and no further, so a street that is a
thought in Hades and not a step is drawn here. The pin is Hume street, where
Tweedy had his office; the book gives the street and no door.

### The canal

The canal is the way in from the west that no city sheet holds: the Royal canal
running east to Dublin, with Leixlip and Clonsilla on it, the locks ticked below
the line, and Crossguns bridge at the city end. Bloom sends a barge down it in
Hades, *lock by lock to Dublin*; the carriage crosses the bridge on its way to
Glasnevin, turning right at Dunphy's corner a moment before it. The pins are
Clonsilla at its lock and Dunphy's at the corner.

### Dorset street

Dorset street is the road north out of Dublin that no sheet holds. The sheet
joins it to the streets it meets: the North Circular road at the north, where
the road runs on as Phibsborough road, and Blessington street, where the upper
half becomes the lower. O'Rourke's pub is drawn at the lower end, on the
doorway side. Bloom turns into it in Calypso and greets Larry O'Rourke through
that doorway, then walks back along it reading the Agendath Netaim
advertisement; the car jingles into it in Sirens, and in Circe its shopkeepers
throw their wares at Bloom. The pin is the street.

### Berkeley road

Berkeley road is the street north of the city that the Dorset street sheet does
not hold. The sheet joins it at both ends: Blessington street at the south, the
North Circular road at the north, with the Basin off Blessington street between
the two roads. In Calypso the morning comes running from it, *in slim sandals,
along the brightening footpath*. The pin is the street. The Berkeley street of
Hades is another street, and it has no file.

### Strasburg terrace

The terrace is the first place.

| | |
| --- | --- |
| Names | `Strasburg`, `Strasburg terrace` |
| Where | Irishtown, Dublin, a short terrace off Strand Street |
| On the board | inland of the strand |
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

### Sir John Rogerson's quay

The quay is a place. The man it is named for is not a person in `people/`,
and he is not in the book. One selection opens one slip: the map, then who
he was.

| | |
| --- | --- |
| Names | `sir John Rogerson's quay` |
| Where | the south bank of the Liffey, at the corner where Lime street leaves it |
| On the board | the corner where Lime street leaves the quay |
| Drawing | the city |

Sir John Rogerson (1648–1724) was a Dublin merchant and lord mayor. In 1713
the city leased him the strand here so that he would build the quay, and the
quay carries his name. Bloom walks along it at the opening of Lotus Eaters,
the funeral still ahead at eleven, and turns away from the quayside through
Lime street. The pin is the corner he turns. The man is a century and a half
gone.

`John Rogerson`, `Rogerson`, and the whole name open this slip. A person file
for him would claim the same words, and the test would fail.

### Lime street

| | |
| --- | --- |
| Names | `Lime street` |
| Where | a short street south off the quay, toward Townsend street |
| On the board | on Lime street, inland of that corner |
| Drawing | the city |

Bloom walks through it from the morning noises of the quayside, by Brady's
cottages, and afterwards crosses Townsend street on the way to Westland row.
The street was already that turn in 1904. The pin is the street at the quay.
The line drawn south from it is the street, so the mark and the quay's mark
can be told apart, and the way inland can be seen.

## People

A person is one markdown file in `people/`, written by hand and committed, the
way a note is. The body is the slip: it says who the person is in the book, and,
where the life behind them is a fact, who that was. A date, a street, and a
relation may be stated. Another book's sentences may not be copied: not Gilbert,
not a commentator's note, not an index entry. `npm run doc` does not write these
files.

The body uses the markdown in `docs/notes.md`: paragraphs, lists, tables, and
the three inline marks. Nothing in the file is HTML. The same reader parses it.

These files are the characters, and the folder is the only list of them. The
page does not open them as a list. A character is read by selecting the name,
and the entry is a person, not a note on one sitting: the same file serves
every time the name is selected.

### The header

`names` is the field a person or a word needs, one name to a line. `episodes` is
the one optional field: the episode ids the slip opens in, one to a line, `nestor`
or `lotus-eaters`, the slugs in `src/content/ulysses/episodes.ts`. No list means
every episode, which is what a person who crosses the book wants, and what a word
the whole book uses wants. A place takes no `episodes`. A header field that is
neither `names` nor `episodes` fails, and so do an empty list, a single value
where a list belongs, and an episode the book does not have.

### The names

The selection matches a name when it is that name, a whole word of it, or a
contiguous run of its words. That is one rule, and it settles what a file may
put in its list.

- An honorific stays out: `Mr Deasy` would open the slip on every `Mr` in the
  book, and `Mrs` the same.
- A word of a name opens on its own, ordinary words included: `Buck` opens
  Mulligan's slip, and the deer of Oxen of the Sun are not his.
- One spelling is not the other: `Mac Cabe` and `MacCabe` are two names, because
  a space is not something the matcher crosses. Both are listed when the text
  writes both.
- The list cannot tell a name from a brand, a street, or another man of the same
  name. `episodes` is how a slip stays where the person is meant: the boy of the
  classroom lists `nestor`, and the ginger ale on the hoardings opens nothing.
- Where two senses fall in one episode, or the book never says the two are one
  person, the slip has to say so. The prose settles what the list cannot.
- Two entries may share a word only by leaving the bare word a miss: two entries
  would claim it, and the longer name opens the place.

A name the text uses as a place stays a place. The quay's prose says who
Rogerson was. He has no file here.

## Words

A word is one markdown file in `words/`, written by hand and committed, the way a
note is. The body is the slip: what the word is, what it means, and what the book
does with it where it appears. A name, a date, and a fact may be stated. Another
book's sentences may not be copied: not a commentary's, not a dictionary's, not
an edition's note. `npm run doc` does not write these files.

The header is the person's, the two fields above: `names` is the word that opens
the slip, and `episodes` is where it opens. A word that means one thing through
the book lists no episodes; a word that means one thing in one episode and
another in another lists both, and the prose says which is which. Chrysostomos is
the first of them: Mulligan's mouth in Telemachus, and one of the eight golds and
silvers of Circe.

A word and a person cannot share a name. One listed name belongs to one entry, so
a word and a person of the same spelling would claim one selection, and the check
fails. The prose settles what the list cannot: Pyrrhus in Nestor is the king of
the lesson, and the pier the boy says instead is not his.

These files are the words, and the folder is the only list of them. The page does
not open them as a list. A word is read by selecting it, and the entry serves
every time the word is selected in the episodes it lists.

## The files

```
places/<place>.md
people/<person>.md
words/<word>.md
assets/dublin-<board>.svg
```

Places, people and words live beside `notes/` and `text/`, one file each, bundled
at build. The name of the file is the id, and it is stable: `sara-goulding`, not
the spelling the selection happened to use. The folder is the inventory; this
document names no files.

A place file:

```
---
names:
  - Strasburg
  - Strasburg terrace
drawing: dublin-bay
x: 0.46
y: 0.68
---

A short terrace in Irishtown, off Strand Street. ...
```

`names`, `drawing`, `x`, and `y` are the header. A place that stands for
an episode's place adds one field, `episodePlace: The Strand`. The body is the
prose of the slip, after the map.

A person file:

```
---
names:
  - Cochrane
episodes:
  - nestor
---

Cochrane, one of Mr Deasy's boys. ...
```

The header is the two fields above. The body is the slip.

A word file is the same two fields, and the body is the note:

```
---
names:
  - Pyrrhus
episodes:
  - nestor
---

King Pyrrhus of Epirus, the general in Stephen's history lesson. ...
```

The drawing's viewBox is the board, recorded in the SVG. A pin is the place's
fraction of that box.

## What the page does

The passage is rendered as it is now. On selection end, the selected string is
tested against the names that are open in the episode the reader is in. A miss
leaves the selection. A hit opens the name tab in the side column and moves
focus to its heading.

On the bay, Proteus shows the terrace and the strand on the one sheet. The
strand's pin is the quieter one, labeled with the episode's place. In the
first sitting of Lotus Eaters, `John Rogerson` opens the quay on the city
sheet, and the prose says who he was. `Lime street` opens that street on the
same sheet, with the quay, Townsend street, and Westland row drawn around it.

No new route. The slip is not a page, and the hash does not change. The last
place and the theme stay the only things the page writes.

## Tests

- `Strasburg` matches the terrace. `Strasburg terrace` matches it. `burg` does
  not, and a string that is only the city in France matches nothing, because
  that city is not an entry.
- `Sally`, `Sara`, `Aunt Sara`, and `aunt Sally` match one person.
- A person listed for `nestor` opens there, and opens nothing in Lotus Eaters,
  where the name is also a ginger ale. A person with no list opens everywhere.
  A person listed for two episodes opens in both.
- A person listing an episode the book does not have fails. A place that lists
  `episodes` fails. An `episodes` header with no entry fails, and so does one
  written as a single value instead of a list. A header field that is neither
  `names` nor `episodes` fails, so a misspelt `episode:` cannot quietly open the
  person everywhere.
- `Pyrrhus` opens the word of Nestor, and opens nothing in Telemachus or Hades.
  `pier` opens nothing, because the pier of the lesson is not his. `Chrysostomos`
  opens in Telemachus and Circe, and nothing in Nestor.
- A word takes `names` and `episodes` and no other field, and a word with no list
  opens everywhere. A person and a word that list one name fail.
- The Pyrrhus slip draws no map: the note is the prose, and nothing else.
- Every episode has a slug, the slugs are unique, and an episode's section ids
  begin with its slug.
- `John Rogerson` and `Rogerson` match the quay, and no person. `John quay`
  matches nothing.
- `Lime` and `Lime street` match Lime street.
- A selection longer than the longest name matches nothing.
- A selection that two entries would claim matches nothing.
- A name listed twice, in one file or across two, fails.
- Two places with `episodePlace: The Strand` fail.
- A place without a position, or with a position outside its board, fails. A
  drawing without a viewBox fails.
- The terrace's position falls inside the bay board, and its pin falls inside
  that view. Lime street's position falls inside the city board, and its pin
  falls inside that view. Hume street's position falls inside the green board.
  Clonsilla's falls inside the canal board, and so does Dunphy's corner's.
  Dorset street's falls inside its own board. Berkeley road's falls inside its
  own, and O'Rourke's inside the Dorset street board. Brunswick street's falls
  inside the city board.
- The body parses with the note reader, and text is never treated as HTML.
- A `.md` file in `places/` or `people/` that does not parse fails. An empty
  folder is not an error: a book with no places yet still reads.
- A sitting with no match still renders, and no slip is present.
- The release that opens a match leaves it open, in the side column, on a tab
  beside Notes. Notes shows the exposition again. Escape closes the lookup
  and returns focus to the passage.

## Not this

The text is not linked. The note is not a map. The map is not a walk we invent
for him: the strand is the episode's place, the terrace is the house, and the
prose says he does not go. The map is not a scan of a 1904 sheet, and the
characters are not a page of their own. The words are not a glossary either: a
word gets a file when a selection needs it, and the file says what the book does
with the word, not what a dictionary holds. Paris and Eccles street wait until a
selection needs them. The Tower waits as a file; the bay already holds that
ground. Each one is a file, and a new drawing only when none of the sheets
holds the point.
