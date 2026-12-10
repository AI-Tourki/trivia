import { UI_TEXT, type Locale, type LocalizedText } from "@/lib/i18n";

// Same shape as ScoreBoard + QuestionCard so the page doesn't jump when questions arrive.
export function QuestionsLoading({ locale, message = UI_TEXT.loading, hint }: { locale: Locale; message?: LocalizedText; hint?: LocalizedText }) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-6">
      <div className="h-20 animate-pulse rounded-2xl border-[3px] border-ink bg-white/70 shadow-cartoon" />
      <section className="rounded-3xl border-[3px] border-ink bg-white p-6 shadow-cartoon-lg">
        <p className="text-lg font-bold text-ink">⏳ {message[locale]}</p>
        {hint && <p className="mt-1 text-sm text-ink/70">{hint[locale]}</p>}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((slot) => (
            <div key={slot} className="h-14 animate-pulse rounded-2xl border-[3px] border-ink/30 bg-sky-50" />
          ))}
        </div>
      </section>
    </div>
  );
}
