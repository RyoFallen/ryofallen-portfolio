// usage: node shoot.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
const [base, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const views = [['desktop', 1440, 900], ['mobile', 390, 844]];
for (const mode of ['vessel', 'ryofallen']) for (const [name, w, h] of views) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.addInitScript((m) => localStorage.setItem('rf-mode', m), mode);
  const p = await ctx.newPage();
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  const info = await p.evaluate(() => ({ mode: document.documentElement.dataset.mode, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight }));
  await p.screenshot({ path: `${out}/${mode}-${name}.png` }); if (name === 'mobile') await p.screenshot({ path: `${out}/${mode}-${name}-full.png`, fullPage: true });
  console.log(mode, name, JSON.stringify(info));
  await ctx.close();
}
await browser.close();
