import type { LocalizedText } from "@/lib/i18n";

export type TriviaQuestion = {
  id: string;
  emoji: string;
  prompt: LocalizedText;
  answers: [LocalizedText, LocalizedText, LocalizedText, LocalizedText];
  correctIndex: 0 | 1 | 2 | 3;
};

// Built-in fallback set, used when OpenTDB can't be reached: 5 cartoon + 5 anime.
// Answer order is fixed (not shuffled at runtime) so server and browser render
// the same HTML. The correct answer is placed in a different slot each time.
export const FALLBACK_QUESTIONS: TriviaQuestion[] = [
  {
    id: "simpsons-town",
    emoji: "🍩",
    prompt: {
      ar: "ما اسم المدينة التي تعيش فيها عائلة سمبسون؟",
      en: "What is the name of the town where the Simpsons live?",
    },
    answers: [
      { ar: "شيلبيفيل", en: "Shelbyville" },
      { ar: "سبرينغفيلد", en: "Springfield" },
      { ar: "كوهوغ", en: "Quahog" },
      { ar: "ساوث بارك", en: "South Park" },
    ],
    correctIndex: 1,
  },
  {
    id: "toy-story-studio",
    emoji: "🤠",
    prompt: {
      ar: "أي استوديو أنتج فيلم «توي ستوري» عام 1995؟",
      en: "Which studio made the 1995 film “Toy Story”?",
    },
    answers: [
      { ar: "دريم ووركس", en: "DreamWorks" },
      { ar: "استوديو جيبلي", en: "Studio Ghibli" },
      { ar: "بلو سكاي", en: "Blue Sky" },
      { ar: "بيكسار", en: "Pixar" },
    ],
    correctIndex: 3,
  },
  {
    id: "mickey-dog",
    emoji: "🐭",
    prompt: {
      ar: "ما اسم كلب ميكي ماوس؟",
      en: "What is the name of Mickey Mouse's pet dog?",
    },
    answers: [
      { ar: "بلوتو", en: "Pluto" },
      { ar: "غوفي", en: "Goofy" },
      { ar: "أودي", en: "Odie" },
      { ar: "سكوبي دو", en: "Scooby-Doo" },
    ],
    correctIndex: 0,
  },
  {
    id: "spirited-away-director",
    emoji: "🐉",
    prompt: {
      ar: "من أخرج فيلم الأنمي «المخطوفة» (Spirited Away)؟",
      en: "Who directed the anime film “Spirited Away”?",
    },
    answers: [
      { ar: "ماكوتو شينكاي", en: "Makoto Shinkai" },
      { ar: "مامورو هوسودا", en: "Mamoru Hosoda" },
      { ar: "هاياو ميازاكي", en: "Hayao Miyazaki" },
      { ar: "إيساو تاكاهاتا", en: "Isao Takahata" },
    ],
    correctIndex: 2,
  },
  {
    id: "spongebob-job",
    emoji: "🍔",
    prompt: {
      ar: "أين يعمل سبونج بوب طبّاخًا؟",
      en: "Where does SpongeBob work as a fry cook?",
    },
    answers: [
      { ar: "تشم باكت", en: "The Chum Bucket" },
      { ar: "كراستي كراب", en: "The Krusty Krab" },
      { ar: "غو لاغون", en: "Goo Lagoon" },
      { ar: "حقول قناديل البحر", en: "Jellyfish Fields" },
    ],
    correctIndex: 1,
  },
  {
    id: "naruto-nine-tails",
    emoji: "🦊",
    prompt: {
      ar: "في أنمي «ناروتو»، ما اسم الثعلب ذي الذيول التسعة؟",
      en: "In “Naruto”, what is the name of the Nine-Tailed Fox?",
    },
    answers: [
      { ar: "كوراما", en: "Kurama" },
      { ar: "شوكاكو", en: "Shukaku" },
      { ar: "غيوكي", en: "Gyuki" },
      { ar: "ماتاتابي", en: "Matatabi" },
    ],
    correctIndex: 0,
  },
  {
    id: "one-piece-captain",
    emoji: "🏴‍☠️",
    prompt: {
      ar: "من هو قائد طاقم قبعة القش في أنمي «ون بيس»؟",
      en: "Who is the captain of the Straw Hat Pirates in “One Piece”?",
    },
    answers: [
      { ar: "رورونوا زورو", en: "Roronoa Zoro" },
      { ar: "مونكي دي لوفي", en: "Monkey D. Luffy" },
      { ar: "سانجي", en: "Sanji" },
      { ar: "نامي", en: "Nami" },
    ],
    correctIndex: 1,
  },
  {
    id: "ash-first-pokemon",
    emoji: "⚡",
    prompt: {
      ar: "ما أول بوكيمون يحصل عليه آش كيتشم في أنمي «بوكيمون»؟",
      en: "What is Ash Ketchum's first Pokémon in the “Pokémon” anime?",
    },
    answers: [
      { ar: "بلباسور", en: "Bulbasaur" },
      { ar: "تشارماندر", en: "Charmander" },
      { ar: "سكويرتل", en: "Squirtle" },
      { ar: "بيكاتشو", en: "Pikachu" },
    ],
    correctIndex: 3,
  },
  {
    id: "goku-saiyan-name",
    emoji: "🐉",
    prompt: {
      ar: "ما اسم غوكو الحقيقي كأحد السايان في أنمي «دراغون بول»؟",
      en: "What is Goku's Saiyan birth name in “Dragon Ball”?",
    },
    answers: [
      { ar: "فيجيتا", en: "Vegeta" },
      { ar: "راديتز", en: "Raditz" },
      { ar: "كاكاروت", en: "Kakarot" },
      { ar: "باردوك", en: "Bardock" },
    ],
    correctIndex: 2,
  },
  {
    id: "death-note-shinigami",
    emoji: "📓",
    prompt: {
      ar: "ما اسم إله الموت (الشينيغامي) الذي يُسقط الدفتر في أنمي «ديث نوت»؟",
      en: "In “Death Note”, which Shinigami drops the notebook into the human world?",
    },
    answers: [
      { ar: "ريم", en: "Rem" },
      { ar: "ريوك", en: "Ryuk" },
      { ar: "شيدو", en: "Sidoh" },
      { ar: "جيلس", en: "Gelus" },
    ],
    correctIndex: 1,
  },
];
