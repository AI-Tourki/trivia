export type Locale = "ar" | "en";

export type LocalizedText = Record<Locale, string>;

export const LOCALE_DIRECTION: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  en: "ltr",
};

export const UI_TEXT = {
  title: { ar: "تحدي الكرتون", en: "Cartoon Challenge" },
  category: { ar: "ترفيه: كرتون ورسوم متحركة", en: "Entertainment: Cartoon & Animations" },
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
  perfect: { ar: "علامة كاملة! أنت خبير كرتون 🏆", en: "Perfect score! You're a cartoon expert 🏆" },
  good: { ar: "رائع! تعرف الكثير عن الكرتون ⭐", en: "Great job! You know your cartoons ⭐" },
  tryAgain: { ar: "لا بأس، جرّب مرة أخرى 💪", en: "Not bad, give it another go 💪" },
} satisfies Record<string, LocalizedText>;
