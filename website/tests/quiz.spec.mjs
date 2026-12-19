import { test, expect } from '@playwright/test';
import { questionBank } from '../src/lib/questions.ts';
import { drawRound, practiceSize } from '../src/lib/quiz.ts';

const topics = Object.keys(questionBank);
const labs = {lab: './', dhcp: 'labs/dhcp/'};
const lessons = topics.filter(id => !Object.hasOwn(labs, id));
const bank = new Map(topics.flatMap(id =>
  questionBank[id].map(question => [question.prompt, { ...question, id }])
));

test('each topic has two fresh rounds and shuffling keeps the correct answer', () => {
  const sources = topics.map(id => ({ id }));
  const original = JSON.stringify(questionBank);
  expect(bank.size).toBe(Object.values(questionBank).flat().length);
  for (const id of topics) {
    for (const question of questionBank[id]) {
      expect(new Set(question.choices).size).toBe(3);
      expect(question.choices[question.correct]).toBeTruthy();
      expect(question.explanation).toBeTruthy();
    }
    const first = drawRound(sources, id);
    const second = drawRound(sources, id, first.map(q => q.prompt));
    expect(first).toHaveLength(practiceSize);
    const all = [...first, ...second];
    expect(new Set(all.map(q => q.prompt)).size).toBe(2 * practiceSize);
    for (const q of all) {
      const expected = bank.get(q.prompt);
      expect(expected.id).toBe(id);
      expect(q.choices[q.correct]).toBe(expected.choices[expected.correct]);
    }
  }
  expect(JSON.stringify(questionBank)).toBe(original);
});

async function playRound(page, {total = practiceSize, missFirst = false} = {}) {
  const items = [];
  for (let i = 0; i < total; i++) {
    await expect(page.locator('.quiz-counter')).toContainText('Question '+(i+1)+' of '+total);
    const question = bank.get(await page.locator('#quiz-prompt').textContent());
    items.push(question);
    const miss = missFirst && i === 0;
    const answer = question.choices[miss ? (question.correct + 1) % 3 : question.correct];
    const options = page.locator('.quiz-options');
    await options.getByText(answer, {exact: true}).click();
    await expect(options.locator('[data-state=correct]')).toContainText(question.choices[question.correct]);
    await expect(page.locator('.quiz-feedback strong')).toHaveText(miss ? 'Incorrect' : 'Correct');
    await expect(page.locator('.quiz-feedback p')).toHaveText(question.explanation);
    await page.locator('.quiz-next').click();
  }
  await expect(page.locator('#quiz-prompt')).toContainText((total - Number(missFirst))+' out of '+total);
  return items;
}

test('mixed practice covers each topic once, reviews mistakes and saves the best result', async ({page}) => {
  const total = topics.length;
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('packetpath.quiz.mixed.best.v1','5'));
  await page.getByRole('link', {name:'Quiz',exact:true}).click();
  await expect(page.getByLabel('Quiz topic')).toHaveValue('mixed');
  await expect(page.locator('.quiz-source')).not.toBeEmpty();
  await expect(page.locator('.quiz-best')).toHaveCount(0);
  const first = await playRound(page, {total, missFirst: true});
  expect(first.map(q => q.id).sort()).toEqual([...topics].sort());
  await expect(page.locator('.quiz-review')).toHaveCount(1);
  const review = labs[first[0].id] ?? 'lessons/'+first[0].id+'/';
  await expect(page.locator('.quiz-review a')).toHaveAttribute('href', new URL(review, new URL('../', page.url())).pathname);
  await page.getByRole('button', {name:'Try again'}).click();
  const second = await playRound(page, {total});
  expect(second.some(item => first.includes(item))).toBe(false);
  await page.reload();
  await expect(page.locator('.quiz-best')).toContainText(total+'/'+total);
  await page.getByLabel('Quiz topic').selectOption('lab');
  await expect(page.locator('.quiz-best')).toHaveCount(0);
  await expect(page).toHaveURL(/quiz\/\?topic=lab$/);
});

test('each lesson opens its own five-question quiz from the index and article', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto('lessons/');
  const links = page.locator('.lesson-list .lesson-quiz');
  await expect(links).toHaveCount(lessons.length);
  for (const [i, id] of lessons.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', new RegExp('quiz/\\?topic='+id+'$'));
  }
  for (const id of lessons) {
    await page.goto('lessons/'+id+'/');
    const link = page.getByRole('link', {name:'Take lesson quiz'});
    await expect(page.locator('article > .lesson-quiz')).toHaveAttribute('href', await link.getAttribute('href'));
    await link.click();
    await expect(page.getByLabel('Quiz topic')).toHaveValue(id);
    await expect(page.locator('.quiz-best')).toHaveCount(0);
    const items = await playRound(page);
    expect(items.every(q => q.id === id)).toBe(true);
    await expect(page.locator('.quiz-best')).toContainText('5/5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('web request quiz keeps its existing score, resets on shuffle and supports switching topics', async ({page}) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('packetpath.quiz.web-request.best.v1','3'));
  await page.getByRole('link', {name:'Take lab quiz'}).click();
  const picker = page.getByLabel('Quiz topic');
  await expect(picker).toHaveValue('lab');
  await expect(page.locator('.quiz-best')).toContainText('3/5');
  const prompt = await page.locator('#quiz-prompt').textContent();
  await page.locator('.quiz-options button').first().click();
  await page.getByRole('button', {name:'New round'}).click();
  await expect(page.locator('.quiz-feedback strong')).toHaveCount(0);
  const items = await playRound(page);
  expect(items.every(q => q.id === 'lab' && q.prompt !== prompt)).toBe(true);
  await picker.selectOption('mixed');
  await expect(page).toHaveURL(/quiz\/$/);
  await expect(page.locator('.quiz-best')).toHaveCount(0);
  await page.goto('quiz/?topic=unknown');
  await expect(picker).toHaveValue('mixed');
  await expect(page.locator('.quiz-counter')).toContainText('Question 1 of '+topics.length);
});

test('DHCP quiz returns to its lab and saves a separate score', async ({page, baseURL}) => {
  await page.goto(labs.dhcp);
  await page.getByRole('link', {name:'Take lab quiz'}).click();
  const picker = page.getByLabel('Quiz topic');
  await expect(picker).toHaveValue('dhcp');
  await expect(page.locator('.quiz-description')).toHaveText('5 random questions from this lab.');
  const items = await playRound(page, {missFirst: true});
  expect(items.every(q => q.id === 'dhcp')).toBe(true);
  await expect(page.locator('.quiz-review a')).toHaveAttribute('href', new URL(labs.dhcp, baseURL).pathname);
  await picker.selectOption({label:'Web request lab'});
  await expect(page.locator('.quiz-best')).toHaveCount(0);
  await picker.selectOption({label:'DHCP lab'});
  await expect(page.locator('.quiz-best')).toContainText('4/5');
  await expect(page).toHaveURL(/quiz\/\?topic=dhcp$/);
});
