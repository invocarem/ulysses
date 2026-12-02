# Ulysses — the cut

**Status.** The eighteen episodes are planned; no text is in the folder yet. Tick a
box when a piece lands, and move the current-step line with it.

- [x] 0. Plan
- [ ] 1. Text: one file per episode in `text/`
- [ ] 2. Anchors: find each section's first words
- [ ] 3. Exposition
- [ ] 4. Meditation
- [ ] 5. Register the work in the reader
- [ ] 6. Fork

## One sitting

A slice is one sitting: a passage on the page, with its exposition under it. Between
900 and 1,200 words — about two pages of the 1922 setting — is the ordinary size.
Three cases sit outside it, and each is a decision, not an accident:

| Episode | Section | One slice |
| --- | --- | --- |
| Wandering Rocks | the nineteen scenes | ~300 words: one vignette |
| Circe | five movements | ~1,200 words, cut at the movement |
| Penelope | eight sentences | one sentence, however long |

A pass counts slices, so the number of sittings is known only once the text is in.
Eighteen episodes at two pages a sitting is a few hundred sittings: a year of one a
day, or a season of three or four.

## What divides itself

Joyce divides nothing. Three episodes have an architecture that the exposition can
lean on, and the rest are cut at paragraph breaks:

- **Wandering Rocks (10)** is nineteen short scenes threaded by the viceroy's
  cavalcade. One vignette is one sitting, and the interpolation of the cavalcade is
  part of the scene it crosses.
- **Oxen of the Sun (14)** is nine months of gestation, and each month holds several
  prose styles. The month is the section to lean on. A slice must not straddle two
  styles, or the exposition has to explain two voices at once. The number of styles
  is not nine.
- **Penelope (18)** is eight sentences and no punctuation, one of them the longest in
  the book. One sentence is one sitting.

Five set pieces have a rhythm worth following without a printed division:

- **Aeolus (7)** — sixty-three headlines. A slice may begin at a headline, and the
  headline belongs to the slice.
- **Sirens (11)** — the episode opens in some sixty fragments; the fragment breaks are
  the natural cuts.
- **Cyclops (12)** — the narrator is interrupted by parodies; an interpolation can
  stand as its own slice.
- **Ithaca (17)** — a catechism: a slice should begin at a question.
- **Scylla and Charybdis (9)** — one long argument: a slice may follow a speaker's turn.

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

Penelope has eight sentences and no punctuation, so a paragraph cutter cannot see it.
`cutSentences` can: a full stop followed by a space is a boundary, and a stop inside a
number, after a title ("Mr.", "3.50"), or inside an ellipsis ("...") is not a cut.

One sentence is one sitting (`words: 0`). The pass counts eight. A sentence that is too
long for a phone is a window inside that sitting, cut later by hand at a turn of
thought. A slice does not begin mid-sentence. Raising `words` does not split these
sections: a Penelope sentence has no internal full stop, so the paragraph cutter gives
it back whole.

## Anchors

Each section carries an `anchor`: how the ingest finds its start in the episode text.
An anchor describes the passage; it is not a quotation to trust. Two anchor styles are
worth keeping apart:

- **first words** — the opening of the episode or of a movement;
- **episode.line** — a Gabler citation such as `15.105`, stable across printings, if
  the text that is copied is numbered that way.

## Text

One file per episode, `text/01-telemachus.txt` … `text/18-penelope.txt`, from the 1922
Shakespeare and Company text. Keep the paragraph breaks: they are the cut. Keep the
headlines of Aeolus as their own lines.

`cutParagraphs` reads a blank line as a paragraph break. An episode that arrives as one
block falls back to sentence cuts inside a paragraph more than twice the target, and an
episode with no paragraph breaks at all falls back to one long slice — which is the
signal that the ingest needs a different cut for that episode.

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

The checklist at the top is the tracker. Do the steps in that order. One episode end to
end is worth more than eighteen started: Telemachus in full — text, anchors, exposition,
meditation — proves the shape before the rest is written.

The fork waits until an episode opens in the reader and a test covers the cut. An
unfinished exposition does not go into a release.
