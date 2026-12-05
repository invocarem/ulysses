# Places and people

**Status.** A known name, selected in the passage, opens a slip.
The first place is Strasburg terrace. The first person is Aunt Sally. The bay
does not hold the walk in Lotus Eaters, so Sir John Rogerson's quay and Lime
street are places in this same spec, on a second drawing.

Two lookups share one gesture. The reader selects a word in the passage. If
that word is a place, a map shows where it is. If it is a person, a short entry
says who they are. The files in `people/` are the characters. The drawings are
the map. Both are read from the word. The 1922 text is not marked up to make
this happen: the files in `text/` stay the printing, and the match is a list
we write.

This is the same rule as a note. The exposition sits beside the passage and
does not rewrite it. A place and a person sit on the word the reader chose, and
do not rewrite it either.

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

A place and a person use the same slip. A place shows the map and then the
prose. A person shows the prose. A place whose drawing does not contain it
shows the prose alone.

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
Townsend street, and Westland row. Those four are drawn, so the turn inland
can be seen. The quay and Lime street are entries. Townsend street and
Westland row are on the sheet for the sake of that turn; each becomes a file
when a selection needs it, and the sheet is already large enough.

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

A person is one markdown file, written by hand and committed, the way a note
is. The body uses the markdown in `docs/notes.md`: paragraphs, lists, tables,
and the three inline marks. Nothing in the file is HTML. The same reader
parses it.

The body is ours. It says who the person is in the book, and, where the life
behind them is a fact, who that was. A date, a street, and a relation may be
stated. Another book's sentences may not be copied: not Gilbert, not a
commentator's note, not an index entry. `npm run doc` does not write these
files.

These files are the characters. The page does not open them as a list. A
character is read by selecting the name.

A person may name the episodes the slip opens in: `episodes:`, one id to a line,
`nestor` or `lotus-eaters`. The ids are the book's own, the slugs in
`src/content/ulysses/episodes.ts`. A person with no list opens in every episode,
which is what the ones who cross the book do. The list is the file's own scope,
not a filter the reader sets, and a place takes no list at all.

A name the text uses as a place stays a place. The quay's prose says who
Rogerson was. He has no file here.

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

### Maud Gonne

| | |
| --- | --- |
| Names | `Maud Gonne` |
| In the book | Bloom remembers her letter about taking the soldiers off O'Connell Street at night, *disgrace to our Irish capital*; Stephen hears her name in Kevin Egan's Paris talk |
| In the life | Born 1866 in Surrey; founded Inghinidhe na hÉireann in 1900; married John MacBride in 1903; died 1953 |

### M'Coy

| | |
| --- | --- |
| Names | `M'Coy`, `C. P. M'Coy` |
| In the book | The acquaintance Bloom meets in Lotus Eaters, who asks to be put down for Dignam's funeral; the name comes back in Hades and Lestrygonians |

Both are read in Lotus Eaters. M'Coy has no life to state beyond the book: his
slip carries the initials and the talk.

### Bob Doran

| | |
| --- | --- |
| Names | `Bob Doran` |
| In the book | M'Coy's companion on a bend in Lotus Eaters; the bottle shoulders in Lestrygonians; the drunk who weeps for Dignam in Cyclops; the barstool in Circe |
| In Dubliners | The lodger of *The Boarding House*, manoeuvred into marrying Polly Mooney by her mother |

Bob Doran is the one person here who is Joyce's already: he comes from
Dubliners, and Ulysses takes him as it finds him.

### Red Murray

| | |
| --- | --- |
| Names | `Red Murray` |
| In the book | The Freeman's Journal man with the long shears: he cuts Keyes's advertisement out and points out Brayden in Aeolus; one of the crowd in Circe |

### Cochrane

| | |
| --- | --- |
| Names | `Cochrane` |
| Episodes | `nestor` |
| In the book | One of Mr Deasy's boys at the school in Dalkey, in the classroom in Nestor: he gives Tarentum for the city that sent for Pyrrhus, and 279 B.C. for the date, and cannot give the place, which Stephen finds in the gorescarred book, Asculum; he carries the answer to its end, *Another victory like that and we are done for*; he gives the riddle up; Stephen calls across the playfield that Cochrane and Halliday are on the same side |

Cochrane is the first the catechism reaches. With Armstrong, Comyn and Talbot he
is one of the four boys of the classroom in this spec, and the book gives him no
life outside the classroom and the field, so the slip carries those two.

The word is also half a bottler's name — Cantrell and Cochrane's ginger ale, on
the hoardings in Lotus Eaters and in the mirror of Sirens. The file lists
`nestor`, so the boy opens there and the hoarding opens nothing.

### Armstrong

| | |
| --- | --- |
| Names | `Armstrong` |
| Episodes | `nestor` |
| In the book | One of Mr Deasy's boys in the classroom in Nestor: he has no end of Pyrrhus — *End of Pyrrhus, sir?* — and makes the pun *Pyrrhus, a pier*; the figrolls in his satchel; the welloff people on Vico Road, Dalkey, whose eldest son is in the navy; his pier is *Kingstown pier*, and Stephen's *a disappointed bridge* |

Armstrong is the boy of the figrolls and the pun. The address and the brother in
the navy are the book's, and there is no life outside it to state.

The word is also in Oxen of the Sun, *All off for a buster, armstrong, hollering
down the street*, among the drunken students, and that is not the boy. The file
lists `nestor`, so the word opens nothing there.

### Comyn

| | |
| --- | --- |
| Names | `Comyn` |
| Episodes | `nestor` |
| In the book | One of Mr Deasy's boys: *I know, sir. Ask me, sir*; he asks how a pier can be a disappointed bridge, *a bridge is across a river*, and Stephen does not answer; he gives *Weep no more* for Talbot's recital of Lycidas |

Comyn is the boy who would be asked, and who catches the bridge. Nothing
outside the classroom is recorded of him.

### Talbot

| | |
| --- | --- |
| Names | `Talbot` |
| Episodes | `nestor` |
| In the book | One of Mr Deasy's boys: he recites Lycidas at Stephen's word, *Go on then, Talbot*, a swarthy boy with the book propped under the breastwork of his satchel; he repeats *Through the dear might of Him that walked the waves* until Stephen says *Turn over*, and then slides his closed book into the satchel |

Talbot is the boy who reads the poem out. The word is a street, a place, a
surname and a title elsewhere in the book — Talbot street in Circe, Talbot Place
in Eumaeus, Florry Talbot in Circe, lord Talbot de Malahide in Wandering Rocks
and Oxen — and the file lists `nestor`, so none of those opens this boy.

### Daniel O'Connell

| | |
| --- | --- |
| Names | `O'Connell`, `Daniel O'Connell`, `Liberator` |
| Episodes | `nestor`, `hades`, `circe` |
| In the book | Mr Deasy's three generations since his time; the carriage in Hades passes under *the hugecloaked Liberator's form*, and Bloom takes the caretaker for a descendant; the duels in Circe set *Smith O'Brien against Daniel O'Connell* |
| In the life | Daniel O'Connell (1775–1847), called the Liberator for Catholic Emancipation in 1829, led the campaign to repeal the union; buried at Glasnevin; the street and the bridge carry his name |

The man is one sense of the name and not the only one. John O'Connell is the
caretaker of Glasnevin, who shakes the mourners' hands in silence; O'Connell
Fitzsimon is a chieftain of the mock-heroic list in Cyclops; O'Connell street
and O'Connell bridge are the place, and they wait for a place file. The three
episodes listed are the ones where the man is meant, so a selection in Aeolus
or Lestrygonians, where the street and the bridge are, opens nothing.

When the street becomes a place, `O'Connell` alone will open neither slip,
because two entries would claim it, and `O'Connell street` will open the place.
That is the rule already written: a selection two entries would claim is a miss.

### Mr Deasy

| | |
| --- | --- |
| Names | `Deasy`, `Garrett Deasy` |
| Episodes | `nestor`, `proteus`, `aeolus`, `scylla-and-charybdis`, `circe` |
| In the book | The master of the school at Dalkey: the little financial settlement, *Money is power*, *I paid my way*, the three generations since O'Connell's time, the letter on the foot and mouth disease, and *England is in the hands of the jews* against Stephen's nightmare; the letter carried in Aeolus, *Dan Deasy's ducats* in Scylla, the rider in Circe |

The honorific is not one of his names. Every word of a listed name can be
selected on its own — `sir` opens the quay — so `Mr Deasy` would open this slip
on every `Mr` in the book. `Deasy` opens it, and the heading is
`Garrett Deasy`. The *Dominic Deasy* of the song on the strand in Proteus is not
the master, and the word opens this slip there too; the letter in Stephen's
pocket is his.

## The files

```
places/strasburg-terrace.md
places/sandymount-strand.md
places/sir-john-rogersons-quay.md
places/lime-street.md
people/sara-goulding.md
people/maud-gonne.md
people/mcoy.md
people/bob-doran.md
people/red-murray.md
people/cochrane.md
people/armstrong.md
people/comyn.md
people/talbot.md
people/daniel-oconnell.md
people/garrett-deasy.md
assets/dublin-bay.svg
assets/dublin-city.svg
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

`names` is the field a person needs. `episodes` is the one optional field: the
episode ids the slip opens in, `telemachus` or `nestor`, one to a line. Without
it the person opens in every episode. A place takes no `episodes`. The body is
the slip.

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
  falls inside that view.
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
characters are not a page of their own. Paris and Eccles street wait until a
selection needs them. The Tower waits as a file; the bay already holds that
ground. Each one is a file, and a new drawing only when none of the sheets
holds the point.
