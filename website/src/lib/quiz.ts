import { questionBank, type Question } from './questions';

export interface Topic {
  id: string;
  kind: 'lesson' | 'lab';
  label: string;
  url: string;
}

export const practiceSize = 5;

function shuffle<T>(values: T[]): T[] {
  const result = values.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function prepare(item: Question, topic: Topic) {
  const order = shuffle(item.choices.map((_, i) => i));
  return {
    ...item, topic,
    choices: order.map(i => item.choices[i]),
    correct: order.indexOf(item.correct),
  };
}

// Draw without replacement. Prefer new prompts when repeating the same quiz.
export function drawRound(topics: Topic[], scope: string, previous: string[] = []) {
  const focused = topics.find(topic => topic.id === scope);
  const selected = focused ? [focused] : shuffle(topics);
  return selected.flatMap(topic => {
    const pool = shuffle(questionBank[topic.id]);
    const fresh = pool.filter(item => !previous.includes(item.prompt));
    const repeated = pool.filter(item => previous.includes(item.prompt));
    return [...fresh, ...repeated].slice(0, focused ? practiceSize : 1)
      .map(item => prepare(item, topic));
  });
}
