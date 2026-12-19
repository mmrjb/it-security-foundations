import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { walkthroughs } from '../src/lib/walkthroughs.mjs';

const lessons = [
  '01-osi-and-tcp-ip',
  '02-ipv4-addressing-and-gateways',
  '03-practical-ipv4-subnetting',
  '04-dns-resolution',
];

test('every lesson animation has a usable player, original diagram and animated GIF', async ({page,request}) => {
  // This single test steps through all eight diagrams and decodes each animated GIF.
  test.slow();
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.setViewportSize({width:375, height:800});
  const visited = [];
  for (const slug of lessons) {
    await page.goto('lessons/'+slug+'/');
    const links = page.locator('.animation-links a[href^="#"]');
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) {
      await link.click();
      const figure = page.locator(await link.getAttribute('href'));
      const id = await figure.getAttribute('data-walkthrough');
      visited.push(id);
      const controls = figure.locator('.walk-player');
      await expect(controls).toBeVisible();
      await expect(figure.locator('.walk-play')).toHaveText('Play');
      await expect(figure.locator('.walk-prev')).toBeDisabled();
      await expect(figure.locator('.walk-stage svg')).toBeVisible();
      for (const [i,[title,caption]] of walkthroughs[id].steps.entries()) {
        if (i) await figure.locator('.walk-next').click();
        await expect(figure.locator('.walk-caption')).toHaveText(caption);
        await expect(figure.locator('.walk-stage')).toHaveAccessibleName(new RegExp('^Step '+(i+1)+' of '));
        await expect(figure.locator('svg text').first()).toHaveText(title);
        expect(await figure.evaluate(el=>el.scrollWidth <= el.clientWidth+1)).toBe(true);
      }
      await expect(figure.locator('.walk-next')).toBeDisabled();
      await figure.locator('.walk-prev').click();
      await expect(figure.locator('.walk-next')).toBeEnabled();
      const original = await request.get(await figure.getByText('Original diagram').getAttribute('href'));
      expect(original.headers()['content-type']).toContain('image/png');
      const gif = await request.get(await figure.locator('a[download]').getAttribute('href'));
      const info = await sharp(await gif.body(), {animated:true}).metadata();
      expect(info.format).toBe('gif');
      expect(info.pages).toBeGreaterThanOrEqual(walkthroughs[id].steps.length);
      expect(info.loop).toBe(0);
    }
  }
  expect(visited.sort()).toEqual(Object.keys(walkthroughs).sort());
});

test('step playback pauses and resumes as the packet crosses the local network', async ({page}) => {
  await page.goto('lessons/01-osi-and-tcp-ip/#walk-web-request-journey');
  const figure = page.locator('#walk-web-request-journey');
  const play = figure.locator('.walk-play');
  await expect(play).toHaveText('Pause');
  await play.click();
  for(let i=0;i<4;i++) await figure.locator('.walk-next').click();
  const marker = figure.locator('[data-packet]');
  const transform = await marker.getAttribute('transform');
  await play.click();
  await expect.poll(() => marker.getAttribute('transform')).not.toBe(transform);
  await play.click();
  const paused = await marker.getAttribute('transform');
  await page.waitForTimeout(300);
  expect(await marker.getAttribute('transform')).toBe(paused);
  await play.click();
  await expect(figure.locator('.walk-caption')).toHaveText(walkthroughs['web-request-journey'].steps[5][1],{timeout:8000});
});

test('without scripting the lesson shows an actual GIF or a still for reduced motion', async ({ browser, baseURL }) => {
  const page = await browser.newPage({baseURL, javaScriptEnabled:false});
  await page.goto('lessons/01-osi-and-tcp-ip/');
  const img = page.locator('.walk-stage img').first();
  await expect(img).toBeVisible();
  expect(await img.evaluate(el=>el.currentSrc)).toContain('web-request-journey.gif');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>img.evaluate(el=>el.currentSrc)).toContain('web-request-journey.png');
  await page.close();
});
