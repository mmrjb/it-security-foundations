import { useEffect, useRef, useState } from 'react';
import { Check, CircleCheck, CircleX, RotateCcw, Trophy, X } from 'lucide-react';
import { questions } from '../lib/protocol';

const bestKey = 'packetpath.quiz.web-request.best.v1';
const total = questions.length;

function readBest() {
  try {
    const saved = localStorage.getItem(bestKey);
    const value = Number(saved);
    if (saved && Number.isInteger(value) && value >= 0 && value <= total) return value;
  } catch {
    // Private browsing may disable storage. The quiz still works in memory.
  }
  return null;
}

export default function Quiz() {
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const question = questions[index];
  const chosen = answers[index];
  const answered = chosen !== undefined;
  const score = answers.filter((answer, i) => answer === questions[i].correct).length;
  const finished = index === total;
  const isRight = answered && chosen === question.correct;

  useEffect(() => { setBest(readBest()); }, []);
  useEffect(() => {
    if (answered) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [answered]);

  function choose(answer: number) {
    if (answered) return;
    setAnswers([...answers, answer]);
    if (index === total - 1) {
      const result = score + Number(answer === question.correct);
      const record = Math.max(best ?? 0, readBest() ?? 0, result);
      setBest(record);
      try {
        localStorage.setItem(bestKey, String(record));
      } catch {
        // Keep the score for this session if storage is unavailable.
      }
    }
  }

  function advance() {
    if (finished) setAnswers([]);
    setIndex(finished ? 0 : index + 1);
    requestAnimationFrame(() => title.current?.focus());
  }

  return (
    <>
      <header className="quiz-heading">
        <h1>Web request quiz</h1>
        {best !== null && (
          <span className="quiz-best"><Trophy size={17} aria-hidden />Best score {best}/{total}</span>
        )}
      </header>
      <section className="quiz-panel" aria-labelledby="quiz-prompt">
        {finished ? (
          <>
            <h2 id="quiz-prompt" ref={title} tabIndex={-1}>You got {score} out of {total} correct</h2>
            <p className="quiz-intro">
              {score === total
                ? 'You traced the request from the DNS lookup to the page loading.'
                : 'Review the answers you missed, then try the quiz again.'}
            </p>
            {questions.map((item, i) => answers[i] !== item.correct && (
              <div className="quiz-review" key={item.prompt}>
                <h3>{item.prompt}</h3>
                <p><CircleCheck size={18} aria-hidden />{item.choices[item.correct]}</p>
                <p>{item.explanation}</p>
              </div>
            ))}
            <button type="button" className="quiz-next" onClick={advance}>
              <RotateCcw size={17} aria-hidden />Try again
            </button>
          </>
        ) : (
          <>
            <div className="quiz-counter">
              <span>Question {index + 1} of {total}</span>
              <span>{score} correct</span>
            </div>
            <div className="quiz-progress" aria-hidden="true">
              {questions.map((item, i) => (
                <span key={item.prompt} data-state={i < answers.length
                  ? answers[i] === item.correct ? 'correct' : 'missed'
                  : i === index ? 'current' : 'upcoming'} />
              ))}
            </div>
            <h2 id="quiz-prompt" ref={title} tabIndex={-1}>{question.prompt}</h2>
            <div className="quiz-options" role="group" aria-labelledby="quiz-prompt">
              {question.choices.map((choice, i) => {
                const correct = answered && i === question.correct;
                const missed = chosen === i && !correct;
                return (
                  <button type="button" key={choice} onClick={() => choose(i)}
                    aria-disabled={answered} tabIndex={answered ? -1 : 0}
                    data-state={correct ? 'correct' : missed ? 'missed' : undefined}>
                    <span className="quiz-letter" aria-hidden>{String.fromCharCode(65 + i)}</span>
                    <span>{choice}</span>
                    {correct && <Check size={20} aria-label="Correct answer" />}
                    {missed && <X size={20} aria-label="Your answer was incorrect" />}
                  </button>
                );
              })}
            </div>
            <div ref={feedback} className="quiz-feedback">
              <div role="status" aria-atomic="true">
                {answered && (
                  <>
                    <strong data-state={isRight ? 'correct' : 'missed'}>
                      {isRight ? <CircleCheck size={19} aria-hidden /> : <CircleX size={19} aria-hidden />}
                      {isRight ? 'Correct' : 'Incorrect'}
                    </strong>
                    <p>{question.explanation}</p>
                  </>
                )}
              </div>
              {answered && (
                <button type="button" className="quiz-next" onClick={advance}>
                  {index === total - 1 ? 'See results' : 'Next question'}
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
