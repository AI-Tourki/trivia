import type { TriviaQuestion } from "@/data/questions";
import { UI_TEXT, type Locale } from "@/lib/i18n";
import { AnswerButton, type AnswerStatus } from "@/components/AnswerButton";
import { AnswerFeedback } from "@/components/AnswerFeedback";

const ANSWER_BADGES: Record<Locale, string[]> = {
  ar: ["أ", "ب", "ج", "د"],
  en: ["A", "B", "C", "D"],
};

type QuestionCardProps = {
  question: TriviaQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedIndex: number | null;
  locale: Locale;
  onSelectAnswer: (answerIndex: number) => void;
};

function getAnswerStatus(answerIndex: number, selectedIndex: number | null, correctIndex: number): AnswerStatus {
  if (selectedIndex === null) return "idle";
  if (answerIndex === correctIndex) return "correct";
  if (answerIndex === selectedIndex) return "wrong";
  return "dimmed";
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedIndex,
  locale,
  onSelectAnswer,
}: QuestionCardProps) {
  const hasAnswered = selectedIndex !== null;

  return (
    <section className="rounded-3xl border-[3px] border-ink bg-white p-6 shadow-cartoon-lg">
      <p className="text-sm font-bold text-sky-700">
        {UI_TEXT.question[locale]} {questionNumber} {UI_TEXT.of[locale]} {totalQuestions}
      </p>
      <div className="mt-2 flex items-start gap-3">
        <span aria-hidden="true" className="text-4xl">
          {question.emoji}
        </span>
        <h2 dir="auto" className="text-2xl font-bold leading-relaxed text-ink">{question.prompt[locale]}</h2>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {question.answers.map((answer, answerIndex) => (
          <AnswerButton
            key={answer.en}
            label={answer[locale]}
            badge={ANSWER_BADGES[locale][answerIndex]}
            status={getAnswerStatus(answerIndex, selectedIndex, question.correctIndex)}
            disabled={hasAnswered}
            onSelect={() => onSelectAnswer(answerIndex)}
          />
        ))}
      </div>

      <AnswerFeedback
        isVisible={hasAnswered}
        isCorrect={selectedIndex === question.correctIndex}
        correctAnswer={question.answers[question.correctIndex][locale]}
        locale={locale}
      />
    </section>
  );
}
