import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, CircleCheck, CircleX, RotateCcw, Shuffle, Trophy, X } from 'lucide-react';
import { drawRound, type Topic } from '../lib/quiz';

function bestKey(scope: string, total: number) {
  // Mixed rounds grow when another topic is added. Only compare like-sized rounds.
  if (scope === 'mixed') return 'packetpath.quiz.mixed.' + total + '.best.v1';
  // Preserve scores from the original five-question web request quiz.
  return 'packetpath.quiz.' + (scope === 'lab' ? 'web-request' : scope) + '.best.v1';
}

function readBest(scope: string, total: number) {
  try {
    const saved = localStorage.getItem(bestKey(scope, total));
    const value = Number(saved);
    if (saved && Number.isInteger(value) && value >= 0 && value <= total) return value;
  } catch {
    // Private browsing may disable storage. The quiz still works in memory.
  }
  return null;
}

function previousPrompts(scope: string): string[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem('packetpath.last.' + scope) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function Quiz({ topics }: { topics: Topic[] }) {
  const [scope, setScope] = useState(() => {
    const id = new URLSearchParams(location.search).get('topic');
    return topics.find(topic => topic.id === id)?.id ?? 'mixed';
  });
  const [questions, setQuestions] = useState(() => drawRound(topics, scope, previousPrompts(scope)));
  const total = questions.length;
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [best, setBest] = useState(() => readBest(scope, total));
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const question = questions[index];
  const chosen = answers[index];
  const answered = chosen !== undefined;
  const score = answers.filter((answer, i) => answer === questions[i].correct).length;
  const finished = index === total;
  const isRight = answered && chosen === question.correct;

  useEffect(() => {
    try {
      sessionStorage.setItem('packetpath.last.' + scope, JSON.stringify(questions.map(q => q.prompt)));
    } catch {
      // Retrying still works without browser storage.
    }
  }, [scope, questions]);
  useEffect(() => {
    if (answered) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [answered]);

  function choose(answer: number) {
    if (answered) return;
    setAnswers([...answers, answer]);
    if (index === total - 1) {
      const result = score + Number(answer === question.correct);
      const record = Math.max(best ?? 0, readBest(scope, total) ?? 0, result);
      setBest(record);
      try {
        localStorage.setItem(bestKey(scope, total), String(record));
      } catch {
        // Keep the score for this session if storage is unavailable.
      }
    }
  }

  function advance() {
    setIndex(index + 1);
    requestAnimationFrame(() => title.current?.focus());
  }

  function startRound(next: string) {
    const retry = scope === next;
    const previous = retry ? questions.map(item => item.prompt) : previousPrompts(next);
    const round = drawRound(topics, next, previous);
    setScope(next);
    setQuestions(round);
    setIndex(0);
    setAnswers([]);
    if (retry) {
      requestAnimationFrame(() => title.current?.focus());
    } else {
      setBest(readBest(next, round.length));
      const url = new URL(location.href);
      if (next === 'mixed') url.searchParams.delete('topic');
      else url.searchParams.set('topic', next);
      history.replaceState(history.state, '', url);
    }
  }

  return (
    <>
      <header className="quiz-heading">
        <h1>Practice quiz</h1>
        {best !== null && (
          <span className="quiz-best"><Trophy size={17} aria-hidden />Best score {best}/{total}</span>
        )}
      </header>
      <div className="quiz-tools">
        <label className="quiz-picker">
          <select aria-label="Quiz topic" value={scope} onChange={event => startRound(event.target.value)}>
            <option value="mixed">Mixed practice</option>
            {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden />
        </label>
        <button type="button" className="quiz-shuffle" onClick={() => startRound(scope)}>
          <Shuffle size={17} aria-hidden />New round
        </button>
      </div>
      <p className="quiz-description">
        {scope === 'mixed' ? 'One question from each lesson and each protocol lab.'
          : total + ' random questions from this ' + questions[0].topic.kind + '.'}
      </p>
      <section className="quiz-panel" aria-labelledby="quiz-prompt">
        {finished ? (
          <>
            <h2 id="quiz-prompt" ref={title} tabIndex={-1}>You got {score} out of {total} correct</h2>
            <p className="quiz-intro">
              {score === total
                ? 'Perfect score! Try a fresh set of questions or choose another topic.'
                : 'Review the answers you missed, then try the quiz again.'}
            </p>
            {questions.map((item, i) => answers[i] !== item.correct && (
              <div className="quiz-review" key={item.prompt}>
                <h3>{item.prompt}</h3>
                <p><CircleCheck size={18} aria-hidden />{item.choices[item.correct]}</p>
                <p>{item.explanation}</p>
                <a href={item.topic.url}>Review {item.topic.label}</a>
              </div>
            ))}
            <button type="button" className="quiz-next" onClick={() => startRound(scope)}>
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
            {scope === 'mixed' && <span className="quiz-source">{question.topic.label}</span>}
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
