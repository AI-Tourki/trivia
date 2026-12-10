// Fisher–Yates; `random` is injectable so tests are predictable.
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Shuffles each question's answers so the right one is never in the same slot as on the question before.
// A plain shuffle can land it in the same slot twice in a row, which players notice; then it moves one over.
export function orderAnswers<T>(
  questions: { correct: T; wrong: T[] }[],
  random: () => number = Math.random,
): { answers: T[]; correctIndex: number }[] {
  let previousSlot = -1;
  return questions.map(({ correct, wrong }) => {
    const answers = shuffle([correct, ...wrong], random);
    let correctIndex = answers.indexOf(correct);
    if (correctIndex === previousSlot) {
      const nextSlot = (correctIndex + 1) % answers.length;
      [answers[correctIndex], answers[nextSlot]] = [answers[nextSlot], answers[correctIndex]];
      correctIndex = nextSlot;
    }
    previousSlot = correctIndex;
    return { answers, correctIndex };
  });
}
