import { test, expect } from '@playwright/test';

async function open(page, url = './') {
  await page.goto(url);
  await page.locator('astro-island[ssr]').first().waitFor({ state: 'detached' });
}

test('steps and protocols follow a complete HTTPS request', async ({page}) => {
  await open(page);
  const marker = page.locator('.index-label');
  const next = page.getByRole('button', { name: 'Next step' });
  for (const [i, message] of [
    'DNS query', 'DNS answer', 'SYN', 'SYN-ACK', 'ACK', 'ClientHello', 'ServerHello + cert',
    'Finished', 'GET /', '200 OK'
  ].entries()) {
    if (i) await next.click();
    await expect(marker).toContainText('Step '+(i+1)+' of 10');
    await expect(page.locator('.packet-tag')).toHaveText(message);
    await expect(page.locator('.inspector dd').first()).not.toBeEmpty();
  }
  await expect(next).toBeDisabled();
  await page.keyboard.press('ArrowLeft');
  await expect(marker).toContainText('Step 9 of 10');
  await page.getByRole('button', {name:'OSI model'}).click();
  await expect(page.locator('.osi [aria-current]')).toContainText('Application');
  await page.getByRole('button', {name:'TCP',exact:true}).click();
  await expect(page.locator('.osi [aria-current]')).toContainText('Transport');
  await page.getByRole('button', {name:'Restart from the first step'}).click();
  await expect(marker).toContainText('Step 1 of 10');
});

test('playback moves the packet, pauses, resumes, stops on failure and replays', async ({page}) => {
  await open(page);
  await page.locator('.scenario select').selectOption('dns');
  await page.locator('.speed select').selectOption('2');
  await page.locator('.play').click();
  const x = () => page.locator('.in-flight').evaluate(el => el.getBoundingClientRect().x);
  await expect.poll(x, {timeout: 2000}).toBeLessThan(400);
  const start = await x();
  await expect.poll(x, {timeout: 2000}).toBeGreaterThan(start + 24);
  await page.locator('.play').click();
  await expect(page.locator('.play')).toHaveText('Play');
  // Let the browser paint the last animation frame queued before the pause.
  await page.evaluate(() => new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
  const paused = await x();
  await page.waitForTimeout(300);
  expect(await x()).toBeCloseTo(paused, 0);
  await page.locator('.play').click();
  await expect(page.locator('.play')).toHaveText('Replay', {timeout: 8500});
  await expect(page.locator('.packet-tag')).toHaveText('SERVFAIL');
  await expect(page.getByRole('button', {name:'TCP',exact:true})).toBeDisabled();
  await page.locator('.play').click();
  await expect(page.locator('.index-label')).toContainText('Step 1 of 2');
  await page.locator('.scenario select').selectOption('tls');
  await page.getByRole('button', {name:'TLS', exact:true}).click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.packet-tag')).toHaveText('TLS alert');
  await expect(page.locator('.inspector')).toContainText('certificate_expired');
  await expect(page.getByRole('button', {name:'HTTP',exact:true})).toBeDisabled();
  await expect(page.locator('.play')).toHaveText('Play');
});

test('diagram keeps host and packet labels clear on phones and desktops', async ({page}) => {
  await open(page);
  for (const width of [320, 390, 600, 700, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({width,height:800});
    await page.evaluate(() => document.fonts.ready);
    for (const stage of ['DNS','TLS']) {
      await page.getByRole('button', {name:stage,exact:true}).click();
      await page.getByRole('button', {name:'Next step'}).click();
      const clashes = await page.evaluate(() => {
        const labels = [...document.querySelectorAll('.url, .machine-id, .packet-tag')];
        const bounds = document.querySelector('.network').getBoundingClientRect();
        const errors = [];
        for (const [i, label] of labels.entries()) {
          const a = label.getBoundingClientRect();
          if (a.x < bounds.x || a.right > bounds.right || a.bottom > bounds.bottom || a.y < bounds.y)
            errors.push('clipped '+label.textContent);
          for (const other of labels.slice(i+1)) {
            const b = other.getBoundingClientRect();
            if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
              errors.push(label.textContent+' overlaps '+other.textContent);
          }
        }
        if (document.querySelector('.player').scrollWidth > bounds.width+1) errors.push('controls overflow');
        return errors;
      });
      expect(clashes,stage+' at '+width).toEqual([]);
    }
  }
});

test('expanded diagram and reduced motion keep the step readable', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.getByRole('button', {name:'Expand diagram'}).click();
  await expect(page.locator('.caption')).toContainText('DNS lookup');
  await page.getByRole('button', {name:'HTTP',exact:true}).click();
  const x = () => page.locator('.in-flight').evaluate(el => el.getBoundingClientRect().x);
  const position = await x();
  await page.locator('.play').click();
  await page.waitForTimeout(400);
  expect(await x()).toBeCloseTo(position, 0);
  await page.locator('.play').click();
  await page.getByRole('button', {name:'Exit expanded view'}).click();
  await expect(page.locator('.caption')).toHaveCount(0);
});

test('theme persists through lesson navigation, diagrams load and links work', async ({page}) => {
  await open(page);
  await page.locator('.theme-switch').click();
  await page.getByRole('link', {name:'Lessons',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  const articles = await page.locator('.lesson-list a').evaluateAll(as => as.map(a => a.href));
  expect(articles.length).toBeGreaterThanOrEqual(3);
  for (const url of articles) {
    await page.goto(url);
    await expect(page.locator('article h1')).not.toBeEmpty();
    const broken = await page.evaluate(() => {
      const bad = Array.from(document.images).filter(i => !i.naturalWidth).map(i => i.src);
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        if (!document.getElementById(a.hash.slice(1))) bad.push(a.href);
      }
      return bad;
    });
    expect(broken).toEqual([]);
  }
});

test('quiz gives feedback, saves the best score and resets', async ({page}) => {
  await open(page, 'quiz/');
  for (const answer of [1,0,2,1,0]) {
    await page.locator('.quiz-options button').nth(answer).click();
    await expect(page.locator('.quiz-feedback strong')).toHaveText('Correct');
    await page.locator('.quiz-next').click();
  }
  await expect(page.locator('#quiz-prompt')).toContainText('5 out of 5');
  await page.getByRole('button', {name:'Try again'}).click();
  await expect(page.locator('.quiz-counter')).toContainText('Question 1 of 5');
  await page.reload();
  await expect(page.locator('.quiz-best')).toContainText('5/5');
});
