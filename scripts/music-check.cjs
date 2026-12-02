const { execSync } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(path.join(process.env.PLAYWRIGHT_PATH || execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright'));
const real = process.argv.includes('--live');
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await page.addInitScript(() => localStorage.setItem('tincture.v1', JSON.stringify({ settings: { onboarded: true } })));
    if (!real) {
      await page.route('https://www.youtube.com/**', route => route.fulfill({ contentType: 'application/javascript', body: `window.YT={Player:class {constructor(node,opts){this.frame=document.createElement('iframe');this.frame.title='Mock YouTube';node.replaceWith(this.frame);window.musicEnd=()=>opts.events.onStateChange({data:0});setTimeout(()=>opts.events.onReady({target:this}),0)}getIframe(){return this.frame}playVideo(){}destroy(){this.frame.remove()}}};window.onYouTubeIframeAPIReady();` }));
      await page.route('https://www.googleapis.com/**', route => route.fulfill({ json: { items: [{ id: { videoId: 'dQw4w9WgXcQ' }, snippet: { title: 'Test song', channelTitle: 'Test artist' } }] } }));
    }
    await page.goto(process.env.TINCTURE_URL || 'http://127.0.0.1:4173');
    await page.getByRole('button', { name: 'Open music' }).click();
    await page.getByLabel('Song, artist or YouTube link').fill(real ? (process.env.MUSIC_TEST_LINK || 'Daft Punk Get Lucky') : 'test');
    await page.getByRole('button', { name: 'Search / add' }).click();
    if (real && !process.env.MUSIC_TEST_LINK) {
      await page.waitForFunction(() => document.querySelector('[aria-label="YouTube results"]') || /unavailable|quota|failed/i.test(document.querySelector('.music [role="status"]')?.textContent || ''), { timeout: 30000 });
      const count = await page.locator('[aria-label="YouTube results"] > li').count();
      console.log('LIVE search results:', count);
      if (!count) throw new Error(await page.locator('.music [role="status"]').innerText());
    }
    if (!process.env.MUSIC_TEST_LINK) await page.getByRole('button', { name: /^Play / }).first().click();
    await page.locator('.music__video iframe').waitFor({ timeout: 20000 });
    if (real) {
      await page.waitForTimeout(5000);
      for (let index = 1; index < Math.min(4, await page.getByRole('button', { name: /^Play / }).count()); index++) {
        if (!(await page.locator('.music__playing').innerText()).includes('cannot play here')) break;
        await page.getByRole('button', { name: /^Play / }).nth(index).click();
        await page.waitForTimeout(6000);
      }
      console.log('LIVE player status:', await page.locator('.music__playing').innerText());
      console.log('LIVE YouTube frame:', await page.locator('.music__video iframe').getAttribute('src').then(s => s?.split('?')[0]));
      await page.screenshot({ path: 'docs/music-preview.png', fullPage: true });
      const videoFrame = page.frames().find(frame => frame.url().includes('youtube.com/embed/'));
      const playback = videoFrame ? await videoFrame.evaluate(() => { const v = document.querySelector('video'); return v ? { time: v.currentTime, paused: v.paused, ready: v.readyState } : null; }) : null;
      console.log('LIVE playback evidence:', playback);
    } else {
      await page.getByRole('button', { name: /^Queue / }).click();
      await page.getByRole('heading', { name: 'Up next · 1' }).waitFor();
      await page.evaluate(() => window.musicEnd());
      assert.equal(await page.getByRole('heading', { name: 'Up next · 1' }).count(), 0);
      await page.getByRole('button', { name: 'Tasks', exact: true }).click();
      assert.equal(await page.locator('.music__video iframe').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole('button', { name: 'Close music' }).click();
      assert.equal(await page.locator('.music__video iframe').count(), 0);
      await page.getByRole('button', { name: 'Open music' }).click();
      await page.getByLabel('Song, artist or YouTube link').fill('https://youtu.be/abcdefghijk');
      await page.getByRole('button', { name: 'Search / add' }).click();
      await page.locator('.music__video iframe').waitFor();
      await page.route('https://www.googleapis.com/**', route => route.fulfill({ status: 403, json: { error: { errors: [{ reason: 'quotaExceeded' }] } } }));
      await page.getByLabel('Song, artist or YouTube link').fill('quota test');
      await page.getByRole('button', { name: 'Search / add' }).click();
      await page.getByText('YouTube search quota is used up for today. Paste a song link instead.').waitFor();
      console.log('PASS music: search, play, queue, automatic advance, view persistence, close, links, quota fallback, 360px');
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
