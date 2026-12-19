import { test, expect } from '@playwright/test';

const route = 'labs/dhcp/';
const messages = ['DHCPDISCOVER', 'DHCPOFFER', 'DHCPREQUEST', 'DHCPACK'];

async function waitForLab(page) {
  await page.locator('astro-island[ssr]').first().waitFor({state:'detached'});
}

test('switch labs and trace a lease from discovery to acknowledgment', async ({page}) => {
  await page.goto('./');
  const labs = page.getByRole('navigation', {name:'Protocol labs'});
  await labs.getByRole('link', {name:'DHCP lease'}).click();
  await expect(page).toHaveURL(/\/labs\/dhcp\/$/);
  await waitForLab(page);
  const next = page.getByRole('button', {name:'Next step'});
  for (const [i, message] of messages.entries()) {
    if (i) await next.click();
    await expect(page.locator('.packet-tag')).toHaveText(message);
    await expect(page.locator('.index-label')).toContainText('Step '+(i+1)+' of 4');
    await expect(page.locator('.client .machine-id')).toContainText(i === 3 ? '192.0.2.10' : '0.0.0.0');
    const addresses = i % 2 === 0
      ? ['0.0.0.0:68', '255.255.255.255:67']
      : ['192.0.2.2:67', '255.255.255.255:68'];
    await expect(page.locator('.inspector dd')).toContainText(addresses);
  }
  await expect(next).toBeDisabled();
  await expect(page.locator('.examine')).toContainText(/(8|eight)[ -]?h/i);
  await page.getByRole('button', {name:'OSI model'}).click();
  await expect(page.locator('.osi [aria-current]')).toContainText('Application');
  await labs.getByRole('link', {name:'Web request'}).click();
  await expect(page.locator('.packet-tag')).toHaveText('DNS query');
});

test('timeout leaves the client unconfigured and renewal uses unicast', async ({page}) => {
  await page.goto(route);
  await waitForLab(page);
  const scenario = page.locator('.scenario select');
  const client = page.locator('.client .machine-id');
  await scenario.selectOption('timeout');
  await page.getByRole('button', {name:'Next step'}).click();
  await expect(page.locator('.index-label')).toContainText('Step 2 of 2');
  await expect(page.locator('.in-flight')).toBeHidden();
  await expect(client).toContainText('0.0.0.0');
  await scenario.selectOption('renew');
  await expect(page.locator('.packet-tag')).toHaveText('DHCPREQUEST');
  await expect(client).toContainText('192.0.2.10');
  const details = page.locator('.inspector dd');
  await expect(details).toContainText(['192.0.2.10:68', '192.0.2.2:67']);
  await page.locator('.timeline').getByRole('button', {name:'ACK'}).click();
  await expect(details).toContainText(['192.0.2.2:67', '192.0.2.10:68']);
  await scenario.selectOption('success');
  await expect(page.locator('.packet-tag')).toHaveText('DHCPDISCOVER');
  await expect(client).toContainText('0.0.0.0');
});

test('playback finishes a timeout without fabricating a reply and replays discovery', async ({page}) => {
  await page.goto(route);
  await waitForLab(page);
  await page.locator('.scenario select').selectOption('timeout');
  await page.locator('.speed select').selectOption('2');
  await page.locator('.play').click();
  await expect(page.locator('.play')).toHaveText('Replay', {timeout: 10000});
  await expect(page.locator('.packet-tag')).toHaveText('Timeout');
  await expect(page.locator('.in-flight')).toHaveCount(0);
  await page.locator('.play').click();
  await expect(page.locator('.packet-tag')).toHaveText('DHCPDISCOVER');
  await expect(page.locator('.in-flight')).toBeVisible();
});

test('DHCP messages and host labels fit on phones and tablets', async ({page}) => {
  await page.goto(route);
  await waitForLab(page);
  for (const width of [320, 390, 800]) {
    await page.setViewportSize({width,height:800});
    await page.evaluate(() => document.fonts.ready);
    for (const name of ['Discover','Offer','Request','ACK']) {
      await page.locator('.timeline').getByRole('button', {name,exact:true}).click();
      const collisions = await page.locator('.network').evaluate(panel => {
        const bounds = panel.getBoundingClientRect();
        const labels = [...panel.querySelectorAll('.machine-id, .dhcp-row, .url, .expand')];
        return labels.filter((el, i) => {
          const a = el.getBoundingClientRect();
          if (a.left < bounds.left || a.right > bounds.right || a.top < bounds.top || a.bottom > bounds.bottom) return true;
          return labels.slice(i+1).some(other => {
            const b = other.getBoundingClientRect();
            return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          });
        }).map(el => el.textContent);
      });
      expect(collisions,name+' at '+width).toEqual([]);
    }
  }
});

test('the four DHCP steps remain readable without JavaScript', async ({browser,baseURL}) => {
  const page = await browser.newPage({baseURL,javaScriptEnabled:false});
  await page.goto(route);
  const steps = page.locator('main noscript ol:visible > li');
  await expect(steps).toHaveCount(4);
  await expect(steps).toContainText(messages);
  await expect(page.locator('.lease-clock time')).toHaveText(['0 hours', '4 hours', '7 hours', '8 hours']);
  await expect(page.locator('.lab-frame')).toBeHidden();
  await page.close();
});
