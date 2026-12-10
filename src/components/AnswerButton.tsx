export type AnswerStatus = "idle" | "correct" | "wrong" | "dimmed";

type AnswerButtonProps = {
  label: string;
  badge: string;
  status: AnswerStatus;
  disabled: boolean;
  onSelect: () => void;
};

const STATUS_STYLES: Record<AnswerStatus, string> = {
  idle: "bg-white hover:-translate-y-0.5 hover:bg-sky-50 active:translate-y-0.5 active:shadow-none",
  correct: "bg-green-300 animate-pop",
  wrong: "bg-red-300 animate-shake",
  dimmed: "bg-white opacity-50",
};

const STATUS_ICON: Record<AnswerStatus, string> = {
  idle: "",
  correct: "✓",
  wrong: "✗",
  dimmed: "",
};

export function AnswerButton({ label, badge, status, disabled, onSelect }: AnswerButtonProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={status === "correct" || status === "wrong"}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-[3px] border-ink px-4 py-3 text-start text-lg font-semibold text-ink shadow-cartoon transition-all duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 disabled:cursor-default ${STATUS_STYLES[status]}`}
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sun text-base font-bold"
      >
        {badge}
      </span>
      <span dir="auto" className="flex-1 text-start">{label}</span>
      {STATUS_ICON[status] && (
        <span aria-hidden="true" className="text-2xl font-bold">
          {STATUS_ICON[status]}
        </span>
      )}
    </button>
  );
}
