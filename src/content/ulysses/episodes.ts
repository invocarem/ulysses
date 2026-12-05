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

export const books: Book[] = [
  { id: "i", roman: "I", title: "The Telemachia", from: 1, to: 3 },
  { id: "ii", roman: "II", title: "The Odyssey", from: 4, to: 15 },
  { id: "iii", roman: "III", title: "The Nostos", from: 16, to: 18 },
];

export const episodes: Episode[] = [
  {
    number: 1,
    slug: "telemachus",
    book: "i",
    title: "Telemachus",
    hour: "8.00 a.m.",
    place: "The Tower",
    technique: "Narrative (young)",
    sections: [
      part("telemachus", "1", "The tower", 1000, {
        anchor: "Stately, plump Buck Mulligan came from the stairhead",
      }),
      part("telemachus", "2", "The milkwoman", 1000, {
        anchor: "An old woman came forward and stood by Stephen’s elbow.",
      }),
      part("telemachus", "3", "The key", 1000, {
        anchor: "She curtseyed and went out",
      }),
    ],
  },
  {
    number: 2,
    slug: "nestor",
    book: "i",
    title: "Nestor",
    hour: "10.00 a.m.",
    place: "The School",
    technique: "Catechism (personal)",
    sections: [
      part("nestor", "1", "The classroom", 1000, {
        anchor: "—You, Cochrane, what city sent for him?",
      }),
      part("nestor", "2", "Deasy's office", 1000, {
        anchor: "—Will you wait in my study for a moment",
      }),
    ],
  },
  {
    number: 3,
    slug: "proteus",
    book: "i",
    title: "Proteus",
    hour: "11.00 a.m.",
    place: "The Strand",
    technique: "Monologue (male)",
    sections: [
      part("proteus", "1", "Ineluctable modality", 900, {
        anchor: "Ineluctable modality of the visible",
      }),
      part("proteus", "2", "Paris", 900, {
        anchor: "Paris rawly waking, crude sunlight",
      }),
      part("proteus", "3", "The cocklepickers", 900, {
        anchor: "Cocklepickers. They waded a little way",
      }),
      part("proteus", "4", "The ship", 900, {
        anchor: "A side-eye at my Hamlet hat",
      }),
    ],
    note: "One monologue that moves with the walk. The navel is with the opening. Cut at the turns of thought, not at paragraphs.",
  },
  {
    number: 4,
    slug: "calypso",
    book: "ii",
    title: "Calypso",
    hour: "8.00 a.m.",
    place: "The House",
    technique: "Narrative (mature)",
    note: "Four sections: the kitchen, the shop, Molly, and the outhouse. The sittings begin at the turns. Her answer stays with the question. The shop's first sitting runs through the purchase. Molly is four sittings: the letters and the tray, the book through the burnt kidney, Milly's letter, and what the letter does to him.",
    sections: [
      part("calypso", "1", "The kitchen", 900, {
        anchor: "Mr Leopold Bloom ate with relish",
        breaks: ["No. She did not want anything."],
      }),
      part("calypso", "2", "The shop", 900, {
        anchor: "He approached Larry O’Rourke’s.",
        breaks: ["He walked back along Dorset street, reading gravely."],
        note: "The first sitting runs through the purchase. An even cut falls between \"For you, please?\" and the kidney.",
      }),
      part("calypso", "3", "Molly", 900, {
        anchor: "Two letters and a card lay on",
        breaks: [
          "She set the brasses jingling",
          "Cup of tea now.",
          "Fifteen yesterday. Curious, fifteenth",
        ],
        note: "The third sitting is short: he eats, and the letter is read through to \"M.\"",
      }),
      part("calypso", "4", "The outhouse", 900, {
        anchor: "He went out through the backdoor",
      }),
    ],
  },
  {
    number: 5,
    slug: "lotus-eaters",
    book: "ii",
    title: "Lotus Eaters",
    hour: "10.00 a.m.",
    place: "The Bath",
    technique: "Narcissism",
    sections: [
      part("lotus-eaters", "1", "The letter", 900, {
        anchor: "By lorries along sir John Rogerson’s quay",
      }),
      part("lotus-eaters", "2", "The church", 900, {
        anchor: "The cold smell of sacred stone called him.",
      }),
      part("lotus-eaters", "3", "The chemist", 900, {
        anchor: "He waited by the counter, inhaling",
      }),
      part("lotus-eaters", "4", "The bath", 900, {
        anchor: "He foresaw his pale body reclined",
        note: "The bath is the closing image, and Bloom only foresees it. The section is short.",
      }),
    ],
  },
  {
    number: 6,
    slug: "hades",
    book: "ii",
    title: "Hades",
    hour: "11.00 a.m.",
    place: "The Graveyard",
    technique: "Incubism",
    sections: [
      part("hades", "1", "The carriage", 1000, {
        anchor: "Martin Cunningham, first, poked his silkhatted head",
      }),
      part("hades", "2", "The burial", 1000, {
        anchor: "They halted about the door of the mortuary chapel.",
      }),
      part("hades", "3", "The graves", 1000, {
        anchor: "The mourners moved away slowly, without aim",
      }),
    ],
  },
  {
    number: 7,
    slug: "aeolus",
    book: "ii",
    title: "Aeolus",
    hour: "12.00 noon",
    place: "The Newspaper office",
    technique: "Enthymemic",
    note: "Four movements of the office: the Freeman and the advertisement, the Telegraph room, Stephen's arrival, and the parable. A headline is its own paragraph and may open a sitting.",
    sections: [
      part("aeolus", "1", "The Freeman", 900, {
        anchor: "IN THE HEART OF THE HIBERNIAN METROPOLIS",
      }),
      part("aeolus", "2", "The Telegraph", 900, {
        anchor: "A sudden screech of laughter came from the Evening Telegraph",
      }),
      part("aeolus", "3", "Stephen", 900, {
        anchor: "Mr O’Madden Burke, tall in copious grey of Donegal tweed",
      }),
      part("aeolus", "4", "The parable", 900, {
        anchor: "—I have a vision too, Stephen said.",
      }),
    ],
  },
  {
    number: 8,
    slug: "lestrygonians",
    book: "ii",
    title: "Lestrygonians",
    hour: "1.00 p.m.",
    place: "The Restaurant",
    technique: "Peristaltic",
    note: "The hungry walk, the Burton he will not eat in, Davy Byrne's, and the way on to the library.",
    sections: [
      part("lestrygonians", "1", "The streets", 900, {
        anchor: "Pineapple rock, lemon platt, butter scotch.",
      }),
      part("lestrygonians", "2", "The Burton", 900, {
        anchor: "His heart astir he pushed in the door of the Burton",
      }),
      part("lestrygonians", "3", "Davy Byrne's", 900, {
        anchor: "He entered Davy Byrne’s.",
      }),
      part("lestrygonians", "4", "The library", 900, {
        anchor: "Mr Bloom walked towards Dawson street",
      }),
    ],
  },
  {
    number: 9,
    slug: "scylla-and-charybdis",
    book: "ii",
    title: "Scylla and Charybdis",
    hour: "2.00 p.m.",
    place: "The Library",
    technique: "Dialectic",
    note: "The argument in the library: the librarian, Stephen's ghost, Mulligan's entrance, and fatherhood. The street outside closes the last.",
    sections: [
      part("scylla-and-charybdis", "1", "The librarian", 900, {
        anchor: "Urbane, to comfort them, the quaker librarian purred:",
      }),
      part("scylla-and-charybdis", "2", "The ghost", 900, {
        anchor: "—What is a ghost? Stephen said with tingling energy.",
      }),
      part("scylla-and-charybdis", "3", "Mulligan", 900, {
        anchor: "A ribald face, sullen as a dean’s, Buck Mulligan came forward",
      }),
      part("scylla-and-charybdis", "4", "The father", 900, {
        anchor: "—A father, Stephen said, battling against hopelessness",
      }),
    ],
  },
  {
    number: 10,
    slug: "wandering-rocks",
    book: "ii",
    title: "Wandering Rocks",
    hour: "3.00 p.m.",
    place: "The Streets",
    technique: "Labyrinth",
    note: "Nineteen scenes, each one a section and one sitting. A glimpse of the cavalcade stays in the scene it crosses. The last scene is the cavalcade itself.",
    sections: [
      part("wandering-rocks", "1", "Father Conmee", 0, {
        anchor: "The superior, the very reverend John Conmee S. J.",
      }),
      part("wandering-rocks", "2", "Corny Kelleher", 0, {
        anchor: "Corny Kelleher closed his long daybook",
      }),
      part("wandering-rocks", "3", "The sailor", 0, {
        anchor: "A onelegged sailor crutched himself round MacConnell",
      }),
      part("wandering-rocks", "4", "The sisters", 0, {
        anchor: "Katey and Boody Dedalus shoved in the door",
      }),
      part("wandering-rocks", "5", "Boylan", 0, {
        anchor: "The blond girl in Thornton’s bedded the wicker basket",
      }),
      part("wandering-rocks", "6", "Artifoni", 0, {
        anchor: "—Ma! Almidano Artifoni said.",
      }),
      part("wandering-rocks", "7", "Miss Dunne", 0, {
        anchor: "Miss Dunne hid the Capel street library copy",
      }),
      part("wandering-rocks", "8", "The warehouse", 0, {
        anchor: "Two pink faces turned in the flare of the tiny torch.",
      }),
      part("wandering-rocks", "9", "The disk", 0, {
        anchor: "Tom Rochford took the top disk",
      }),
      part("wandering-rocks", "10", "The bookstall", 0, {
        anchor: "Mr Bloom turned over idly pages",
      }),
      part("wandering-rocks", "11", "The auction", 0, {
        anchor: "The lacquey by the door of Dillon’s auctionrooms",
      }),
      part("wandering-rocks", "12", "Mr Kernan", 0, {
        anchor: "From the sundial towards James’s Gate walked Mr Kernan",
      }),
      part("wandering-rocks", "13", "The chain", 0, {
        anchor: "Stephen Dedalus watched through the webbed window",
      }),
      part("wandering-rocks", "14", "The piano", 0, {
        anchor: "—Hello, Simon, Father Cowley said. How are things?",
      }),
      part("wandering-rocks", "15", "The castleyard", 0, {
        anchor: "—The youngster will be all right, Martin Cunningham said",
      }),
      part("wandering-rocks", "16", "Mulligan and Haines", 0, {
        anchor: "As they trod across the thick carpet Buck Mulligan",
      }),
      part("wandering-rocks", "17", "The square", 0, {
        anchor: "Almidano Artifoni walked past Holles street",
      }),
      part("wandering-rocks", "18", "Master Dignam", 0, {
        anchor: "Opposite Ruggy O’Donohoe’s Master Patrick",
      }),
      part("wandering-rocks", "19", "The cavalcade", 0, {
        anchor: "William Humble, earl of Dudley",
      }),
    ],
  },
  {
    number: 11,
    slug: "sirens",
    book: "ii",
    title: "Sirens",
    hour: "4.00 p.m.",
    place: "The Concert room",
    technique: "Fuga per canonem",
    note: "The overture is the opening fragments. Then the bar, the song, and Bloom in the street.",
    sections: [
      part("sirens", "1", "The overture", 900, {
        anchor: "Bronze by gold heard the hoofirons, steelyringing.",
      }),
      part("sirens", "2", "The bar", 900, {
        anchor: "Bronze by gold, Miss Douce’s head by Miss Kennedy’s head",
      }),
      part("sirens", "3", "The song", 900, {
        anchor: "The harping chords of prelude closed.",
      }),
      part("sirens", "4", "The street", 900, {
        anchor: "Bloom went by Barry’s.",
      }),
    ],
  },
  {
    number: 12,
    slug: "cyclops",
    book: "ii",
    title: "Cyclops",
    hour: "5.00 p.m.",
    place: "The Pub",
    technique: "Gigantism",
    note: "The way to the pub, the talk inside, the citizen's attack, and the tin. A parody stays in the section it interrupts.",
    sections: [
      part("cyclops", "1", "The way", 900, {
        anchor: "I was just passing the time of day with old Troy",
      }),
      part("cyclops", "2", "The pub", 900, {
        anchor: "So we turned into Barney Kiernan’s",
      }),
      part("cyclops", "3", "The citizen", 900, {
        anchor: "—Those are nice things, says the citizen, coming over here to Ireland",
      }),
      part("cyclops", "4", "The tin", 900, {
        anchor: "Gob, the citizen made a plunge back into the shop.",
      }),
    ],
  },
  {
    number: 13,
    slug: "nausicaa",
    book: "ii",
    title: "Nausicaa",
    hour: "8.00 p.m.",
    place: "The Rocks",
    technique: "Tumescence, detumescence",
    note: "The strand in Gerty's manner, then Bloom once she has limped away. The cuckoo stays with him.",
    sections: [
      part("nausicaa", "1", "The strand", 900, {
        anchor: "The summer evening had begun to fold the world",
      }),
      part("nausicaa", "2", "Bloom", 900, {
        anchor: "Mr Bloom watched her as she limped away.",
      }),
    ],
  },
  {
    number: 14,
    slug: "oxen-of-the-sun",
    book: "ii",
    title: "Oxen of the Sun",
    hour: "10.00 p.m.",
    place: "The Hospital",
    technique: "Embryonic development",
    note: "Nine months. A later month names the turns of style, so a sitting does not mix two voices. The number of styles is not nine.",
    sections: [
      part("oxen-of-the-sun", "1", "The charms", 900, {
        anchor: "Deshil Holles Eamus. Deshil Holles Eamus. Deshil Holles Eamus.",
      }),
      part("oxen-of-the-sun", "2", "The alliteration", 900, {
        anchor: "Before born babe bliss had.",
      }),
      part("oxen-of-the-sun", "3", "The middle ages", 900, {
        anchor: "Therefore, everyman, look to that last end",
      }),
      part("oxen-of-the-sun", "4", "The fellowship", 900, {
        anchor: "This meanwhile this good sister stood",
      }),
      part("oxen-of-the-sun", "5", "The cups", 900, {
        anchor: "About that present time young Stephen",
      }),
      part("oxen-of-the-sun", "6", "The thunder", 900, {
        anchor: "To be short this passage was scarce",
        breaks: [
          "A black crack of noise in the street here",
          "But was young Boasthard’s fear vanquished",
          "So Thursday sixteenth June Patk.",
          "With this came up Lenehan to the feet",
        ],
      }),
      part("oxen-of-the-sun", "7", "The students", 900, {
        anchor: "Our worthy acquaintance, Mr Malachi Mulligan, now appeared",
        breaks: [
          "Here the listener, who was none other than the Scotch student",
          "To revert to Mr Bloom who, after his first entry",
          "But with what fitness, let it be asked",
          "The news was imparted with a circumspection",
          "But Malachias’ tale began to freeze them",
          "What is the age of the soul of man?",
        ],
      }),
      part("oxen-of-the-sun", "8", "The voices", 900, {
        anchor: "The voices blend and fuse in clouded silence",
        breaks: [
          "Francis was reminding Stephen of years before",
          "However, as a matter of fact though",
          "The debate which ensued was in its scope",
          "It had better be stated here and now at the outset",
          "Meanwhile the skill and patience of the physician",
          "Burke’s! Outflings my lord Stephen",
        ],
      }),
      part("oxen-of-the-sun", "9", "The street", 900, {
        anchor: "All off for a buster, armstrong",
        breaks: [
          "Query. Who’s astanding this here do?",
          "Hurroo! Collar the leather",
          "Waiting, guvnor?",
          "’Tis, sure. What say?",
          "You move a motion? Steve boy",
          "Golly, whatten tunket’s you guy",
          "Lynch! Hey? Sign on long o me.",
        ],
      }),
    ],
  },
  {
    number: 15,
    slug: "circe",
    book: "ii",
    title: "Circe",
    hour: "12.00 midnight",
    place: "The Brothel",
    technique: "Hallucination",
    sections: [
      part("circe", "1", "Mabbot Street", 1200, {
        anchor: "(The Mabbot street entrance of nighttown",
      }),
      part("circe", "2", "The masque", 1200, {
        anchor: "The Watch\nBloom. Of Bloom. For Bloom. Bloom.",
      }),
      part("circe", "3", "Bella Cohen's", 1200, {
        anchor: "(The door opens. Bella Cohen",
      }),
      part("circe", "4", "Private Carr", 1200, {
        anchor: "(At the corner of Beaver Street",
      }),
      part("circe", "5", "Rudy", 1200, {
        anchor: "(Silent, thoughtful, alert, he stands on guard",
      }),
    ],
    note: "A play with no acts, and the longest episode. The five movements follow the night: the street, the masque, the brothel, the soldiers, Rudy. The chandelier is Stephen's blow near the exit from Bella's. The close is still night. The movements are proposed here, not printed there, and the titles are working titles.",
  },
  {
    number: 16,
    slug: "eumaeus",
    book: "iii",
    title: "Eumaeus",
    hour: "1.00 a.m.",
    place: "The Shelter",
    technique: "Narrative (old)",
    note: "The walk to the shelter, the room itself, the sailor's stories, and the talk that follows. The prose is tired on purpose.",
    sections: [
      part("eumaeus", "1", "The walk", 900, {
        anchor: "Preparatory to anything else Mr Bloom brushed off",
      }),
      part("eumaeus", "2", "The shelter", 900, {
        anchor: "Mr Bloom and Stephen entered the cabman’s shelter",
      }),
      part("eumaeus", "3", "The sailor", 900, {
        anchor: "The redbearded sailor, who had his weather eye",
      }),
      part("eumaeus", "4", "The talk", 900, {
        anchor: "Skin-the-Goat, assuming he was he",
      }),
    ],
  },
  {
    number: 17,
    slug: "ithaca",
    book: "iii",
    title: "Ithaca",
    hour: "2.00 a.m.",
    place: "The House",
    technique: "Catechism (impersonal)",
    note: "The return, the kitchen, their talk, the garden, the house after Stephen leaves, the drawers, and the bed. A sitting begins at a question.",
    sections: [
      part("ithaca", "1", "The return", 900, {
        anchor: "What parallel courses did Bloom and Stephen follow returning?",
        atQuestion: true,
      }),
      part("ithaca", "2", "The kitchen", 900, {
        anchor: "What did Bloom see on the range?",
        atQuestion: true,
      }),
      part("ithaca", "3", "The talk", 900, {
        anchor: "What, reduced to their simplest reciprocal form, were Bloom’s thoughts",
        atQuestion: true,
      }),
      part("ithaca", "4", "The garden", 900, {
        anchor: "What spectacle confronted them when they, first the host, then the guest, emerged",
        atQuestion: true,
      }),
      part("ithaca", "5", "The house", 900, {
        anchor: "Did he remain?",
        atQuestion: true,
      }),
      part("ithaca", "6", "The drawers", 900, {
        anchor: "What did the first drawer unlocked contain?",
        atQuestion: true,
      }),
      part("ithaca", "7", "The bed", 900, {
        anchor: "What advantages were possessed by an occupied, as distinct from an unoccupied bed?",
        atQuestion: true,
      }),
    ],
  },
  {
    number: 18,
    slug: "penelope",
    book: "iii",
    title: "Penelope",
    hour: "∞",
    place: "The Bed",
    technique: "Monologue (female)",
    sections: [
      part("penelope", "I", "Sentence I", 1000, {
        anchor: "Yes because he never did a thing like",
        midSentence: true,
        breaks: [
          "O no thank you not in my house",
          "no danger with a priest if youre married",
          "yes because he must have come 3 or 4 times",
        ],
      }),
      part("penelope", "II", "Sentence II", 1000, {
        anchor: "theyre all so different Boylan talking about the",
        midSentence: true,
        breaks: [
          "yes till I took off my glove slowly watching him",
          "besides something always happens with him",
          "besides scrooching down on me like that",
          "no Im what am I at all Ill be 33",
        ],
      }),
      part("penelope", "III", "Sentence III", 1000, {
        anchor: "yes I think he made them a bit",
      }),
      part("penelope", "IV", "Sentence IV", 1000, {
        anchor: "frseeeeeeeefronnnng train somewhere whistling",
        midSentence: true,
        breaks: [
          "Mulveys photo in it so as he see",
          "no visitors or post ever except his cheques",
        ],
      }),
      part("penelope", "V", "Sentence V", 1000, {
        anchor: "Mulveys was the first when I was in",
        midSentence: true,
        breaks: [
          "yes the sea and the sky you could do what you liked",
          "Lord knows after the lovely one she had Lunita Laredo",
        ],
      }),
      part("penelope", "VI", "Sentence VI", 1000, {
        anchor: "that was a relief wherever you be let",
        midSentence: true,
        breaks: [
          "no love lost between us thats 1 consolation",
          "Milly come out please shes in great demand",
          "well of course shes old she cant help it",
        ],
      }),
      part("penelope", "VII", "Sentence VII", 1000, {
        anchor: "who knows is there anything the matter with",
        midSentence: true,
        breaks: [
          "suppose he used to sleep at the foot of the bed",
          "no use of course and thats the way his money goes",
          "no chicken nor a stranger either besides my face",
        ],
      }),
      part("penelope", "VIII", "Sentence VIII", 1000, {
        anchor: "no thats no way for him has he",
        midSentence: true,
        breaks: [
          "Lord knows what he does that I dont know",
          "sure Im not going to take in lodgers off the street",
          "no no Fridays an unlucky day first I want",
        ],
      }),
    ],
    note: "Eight sentences, eight paragraphs in the 1922 text, and almost no punctuation. A full stop ends the fourth and the eighth only, so the paragraph break is the sentence. The dateline after the eighth is not a sentence. The schema's hour is infinity. The sentence is the section, and the table of breaks is the cut: a sitting begins at a turn of thought (yes, no, O, besides, suppose, Mulveys) and a later one begins mid-sentence, because a sentence has no paragraph break to fall on. The first sitting of a sentence opens the sentence. Sentence III fits and stays one sitting.",
  },
];
