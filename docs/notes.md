# Notes, sitting by sitting

A note is the exposition of one sitting: where the passage stands, what it does,
and what it hands to the next. It is written in our words, for the reader who
has the passage on the page. This is the exposition `PLAN.md` waits for; the
meditation, if it is kept as a second text, is not this file.

## One note for one sitting

A sitting is one slice. `calypso-1:1` is the first sitting of Calypso's first
section, and a note belongs to exactly that sitting.

A sitting may have no note. The absence is not an error: the exposition is
written one sitting at a time, and a sitting without a note still opens and
reads. The page says nothing about the missing note — no placeholder, no empty
column.

The note does not repeat the passage. It may quote a phrase, but the text is
beside it. The beat's line is the one phrase copied whole, and the note turns
away from it at once. Facts — the hour, the place, the technique — may be
stated. Gilbert's prose may not be copied, and no section title is presented as
Joyce's.

## The filename is the binding key

Notes live in `notes/`, one markdown file per sitting, bundled at build like
`text/`. The name is the episode number, the section id, and the sitting number,
joined the way the text files are named:

```
notes/04-calypso-1.1.md
```

| Part | Meaning |
| --- | --- |
| `04` | the episode number, as in `text/04-calypso.txt` |
| `calypso-1` | the section id from `episodes.ts` |
| `1` | the sitting inside that section, from 1 |

A colon is not a filename character, so the colon in the sitting id becomes the
dot before the sitting number.

| Sitting id | File |
| --- | --- |
| `calypso-1:1` | `notes/04-calypso-1.1.md` |
| `calypso-3:4` | `notes/04-calypso-3.4.md` |
| `scylla-and-charybdis-4:3` | `notes/09-scylla-and-charybdis-4.3.md` |
| `wandering-rocks-19:1` | `notes/10-wandering-rocks-19.1.md` |
| `penelope-VIII:1` | `notes/18-penelope-VIII.1.md` |

The name is computed from the sitting, not typed by hand: the app builds the
file the sitting names, and the writer gives the note that name. A section id
stays stable, but renumbering a section's sittings — by changing its `words`
target, or by adding a `breaks` entry — moves the sittings, and the notes must
be renamed with them. A note whose name matches no sitting is an error, and a
test fails on it, so a rename cannot silently orphan a note.

## The file

Plain UTF-8 markdown. An optional header, then the note:

```
---
title: A sample note
span: From "the sitting's first words" to "its last words"
beats: ["the line that opens the sitting", "the line that opens the turn"]
---

**The line that opens the sitting.** The note reads that turn.

**The line that opens the turn.** The note reads that turn to the next mark.
```

`title` is shown above the note. `span` is the sitting's first and last words,
shown in italics under the title: it says where the note begins and ends.
`beats` is a JSON array of exact phrases, in reading order. Each phrase is the
line that opens a turn, copied from within one paragraph of the sitting. Each
one opens a paragraph of the note; the reader marks the phrase in the passage
with its number and puts the same number on the note paragraph that opens with
it, so the note can be traced to the text. A beat that is not in the sitting,
or a note paragraph that does not open with its beat, fails a test. A malformed
`beats` line is no beats. The header is fenced by `---` at the top of the file,
as in the Lectio notes.

## What the body may use

The markdown is small on purpose. It reads:

- paragraphs, separated by a blank line;
- bullet lists (`- `) and numbered lists (`1. `), nested by indentation;
- pipe tables, the first row the header, `:---`, `---:`, `:---:` for alignment,
  and `\|` for a pipe inside a cell;
- `*emphasis*`, `**strong**`, and `` `code` ``;
- a backslash before a mark that would otherwise close it.

Nothing else is markdown. A `#` line is not a heading: the Lectio notes open
with a bold sentence instead, and so do these. A link stays text. HTML is never
read as HTML — the note is inserted as text, so no tag or script comes onto the
page with it.

## What a note says

The note is written for the sitting, not for the section and not for the
episode. Four things, in the note's own order:

1. **Where the sitting stands.** What the reader has just read, and what this
   passage is doing after it. Name the turn the section takes, if it takes one.
2. **What happens in the passage.** The movement, not a paraphrase: the
   question asked, the thing seen, the voice that takes over.
3. **The words and images the passage turns on.** A phrase, a repetition, a
   table of the few words that carry the sitting. A table is for a set of
   words, not for a summary.
4. **What it hands on.** The question or image the next sitting picks up.

A summary for a first read and a commentary for a second are the same note at
different depths. The sitting decides the length; a short sitting does not need
a long note.

The note is written first, and its rungs are the beats. A beat is a turn: the
sentences that are one happening, grouped. A rung is the paragraph that reads
one turn, from its first word to the next rung. The Lectio notes take the rungs
from the office, which lines the psalm into sung lines; `the rungs of the two
ways` is that table. A prose sitting has no such lining, so its rungs are read
from the turns. The word count cuts the sitting, as `docs/cut.md` describes,
and it does not choose them. A clause inside the previous movement is not a
rung, and two rungs do not split one happening. The count follows the turns: a
short sitting may have two. Beats are not spaced through the words. Even
spacing would make each paragraph retell whatever stretch falls between two
marks, and the turns are not evenly spaced.

The rungs are the note's; the words are the passage's. For each rung, take the
line that opens its turn, exactly, from within one paragraph of the sitting,
and set that line at the front of the paragraph. It is the one place the
passage is copied whole into the note. The sentences after it are the note's
own: the passage's clause is not continued, and its words are not spliced into
the note's sentence. List the phrases in `beats` in the order the paragraphs
already have. The lines between beats stay in the passage. A table of words is
not a beat. The hand-on comes last and has no beat. The first words of the
beat's paragraph are the beat's words; that is what lets the reader's eye go
from the mark in the passage to the paragraph in the note.

## Where the note appears

Wide screens read in two columns: the passage on the left, the note on the
right. The page widens to hold both, but the passage keeps its 40rem measure;
the note takes about 30rem, with a 3rem gap. The note begins level with the
passage, and the whole page scrolls as one — the note is not a panel with its
own scroll. A small "Notes" label heads the column, and the note's own title,
when it has one, follows.

A beat is a dotted underline in the passage with its number, and the same
number opens the note paragraph that reads it. The numbers are the trace
between the two columns; the words of the passage are not changed.

Below about 76rem there is not room for both measures, so the page is one
column: the passage first, the note under it. The note is open, part of the
page; there is no button to press. The sitting is still the passage, and the
note follows it.

In print the page is one column, passage then note, and the note is open. There
is nothing to press on paper.

## Reading, not writing

The reader reads the notes. It does not create, edit, or delete them: no
textarea, no save, no folder picker. A note is written in an editor and
committed with the text. This keeps the app's only writes to the browser — the
last place and the theme — and keeps the notes in the repository, where they
can be reviewed like the episodes. The notes are written, not generated:
`npm run doc` rebuilds `docs/cut.md` and does not touch `notes/`.

## Tests

- Every `.md` file in `notes/` parses, and its name binds to a sitting that
  exists. An orphan note fails.
- A note's beats are exact phrases of its sitting, in order, and each one opens
  a note paragraph. A beat that is missing from the sitting, or a paragraph that
  does not open with its beat, fails. The test checks the trace. It does not
  judge whether a phrase is a turn, and it does not see a beat that spans a
  paragraph break: the page marks a beat within one paragraph, so such a beat
  draws no mark.
- The markdown reader parses paragraphs, lists, tables, and the inline marks,
  and never treats text as HTML.
- A sitting with no note still renders, and the notes region is absent.

Coverage is not a test: a sitting without a note is unfinished exposition, not
a broken page.
