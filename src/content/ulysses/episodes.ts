import type { Book, Episode, SectionPlan } from "./types";

/**
 * The eighteen episodes, and how each one is cut for exposition.
 *
 * Hours, places and techniques follow Gilbert's schema (James Joyce's Ulysses,
 * 1930). They are facts and may be stated; Gilbert's prose may not be copied.
 * Organ, art, colour and symbol are left out until they can be filled from the
 * same table and checked against the text. The hours are the schema's clock,
 * not the reader's.
 *
 * The sections are ours. Joyce divides nothing: where an episode has an
 * architecture of its own it is named in the note, and the section titles are
 * working titles.
 */

function part(
  slug: string,
  n: string,
  title: string,
  words: number,
  extra: Partial<SectionPlan> = {},
): SectionPlan {
  return { id: `${slug}-${n}`, n, title, words, ...extra };
}

/** An episode with no internal architecture: one section, cut into runs. */
function whole(
  slug: string,
  words: number,
  extra: Partial<SectionPlan> = {},
): SectionPlan[] {
  return [{ id: slug, n: "", title: "", words, ...extra }];
}

export const books: Book[] = [
  { id: "i", roman: "I", title: "The Telemachia", from: 1, to: 3 },
  { id: "ii", roman: "II", title: "The Odyssey", from: 4, to: 15 },
  { id: "iii", roman: "III", title: "The Nostos", from: 16, to: 18 },
];

export const episodes: Episode[] = [
  {
    number: 1,
    book: "i",
    title: "Telemachus",
    hour: "8.00 a.m.",
    place: "The Tower",
    technique: "Narrative (young)",
    sections: [
      part("telemachus", "1", "The tower", 1000, {
        anchor: "the stairhead, the bowl of lather, the mirror and the sea",
      }),
      part("telemachus", "2", "The milkwoman", 1000, {
        anchor: "the old woman at the door with the milk",
      }),
      part("telemachus", "3", "The key", 1000, {
        anchor: "Haines, the key, Stephen's grievance, the walk to the sea",
      }),
    ],
  },
  {
    number: 2,
    book: "i",
    title: "Nestor",
    hour: "10.00 a.m.",
    place: "The School",
    technique: "Catechism (personal)",
    sections: [
      part("nestor", "1", "The classroom", 1000, {
        anchor: "the boys at their history lesson, Pyrrhus, the riddle",
      }),
      part("nestor", "2", "Deasy's office", 1000, {
        anchor: "the headmaster's letter, the hoof and mouth, 'history is a nightmare', the coins on the way out",
      }),
    ],
  },
  {
    number: 3,
    book: "i",
    title: "Proteus",
    hour: "11.00 a.m.",
    place: "The Strand",
    technique: "Monologue (male)",
    sections: [
      part("proteus", "1", "Ineluctable modality", 900, {
        anchor: "'ineluctable modality of the visible', the eyes shut, the navel and the midwife",
      }),
      part("proteus", "2", "Paris", 900, {
        anchor: "Kevin Egan and the thought of Paris",
      }),
      part("proteus", "3", "The cocklepickers", 900, {
        anchor: "the dog and the two women gathering cockles",
      }),
      part("proteus", "4", "The ship", 900, {
        anchor: "the rock, the poem, then the silent ship",
      }),
    ],
    note: "One monologue that moves with the walk. The navel is with the opening. Cut at the turns of thought, not at paragraphs.",
  },
  {
    number: 4,
    book: "ii",
    title: "Calypso",
    hour: "8.00 a.m.",
    place: "The House",
    technique: "Narrative (mature)",
    sections: [
      part("calypso", "1", "The kitchen", 900, {
        anchor: "the kidney, the cat, breakfast started",
      }),
      part("calypso", "2", "The shop", 900, {
        anchor: "Dlugacz's, the nextdoor girl, Agendath Netaim",
      }),
      part("calypso", "3", "Molly", 900, {
        anchor: "the tray, Boylan's letter, Milly's letter",
      }),
      part("calypso", "4", "The outhouse", 900, {
        anchor: "the jakes, the newspaper, the smell of the morning",
      }),
    ],
  },
  {
    number: 5,
    book: "ii",
    title: "Lotus Eaters",
    hour: "10.00 a.m.",
    place: "The Bath",
    technique: "Narcissism",
    sections: [
      part("lotus-eaters", "1", "The letter", 900, {
        anchor: "the post office, Martha's letter, Henry Flower",
      }),
      part("lotus-eaters", "2", "The church", 900, {
        anchor: "All Hallows, the priest, the body and the blood",
      }),
      part("lotus-eaters", "3", "The chemist", 900, {
        anchor: "Sweny's, the lemon soap",
      }),
      part("lotus-eaters", "4", "The bath", 900, {
        anchor: "the bath he foresees, the body reclined in the water",
        note: "The bath is the closing image, and Bloom only foresees it. The section is short.",
      }),
    ],
  },
  {
    number: 6,
    book: "ii",
    title: "Hades",
    hour: "11.00 a.m.",
    place: "The Graveyard",
    technique: "Incubism",
    sections: [
      part("hades", "1", "The carriage", 1000, {
        anchor: "the carriage to Glasnevin, the talk, the thought of Rudy",
      }),
      part("hades", "2", "The burial", 1000, {
        anchor: "the graveside, the priest, the coffin, the man in the macintosh",
      }),
      part("hades", "3", "The graves", 1000, {
        anchor: "the cemetery walk, the graves, the dead",
      }),
    ],
  },
  {
    number: 7,
    book: "ii",
    title: "Aeolus",
    hour: "12.00 noon",
    place: "The Newspaper office",
    technique: "Enthymemic",
    sections: whole("aeolus", 900, {
      anchor: "the first headline, 'IN THE HEART OF THE HIBERNIAN METROPOLIS'",
      note: "Sixty-three headlines. A slice may begin at a headline, and the headline belongs to the slice.",
    }),
  },
  {
    number: 8,
    book: "ii",
    title: "Lestrygonians",
    hour: "1.00 p.m.",
    place: "The Restaurant",
    technique: "Peristaltic",
    sections: whole("lestrygonians", 900, {
      anchor: "'Pineapple rock, lemon platt, butter scotch', the walk and the pub",
      note: "The food is the argument. A slice may follow the food and the walking.",
    }),
  },
  {
    number: 9,
    book: "ii",
    title: "Scylla and Charybdis",
    hour: "2.00 p.m.",
    place: "The Library",
    technique: "Dialectic",
    sections: whole("scylla-and-charybdis", 900, {
      anchor: "the quaker librarian, the Shakespeare talk in the library",
      note: "One long argument. A slice may follow a speaker's turn.",
    }),
  },
  {
    number: 10,
    book: "ii",
    title: "Wandering Rocks",
    hour: "3.00 p.m.",
    place: "The Streets",
    technique: "Labyrinth",
    sections: [
      part("wandering-rocks", "1", "The nineteen scenes", 300, {
        slices: 19,
        anchor: "Conmee in his new brown habit, then the viceroy's cavalcade",
        note: "Nineteen short scenes threaded by the viceroy's cavalcade. One vignette is one sitting.",
      }),
    ],
  },
  {
    number: 11,
    book: "ii",
    title: "Sirens",
    hour: "4.00 p.m.",
    place: "The Concert room",
    technique: "Fuga per canonem",
    sections: whole("sirens", 700, {
      anchor: "'Bronze by gold', the concert room and the bar",
      note: "Opens in some sixty fragments. The fragment breaks are the natural cuts.",
    }),
  },
  {
    number: 12,
    book: "ii",
    title: "Cyclops",
    hour: "5.00 p.m.",
    place: "The Pub",
    technique: "Gigantism",
    sections: whole("cyclops", 900, {
      anchor: "the pub, the citizen, the nameless narrator",
      note: "The narrator is interrupted by parodies. An interpolation can stand as its own slice.",
    }),
  },
  {
    number: 13,
    book: "ii",
    title: "Nausicaa",
    hour: "8.00 p.m.",
    place: "The Rocks",
    technique: "Tumescence, detumescence",
    sections: whole("nausicaa", 900, {
      anchor: "the summer evening on the strand, Gerty and the fireworks",
      note: "The register turns from sentiment to the plain body. The turn is the cut.",
    }),
  },
  {
    number: 14,
    book: "ii",
    title: "Oxen of the Sun",
    hour: "10.00 p.m.",
    place: "The Hospital",
    technique: "Embryonic development",
    sections: [
      part("oxen-of-the-sun", "1", "The nine months", 900, {
        anchor: "'Deshil Holles Eamus', the hospital, the nine months",
        note: "Nine months of gestation, and each month holds several prose styles. The month is the section. A slice should not straddle two styles.",
      }),
    ],
  },
  {
    number: 15,
    book: "ii",
    title: "Circe",
    hour: "12.00 midnight",
    place: "The Brothel",
    technique: "Hallucination",
    sections: [
      part("circe", "1", "Mabbot Street", 1200, {
        anchor: "the entrance to Nighttown, Stephen and Lynch, Bloom arriving",
      }),
      part("circe", "2", "The masque", 1200, {
        anchor: "the street hallucinations, the trial, Bloomusalem",
      }),
      part("circe", "3", "Bella Cohen's", 1200, {
        anchor: "the brothel, Bello, Stephen's mother, the chandelier",
      }),
      part("circe", "4", "Private Carr", 1200, {
        anchor: "the soldiers, the blow, Stephen on the ground",
      }),
      part("circe", "5", "Rudy", 1200, {
        anchor: "Bloom standing over Stephen, the vision of Rudy",
      }),
    ],
    note: "A play with no acts, and the longest episode. The five movements follow the night: the street, the masque, the brothel, the soldiers, Rudy. The chandelier is Stephen's blow near the exit from Bella's. The close is still night. The movements are proposed here, not printed there, and the titles are working titles.",
  },
  {
    number: 16,
    book: "iii",
    title: "Eumaeus",
    hour: "1.00 a.m.",
    place: "The Shelter",
    technique: "Narrative (old)",
    sections: whole("eumaeus", 900, {
      anchor: "the cabman's shelter, the sailor and the tale he tells",
      note: "The prose is tired on purpose. A slice may follow one telling.",
    }),
  },
  {
    number: 17,
    book: "iii",
    title: "Ithaca",
    hour: "2.00 a.m.",
    place: "The House",
    technique: "Catechism (impersonal)",
    sections: whole("ithaca", 800, {
      anchor: "the catechism, 'What parallel courses did Bloom and Stephen follow returning?'",
      note: "A catechism. A slice should begin at a question.",
    }),
  },
  {
    number: 18,
    book: "iii",
    title: "Penelope",
    hour: "∞",
    place: "The Bed",
    technique: "Monologue (female)",
    sections: [
      part("penelope", "I", "Sentence I", 0, { anchor: "the first sentence" }),
      part("penelope", "II", "Sentence II", 0, { anchor: "the second sentence" }),
      part("penelope", "III", "Sentence III", 0, { anchor: "the third sentence" }),
      part("penelope", "IV", "Sentence IV", 0, { anchor: "the fourth sentence" }),
      part("penelope", "V", "Sentence V", 0, { anchor: "the fifth sentence" }),
      part("penelope", "VI", "Sentence VI", 0, { anchor: "the sixth sentence" }),
      part("penelope", "VII", "Sentence VII", 0, { anchor: "the seventh sentence" }),
      part("penelope", "VIII", "Sentence VIII", 0, { anchor: "the eighth and last sentence" }),
    ],
    note: "Eight sentences and no punctuation, one of them the longest in the book. The schema's hour is infinity. One sentence is one sitting, and the pass counts eight. A sentence too long for a phone is a window inside that sitting, cut by hand at a turn of thought. A slice does not begin mid-sentence.",
  },
];
