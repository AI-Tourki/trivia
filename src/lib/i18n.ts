export type Locale = "ar" | "en";

export type LocalizedText = Record<Locale, string>;

export const LOCALE_DIRECTION: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  en: "ltr",
};

export const UI_TEXT = {
  title: { ar: "تحدي الأنمي", en: "Anime Challenge" },
  category: { ar: "ترفيه: أنمي ومانغا يابانية", en: "Entertainment: Japanese Anime & Manga" },
  chatOpen: { ar: "افتح المحادثة مع مساعد الأنمي", en: "Open chat with the anime assistant" },
  chatClose: { ar: "أغلق المحادثة", en: "Close chat" },
  chatTitle: { ar: "مساعد الأنمي", en: "Anime assistant" },
  chatGreeting: {
    ar: "أهلًا! اسألني عن أي أنمي، أو اطلب تلميحًا للسؤال الحالي. لن أكشف الإجابة 😉",
    en: "Hi! Ask me about any anime, or ask for a hint on this question. I won't give away the answer 😉",
  },
  chatPlaceholder: { ar: "اكتب سؤالك…", en: "Type your question…" },
  chatSend: { ar: "إرسال", en: "Send" },
  chatThinking: { ar: "يكتب…", en: "Typing…" },
  chatBusy: { ar: "المساعد مشغول الآن، حاول بعد لحظات.", en: "The assistant is busy right now. Try again in a moment." },
  chatError: { ar: "تعذّر الوصول إلى المساعد. حاول مرة أخرى.", en: "Couldn't reach the assistant. Please try again." },
  chatDisclaimer: { ar: "ذكاء اصطناعي مجاني وقد يخطئ.", en: "Free AI, it can make mistakes." },
  loading: { ar: "جارٍ تحميل أسئلة جديدة…", en: "Loading new questions…" },
  offlineNotice: {
    ar: "تلعب الآن بالأسئلة المحفوظة في اللعبة. اضغط «العب مرة أخرى» في النهاية لتجربة أسئلة جديدة.",
    en: "You're playing the built-in questions. Press Play again at the end to try for new ones.",
  },
  errorTitle: { ar: "أوه! لم نتمكن من جلب الأسئلة", en: "Oops! We couldn't get the questions" },
  errorMessage: {
    ar: "يبدو أن هناك مشكلة في الاتصال أو في خادم الأسئلة. حاول مرة أخرى بعد لحظات.",
    en: "There seems to be a problem with the connection or the question server. Try again in a moment.",
  },
  emptyTitle: { ar: "لا توجد أسئلة الآن", en: "No questions right now" },
  emptyMessage: {
    ar: "وصل الرد لكن بدون أي سؤال. حاول مرة أخرى، أو العب بالأسئلة المحفوظة.",
    en: "The server answered, but with no questions. Try again, or play the built-in ones.",
  },
  tryAgainButton: { ar: "حاول مرة أخرى", en: "Try again" },
  playOffline: { ar: "أو العب بالأسئلة المحفوظة", en: "Or play the built-in questions" },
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
