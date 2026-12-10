import type { Metadata } from "next";
import { Baloo_Bhaijaan_2 } from "next/font/google";
import "./globals.css";

// One rounded, playful font that covers both Arabic and Latin letters,
// so switching languages never changes the look of the game.
const baloo = Baloo_Bhaijaan_2({
  variable: "--font-baloo",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "تحدي الأنمي | Anime Challenge",
  description: "An anime and manga trivia game with questions from Open Trivia DB, in Arabic and English.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${baloo.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
