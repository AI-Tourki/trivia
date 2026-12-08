import type { ButtonHTMLAttributes } from "react";

type CartoonButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

// Primary action button (Next, Play again). Answer choices use AnswerButton.
export function CartoonButton({ className = "", type = "button", ...props }: CartoonButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-coral px-8 py-3 text-lg font-bold text-white shadow-cartoon transition-all duration-200 ease-in-out hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${className}`}
      {...props}
    />
  );
}
