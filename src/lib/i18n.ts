export type Locale = "ar" | "en";

export type LocalizedText = Record<Locale, string>;

export const LOCALE_DIRECTION: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  en: "ltr",
};

export const UI_TEXT = {
  title: { ar: "تحدي الأنمي", en: "Anime Challenge" },
  category: { ar: "ترفيه: أنمي ومانغا يابانية", en: "Entertainment: Japanese Anime & Manga" },
  loading: { ar: "جارٍ تحميل أسئلة جديدة…", en: "Loading new questions…" },
  fallbackNotice: {
    ar: "تعذّر تحميل أسئلة جديدة، نلعب بالأسئلة المحفوظة (كرتون) بدلًا منها.",
    en: "Couldn't load new questions, so you're playing the built-in cartoon set instead.",
  },
  score: { ar: "النقاط", en: "Score" },
  question: { ar: "السؤال", en: "Question" },
  of: { ar: "من", en: "of" },
  correct: { ar: "إجابة صحيحة! أحسنت 🎉", en: "Correct! Nice one 🎉" },
  wrong: { ar: "إجابة خاطئة 😅 الإجابة الصحيحة:", en: "Wrong 😅 The right answer is:" },
  next: { ar: "السؤال التالي", en: "Next question" },
  seeResults: { ar: "شاهد النتيجة", en: "See results" },
  finalScore: { ar: "نتيجتك النهائية", en: "Your final score" },
  playAgain: { ar: "العب مرة أخرى", en: "Play again" },
  switchLanguage: { ar: "English", en: "العربية" },
  perfect: { ar: "علامة كاملة! أنت خبير حقيقي 🏆", en: "Perfect score! You're a true expert 🏆" },
  good: { ar: "رائع! معلوماتك ممتازة ⭐", en: "Great job! You really know your stuff ⭐" },
  tryAgain: { ar: "لا بأس، جرّب مرة أخرى 💪", en: "Not bad, give it another go 💪" },
} satisfies Record<string, LocalizedText>;
