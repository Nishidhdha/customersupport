function evaluateResponse(correctAnswer, userAnswer) {
  if (correctAnswer === userAnswer) {
    return { score: 100, riskReduction: 15 };
  } else {
    return { score: 40, riskReduction: -10 };
  }
}

module.exports = { evaluateResponse };
