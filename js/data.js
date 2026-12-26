/* Native Touch Tarot — The Fool's Journey
 * Upright meanings follow the standard 1909 deck tradition.
 * Astrology uses tropical dates. Dates can shift by a day from year to year.
 */
(function (global) {
  const SIGNS = [
    { id: "aries", name: "Aries", glyph: "♈︎", element: "Fire", modality: "Cardinal", dates: "about March 21 to April 19", ruler: "Mars", rulerNote: "Mars, traditional and modern", bonus: "fire" },
    { id: "taurus", name: "Taurus", glyph: "♉︎", element: "Earth", modality: "Fixed", dates: "about April 20 to May 20", ruler: "Venus", rulerNote: "Venus, traditional and modern", bonus: "earth" },
    { id: "gemini", name: "Gemini", glyph: "♊︎", element: "Air", modality: "Mutable", dates: "about May 21 to June 20", ruler: "Mercury", rulerNote: "Mercury, traditional and modern", bonus: "air" },
    { id: "cancer", name: "Cancer", glyph: "♋︎", element: "Water", modality: "Cardinal", dates: "about June 21 to July 22", ruler: "Moon", rulerNote: "the Moon, traditional and modern", bonus: "water" },
    { id: "leo", name: "Leo", glyph: "♌︎", element: "Fire", modality: "Fixed", dates: "about July 23 to August 22", ruler: "Sun", rulerNote: "the Sun, traditional and modern", bonus: "fire" },
    { id: "virgo", name: "Virgo", glyph: "♍︎", element: "Earth", modality: "Mutable", dates: "about August 23 to September 22", ruler: "Mercury", rulerNote: "Mercury, traditional and modern", bonus: "earth" },
    { id: "libra", name: "Libra", glyph: "♎︎", element: "Air", modality: "Cardinal", dates: "about September 23 to October 22", ruler: "Venus", rulerNote: "Venus, traditional and modern", bonus: "air" },
    { id: "scorpio", name: "Scorpio", glyph: "♏︎", element: "Water", modality: "Fixed", dates: "about October 23 to November 21", ruler: "Mars", rulerNote: "Mars traditional, Pluto modern", bonus: "water" },
    { id: "sagittarius", name: "Sagittarius", glyph: "♐︎", element: "Fire", modality: "Mutable", dates: "about November 22 to December 21", ruler: "Jupiter", rulerNote: "Jupiter, traditional and modern", bonus: "fire" },
    { id: "capricorn", name: "Capricorn", glyph: "♑︎", element: "Earth", modality: "Cardinal", dates: "about December 22 to January 19", ruler: "Saturn", rulerNote: "Saturn, traditional and modern", bonus: "earth" },
    { id: "aquarius", name: "Aquarius", glyph: "♒︎", element: "Air", modality: "Fixed", dates: "about January 20 to February 18", ruler: "Saturn", rulerNote: "Saturn traditional, Uranus modern", bonus: "air" },
    { id: "pisces", name: "Pisces", glyph: "♓︎", element: "Water", modality: "Mutable", dates: "about February 19 to March 20", ruler: "Jupiter", rulerNote: "Jupiter traditional, Neptune modern", bonus: "water" }
  ];

  const BONUS_TEXT = {
    earth: "Earth signs earn +10% XP on Earth missions.",
    fire: "Fire signs earn +5 XP for a first-try answer.",
    air: "Air signs get one gentle hint in each mission.",
    water: "Water signs earn +5 XP when a mission is finished after a retry."
  };

  const SUITS = [
    { id: "wands", name: "Wands", element: "Fire", theme: "inspiration, action, and creative spark" },
    { id: "cups", name: "Cups", element: "Water", theme: "feelings, relationships, and intuition" },
    { id: "swords", name: "Swords", element: "Air", theme: "thoughts, truth, and clear decisions" },
    { id: "pentacles", name: "Pentacles", element: "Earth", theme: "work, body, home, money, and the physical world" }
  ];

  const CARDS = {
    fool: {
      id: "fool", name: "The Fool", number: "0", arcana: "major",
      meaning: "Beginnings, openness, and a leap of faith. The Fool steps forward with trust, carrying little and noticing everything.",
      keywords: ["beginnings", "trust", "potential"]
    },
    hierophant: {
      id: "hierophant", name: "The Hierophant", number: "V", arcana: "major", sign: "Taurus",
      meaning: "Tradition, shared values, and spiritual teaching. The Hierophant points to wisdom passed down, and to learning within a community.",
      keywords: ["tradition", "teaching", "shared values"]
    },
    hermit: {
      id: "hermit", name: "The Hermit", number: "IX", arcana: "major", sign: "Virgo",
      meaning: "Introspection and inner guidance. The Hermit steps back from noise so a quiet, honest light can show the next step.",
      keywords: ["solitude", "inner wisdom", "seeking"]
    },
    devil: {
      id: "devil", name: "The Devil", number: "XV", arcana: "major", sign: "Capricorn",
      meaning: "Attachment, habit, and feeling bound. The Devil asks you to notice what holds you, so you can choose more freely. It is a mirror, not a curse.",
      keywords: ["attachment", "habits", "honest seeing"]
    },
    p01: { id: "p01", name: "Ace of Pentacles", number: "Ace", arcana: "pentacles", meaning: "A seed of material or practical opportunity. A new beginning in work, health, home, or resources, ready to be tended.", keywords: ["opportunity", "seed", "prosperity"] },
    p02: { id: "p02", name: "Two of Pentacles", number: "2", arcana: "pentacles", meaning: "Balance and adaptability. You are juggling priorities and can keep them moving with a light, steady rhythm.", keywords: ["balance", "priorities", "adaptability"] },
    p03: { id: "p03", name: "Three of Pentacles", number: "3", arcana: "pentacles", meaning: "Teamwork and skilled craft. People combine talents to build something well, and good work is recognized.", keywords: ["teamwork", "craft", "collaboration"] },
    p04: { id: "p04", name: "Four of Pentacles", number: "4", arcana: "pentacles", meaning: "Holding on to security. Saving and protecting what you have can be wise; gripping too tightly can close the door to flow.", keywords: ["security", "saving", "holding"] },
    p05: { id: "p05", name: "Five of Pentacles", number: "5", arcana: "pentacles", meaning: "A lean season. Hardship, worry, or feeling left out in the cold. Help is often nearer than it first appears.", keywords: ["hardship", "worry", "need"] },
    p06: { id: "p06", name: "Six of Pentacles", number: "6", arcana: "pentacles", meaning: "Giving and receiving. Resources move in balance: generosity, fair exchange, and help offered with respect.", keywords: ["generosity", "exchange", "support"] },
    p07: { id: "p07", name: "Seven of Pentacles", number: "7", arcana: "pentacles", meaning: "Patience and assessment. You pause to see whether your labor is taking root, then decide what to tend next.", keywords: ["patience", "assessment", "growth"] },
    p08: { id: "p08", name: "Eight of Pentacles", number: "8", arcana: "pentacles", meaning: "Diligent practice. Skill grows through repetition, care, and pride in the work of your hands.", keywords: ["practice", "skill", "dedication"] },
    p09: { id: "p09", name: "Nine of Pentacles", number: "9", arcana: "pentacles", meaning: "Self-sufficiency and earned comfort. Independence, a well-kept garden, and enjoying the fruits of steady effort.", keywords: ["independence", "comfort", "harvest"] },
    p10: { id: "p10", name: "Ten of Pentacles", number: "10", arcana: "pentacles", meaning: "Lasting stability and legacy. Family, community, and resources that can support more than one season.", keywords: ["legacy", "stability", "family"] },
    p11: { id: "p11", name: "Page of Pentacles", number: "Page", arcana: "pentacles", meaning: "A student of practical skills. Curious news about work, study, or money, and the wish to begin learning.", keywords: ["student", "news", "beginning"] },
    p12: { id: "p12", name: "Knight of Pentacles", number: "Knight", arcana: "pentacles", meaning: "Steady, reliable progress. Slow and thorough, the Knight of Pentacles finishes what others rush past.", keywords: ["reliability", "patience", "duty"] },
    p13: { id: "p13", name: "Queen of Pentacles", number: "Queen", arcana: "pentacles", meaning: "Practical care. A nurturing steward of home, body, and resources, generous in a grounded way.", keywords: ["nurture", "home", "abundance"] },
    p14: { id: "p14", name: "King of Pentacles", number: "King", arcana: "pentacles", meaning: "Mastery of the material world. A capable steward who builds security and uses resources with responsibility.", keywords: ["stewardship", "success", "stability"] }
  };

  const MAJOR_NAMES = [
    "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor",
    "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit",
    "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance",
    "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"
  ];

  const COURT = ["Page", "Knight", "Queen", "King"];
  const PIPS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

  function fullDeck() {
    const deck = MAJOR_NAMES.map((name, i) => ({
      id: i === 0 ? "fool" : i === 5 ? "hierophant" : i === 9 ? "hermit" : i === 15 ? "devil" : "m" + i,
      name,
      group: "Major Arcana"
    }));
    ["Wands", "Cups", "Swords", "Pentacles"].forEach((suit) => {
      PIPS.forEach((pip, idx) => {
        const id = suit === "Pentacles" ? "p" + String(idx + 1).padStart(2, "0") : suit[0].toLowerCase() + (idx + 1);
        deck.push({ id, name: pip + " of " + suit, group: suit });
      });
      COURT.forEach((rank, idx) => {
        const id = suit === "Pentacles" ? "p" + String(idx + 11).padStart(2, "0") : suit[0].toLowerCase() + "c" + idx;
        deck.push({ id, name: rank + " of " + suit, group: suit });
      });
    });
    return deck;
  }

  const ZONES = [
    {
      id: "taurus",
      name: "Taurus Meadow",
      sign: "Taurus",
      blurb: "A green meadow under Venus. Here the body learns what is worth tending.",
      x: 0.22, y: 0.62,
      unlockAfter: []
    },
    {
      id: "virgo",
      name: "Virgo Grove",
      sign: "Virgo",
      blurb: "Wheat, herbs, and a quiet path. Virgo notices the useful detail.",
      x: 0.50, y: 0.40,
      unlockAfter: ["t1", "t2", "t3"]
    },
    {
      id: "capricorn",
      name: "Capricorn Peak",
      sign: "Capricorn",
      blurb: "A mountain path under Saturn. Step by step, the climb becomes a craft.",
      x: 0.78, y: 0.28,
      unlockAfter: ["v1", "v2"]
    },
    {
      id: "crossroads",
      name: "Earth Crossroads",
      sign: "Earth",
      blurb: "Three paths meet. Practice a simple reading for a neighbor.",
      x: 0.52, y: 0.72,
      unlockAfter: ["c1", "c2"]
    }
  ];

  const MISSIONS = [
    {
      id: "t1", zone: "taurus", title: "Venus over the Meadow",
      teach: [
        "Every sign has a ruling planet. The ruler describes the sign's style.",
        "Taurus is ruled by Venus, both in traditional astrology and in modern astrology.",
        "Venus is the planet of love, beauty, pleasure, and what we value. That is why Taurus cares about comfort, the senses, and lasting worth."
      ],
      prompt: "Which planet rules Taurus?",
      choices: ["Mars", "Venus", "Mercury", "Saturn"],
      answer: "Venus",
      why: "Venus rules Taurus in both traditional and modern astrology. Mars rules Aries, Mercury rules Virgo, and Saturn rules Capricorn.",
      hint: "Think of beauty, gardens, and what the heart finds valuable.",
      cards: [],
      xp: 40
    },
    {
      id: "t2", zone: "taurus", title: "Taurus Season",
      teach: [
        "Taurus is an Earth sign. Earth signs are practical, steady, and connected to the body and the physical world.",
        "The other Earth signs are Virgo and Capricorn.",
        "Taurus season runs about April 20 to May 20. Exact start days can shift by a day from year to year."
      ],
      prompt: "Which statement about Taurus is true?",
      choices: [
        "Taurus is a Fire sign, about April 20 to May 20",
        "Taurus is an Earth sign, about April 20 to May 20",
        "Taurus is an Earth sign, about August 23 to September 22",
        "Taurus is a Water sign, about December 22 to January 19"
      ],
      answer: "Taurus is an Earth sign, about April 20 to May 20",
      why: "Taurus is Earth. Its usual dates are about April 20 to May 20. August 23 to September 22 is Virgo, and December 22 to January 19 is Capricorn.",
      hint: "Taurus follows Aries and arrives in late spring.",
      cards: [],
      xp: 40
    },
    {
      id: "t3", zone: "taurus", title: "The Hierophant",
      teach: [
        "In the classic tarot, each zodiac sign is linked with a Major Arcana card.",
        "Taurus is linked with The Hierophant, card V.",
        "Upright, The Hierophant means tradition, shared values, and spiritual teaching. It is the card of wisdom passed from teacher to student."
      ],
      prompt: "What does The Hierophant mean, upright?",
      choices: [
        "Sudden endings and collapse",
        "Tradition, shared values, and spiritual teaching",
        "A secret wish that stays hidden",
        "Restless travel with no plan"
      ],
      answer: "Tradition, shared values, and spiritual teaching",
      why: "The Hierophant, upright, is tradition, shared values, and spiritual teaching. Taurus is the sign linked with this card.",
      hint: "Think of a wise teacher and values a community holds together.",
      cards: ["hierophant"],
      xp: 45
    },
    {
      id: "v1", zone: "virgo", title: "Mercury in the Grove",
      teach: [
        "Virgo is an Earth sign, ruled by Mercury in both traditional and modern astrology.",
        "Mercury is the planet of mind, skill, messages, and careful craft. In Virgo, that mind turns toward useful work and healthy routines.",
        "Virgo season runs about August 23 to September 22. Virgo is linked with The Hermit, card IX."
      ],
      prompt: "Which set of facts belongs to Virgo?",
      choices: [
        "Earth, Mercury, about August 23 to September 22",
        "Earth, Venus, about August 23 to September 22",
        "Air, Mercury, about May 21 to June 20",
        "Earth, Saturn, about December 22 to January 19"
      ],
      answer: "Earth, Mercury, about August 23 to September 22",
      why: "Virgo is Earth, ruled by Mercury, with usual dates about August 23 to September 22. Venus rules Taurus. Gemini is the Air sign ruled by Mercury. Saturn rules Capricorn.",
      hint: "Virgo comes after Leo, at the end of summer.",
      cards: ["hermit"],
      xp: 45
    },
    {
      id: "v2", zone: "virgo", title: "Ace of Pentacles",
      teach: [
        "The tarot has four suits. Wands are Fire, Cups are Water, Swords are Air, and Pentacles are Earth.",
        "Pentacles speak of work, the body, home, money, and the physical world.",
        "The Ace of Pentacles, upright, is a seed of material or practical opportunity: a new beginning you can tend with your hands."
      ],
      prompt: "What does the Ace of Pentacles mean, upright?",
      choices: [
        "A seed of practical opportunity or prosperity",
        "A sudden storm of arguments",
        "A celebration that ends a long journey",
        "A hidden fear that must stay unnamed"
      ],
      answer: "A seed of practical opportunity or prosperity",
      why: "The Ace of Pentacles, upright, is a new material or practical beginning: a seed of opportunity in work, health, home, or resources.",
      hint: "An Ace is a beginning. Pentacles belong to Earth.",
      cards: ["p01"],
      xp: 45
    },
    {
      id: "c1", zone: "capricorn", title: "Saturn's Climb",
      teach: [
        "Capricorn is an Earth sign, ruled by Saturn in both traditional and modern astrology.",
        "Saturn is the planet of time, structure, responsibility, and mastery earned slowly.",
        "Capricorn season runs about December 22 to January 19. Capricorn is linked with The Devil, card XV. Upright, The Devil asks you to notice habits and attachments that feel binding, so you can choose more freely."
      ],
      prompt: "Which set of facts belongs to Capricorn?",
      choices: [
        "Earth, Saturn, about December 22 to January 19",
        "Earth, Venus, about December 22 to January 19",
        "Fire, Saturn, about November 22 to December 21",
        "Earth, Mercury, about August 23 to September 22"
      ],
      answer: "Earth, Saturn, about December 22 to January 19",
      why: "Capricorn is Earth, ruled by Saturn, with usual dates about December 22 to January 19. Sagittarius is the Fire sign before it. Virgo is the Earth sign ruled by Mercury.",
      hint: "Capricorn begins around the winter solstice in the north.",
      cards: ["devil"],
      xp: 45
    },
    {
      id: "c2", zone: "capricorn", title: "The Suit of Pentacles",
      teach: [
        "A suit has numbered cards from Ace to Ten, then four court cards: Page, Knight, Queen, and King.",
        "Three of Pentacles, upright, is teamwork and skilled craft. People build something well together.",
        "Ten of Pentacles, upright, is lasting stability and legacy: resources, family, or community that can support more than one season.",
        "When you finish this lesson, the whole suit of Pentacles opens in your journal."
      ],
      prompt: "Which card means teamwork and skilled craft, upright?",
      choices: ["Two of Pentacles", "Three of Pentacles", "Five of Pentacles", "Seven of Pentacles"],
      answer: "Three of Pentacles",
      why: "Three of Pentacles, upright, is teamwork and skilled craft. Two of Pentacles is balance and juggling priorities. Five of Pentacles is a lean season. Seven of Pentacles is patience and assessment.",
      hint: "Three often shows people working together.",
      cards: ["p01", "p02", "p03", "p04", "p05", "p06", "p07", "p08", "p09", "p10", "p11", "p12", "p13", "p14"],
      xp: 50
    },
    {
      id: "x1", zone: "crossroads", title: "A Reading for Mira",
      teach: [
        "A simple three-card spread can be read as Past, Present, and Future.",
        "Mira tends a small garden at the crossroads. She is wondering whether to open a seed stall.",
        "Her cards are Ace of Pentacles, Three of Pentacles, and Ten of Pentacles. Read each card upright, in the place where it landed."
      ],
      reading: {
        character: "Mira",
        cards: [
          { position: "Past", cardId: "p01", question: "In the Past place, what does the Ace of Pentacles suggest for Mira?", answer: "A practical opportunity had already begun to seed", choices: ["A practical opportunity had already begun to seed", "She had lost every tool she owned", "A quarrel closed the garden gate", "She was told to abandon the land"] },
          { position: "Present", cardId: "p03", question: "In the Present place, what does the Three of Pentacles suggest?", answer: "She is building skill with others, through shared craft", choices: ["She is building skill with others, through shared craft", "She should hide her work and tell no one", "The stall is already a finished legacy", "She must juggle every task alone"] },
          { position: "Future", cardId: "p10", question: "In the Future place, what does the Ten of Pentacles suggest?", answer: "Steady work can grow into lasting stability", choices: ["Steady work can grow into lasting stability", "The path ends in sudden ruin", "She will leave the Earth lands tonight", "The cards refuse to speak of the future"] }
        ],
        close: "Mira's reading is encouraging and practical. A seed of opportunity is already in the soil. Shared craft is how the stall takes shape. If she keeps tending it, the work can become lasting stability. This is practice, not a prediction about anyone's real life."
      },
      prompt: "",
      choices: [],
      answer: "",
      why: "",
      hint: "Read the card in its place: past, present, then future.",
      cards: ["p01", "p03", "p10"],
      xp: 60
    }
  ];

  const LEVELS = [
    { level: 1, xp: 0, title: "Wanderer" },
    { level: 2, xp: 60, title: "Seed Keeper" },
    { level: 3, xp: 140, title: "Grove Friend" },
    { level: 4, xp: 240, title: "Peak Walker" },
    { level: 5, xp: 360, title: "Earth Guide" }
  ];

  const INTRO = [
    { speaker: "Bridget", text: "It's Bridget with Native Touch Tarot, your grounded guide offering practical advice with a cosmic twist." },
    { speaker: "Bridget", text: "You are The Fool, card zero. The Fool begins the journey with an open heart, a light pack, and the courage to take the first step." },
    { speaker: "Bridget", text: "The world has four lands, one for each element. Today we walk the Earth region: Taurus, Virgo, and Capricorn, and the suit of Pentacles." },
    { speaker: "Bridget", text: "Take your time. A wrong answer never costs XP. I will show you the meaning, and you can keep walking." }
  ];

  global.NTT = global.NTT || {};
  global.NTT.data = {
    SIGNS, BONUS_TEXT, SUITS, CARDS, ZONES, MISSIONS, LEVELS, INTRO,
    fullDeck, MAJOR_NAMES
  };
})(window);
