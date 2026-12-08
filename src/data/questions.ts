import type { LocalizedText } from "@/lib/i18n";

export type TriviaQuestion = {
  id: string;
  emoji: string;
  prompt: LocalizedText;
  answers: [LocalizedText, LocalizedText, LocalizedText, LocalizedText];
  correctIndex: 0 | 1 | 2 | 3;
};

// Category: Entertainment: Cartoon & Animations.
// Answer order is fixed (not shuffled at runtime) so server and browser render
// the same HTML. The correct answer is placed in a different slot each time.
export const CARTOON_QUESTIONS: TriviaQuestion[] = [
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
];
