# Ulysses — the cut

**Status.** Ulysses opens in our own reader. Exposition and meditation wait.
Tick a box when a piece lands, and move the current-step line with it.

- [x] 0. Plan
- [x] 1. Text: one file per episode in `text/`
- [x] 2. Anchors: find each section's first words
- [ ] 3. Exposition — later, not in the reader yet
- [ ] 4. Meditation — later
- [x] 5. Reader: our own, for Joyce's works

## One sitting

A slice is one sitting: a passage on the page, with its exposition under it. The
target is 900 words: a section that fits it is one sitting, and a longer section is
divided equally at paragraph breaks. A section of 1,187 words becomes about 600 and
587, not 594 and 594 — the cut follows the content, not the count. A single
paragraph is kept whole up to twice the target, so it can push a sitting past it.
Where that even cut falls in the wrong place, the section names its later
sittings, and the equal cut is not used. Calypso does this: four sections, and
the sittings begin at the turns.

Three sections are deliberate exceptions, and each is a decision, not an accident:

| Episode | Section | One slice |
| --- | --- | --- |
| Wandering Rocks | the nineteen scenes | one vignette, kept whole |
| Circe | five movements | ~1,200 words, cut at the movement |
| Penelope | eight sentences | one sentence, however long |

A pass counts slices, so the number of sittings is known only once the text is in.
Eighteen episodes at two pages a sitting is a few hundred sittings: a year of one a
day, or a season of three or four.

## What divides itself

Joyce divides nothing. The sections are named in `episodes.ts` from what each
chapter does. Three of them have a shape of their own:

- **Wandering Rocks (10)** is nineteen scenes threaded by the viceroy's cavalcade.
  One vignette is one section and one sitting. A glimpse of the cavalcade stays in
  the scene it crosses. The last scene is the cavalcade itself.
- **Oxen of the Sun (14)** is nine months of gestation, and each month holds several
  prose styles. The month is the section. The later months name the turns of style,
  so a sitting does not mix two voices. The number of styles is not nine.
- **Penelope (18)** is eight sentences, the first eight paragraphs of the file, one
  of them the longest in the book. One sentence is one sitting.

Five chapters keep a rhythm inside those sections:

- **Aeolus (7)** — the headlines. Each is its own paragraph. A slice may begin at a
  headline, and the headline belongs to the slice.
- **Sirens (11)** — the overture is the opening fragments; the fragment breaks are
  the natural cuts inside it.
- **Cyclops (12)** — the narrator is interrupted by parodies. A parody stays in the
  section it interrupts.
- **Ithaca (17)** — a catechism. A sitting begins at a question, and the answer stays
  with it.
- **Scylla and Charybdis (9)** — one long argument. The sections are the librarian,
  the ghost, Mulligan, and fatherhood. A slice may follow a speaker's turn.

## Circe

Circe is the longest episode and a play with no acts. Five movements are proposed in
`episodes.ts`, in reading order: Mabbot Street, the masque (the trial and Bloomusalem,
still in the street), Bella Cohen's, Private Carr, and Rudy. They are ours. The
chandelier belongs to the end of Bella Cohen's, with Stephen's blow, not to the
entrance. The episode closes at night on Rudy. The scene breaks are to be found in
the text, and the titles may be renamed without touching the ids.

If five proves too coarse once the text is in, a movement splits into two sections and
nothing else changes: ids stay stable, and the slices only get shorter.

## Penelope

Penelope has eight sentences. In the 1922 text they are the first eight paragraphs
of `text/18-penelope.txt`, and a full stop ends only the fourth ("ashpit.") and the
eighth ("Yes."). The other six end on the paragraph break. A sentence cutter cannot
see them. The dateline, "Trieste-Zurich-Paris, 1914-1921.", is a ninth paragraph and
not a sentence.

One sentence is one sitting (`words: 0`). The pass counts eight. A sentence that is too
long for a phone is a window inside that sitting, cut later by hand at a turn of
thought. A slice does not begin mid-sentence. Raising `words` does not split these
sections: take the paragraph whole.

## Anchors

Each section's `anchor` is the opening of that section in the episode file. The
ingest searches for it. It begins a paragraph, and the first section of an episode
begins the file. The words are this printing's, not a Gabler line number.

## Text

One file per episode, `text/01-telemachus.txt` … `text/18-penelope.txt`. The text is
the 1922 Shakespeare and Company printing, from the Wikisource proofreading of that
edition (the scan indexed as "Ulysses, 1922"). Every page used was validated there.
Errors of the printing are kept. The proofreaders' suggested corrections are not.

A blank line is a paragraph break, and that break is the cut. A line break inside a
paragraph is verse, or a Circe speech-prefix, and it stays. The book numerals I, II
and III are not in the files. Each Aeolus headline is its own paragraph, including
the two that share a line-break in the transcription, "LOST CAUSES" and "NOBLE
MARQUESS MENTIONED". Ithaca's last answer, the large point, is transcribed ∎.

`cutParagraphs` reads a blank line as a paragraph break, and cuts a section as a whole:
one sitting up to the target, then equal sittings above it, at the paragraph boundaries
that make them most even. A paragraph more than twice the target is cut at sentence ends
first, so a section that arrives as one block can still be divided. An episode with no
paragraph breaks and no sentence ends falls back to one long slice — which is the signal
that the ingest needs a different cut for that episode.

## Open questions

1. Is the exposition one text per slice, or two — an exposition and a meditation kept
   apart? This plan assumes two, so the reader can offer text, text with exposition, or
   the meditation alone.
2. Does the exposition quote the passage it comments on, or does it rely on the text
   column beside it?
3. 1922 text only, or a corrected text with line numbers? The anchors are cheaper with
   line numbers and the readings are better in a corrected text; the rights are simplest
   with 1922.
4. Are the section titles the exposition's own, or do they stay neutral ("Section 3") so
   that no reading is imposed by the table of contents?

## Order

The checklist at the top is the tracker. Exposition and meditation are still to
be written, one episode at a time, and they are not required for a sitting to
open. The reader is our own, for Joyce's works. Ulysses is the first work on
the shelf. An unfinished exposition does not go into a release.
