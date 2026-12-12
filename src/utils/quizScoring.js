const scoreQuiz = (quiz, answers) => {
  if (!Array.isArray(answers) || answers.length !== quiz.length) {
    throw new Error("Submit one answer for every quiz question");
  }

  answers.forEach((answer, index) => {
    const options = quiz[index]?.options;
    if (!Array.isArray(options) || !Number.isInteger(answer) || answer < 0 || answer >= options.length) {
      throw new Error(`Answer ${index + 1} is not a valid option`);
    }
  });

  const score = quiz.reduce((total, question, index) =>
    total + (answers[index] === question.correctIndex ? 1 : 0), 0
  );
  const total = quiz.length;
  return { score, total, percent: total ? Math.round((score / total) * 100) : 0, correctAnswers: quiz.map((question) => question.correctIndex) };
};

module.exports = { scoreQuiz };
