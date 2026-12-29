'use strict';
/* iPhone denemesi, Safari'nin motoruyla (Playwright WebKit): node deneme/iphone/sunucu.js 8300 açıkken → sayfa sonucu sunucuya kendisi yollar.
   npm i --no-save playwright@1.56.1 && npx playwright install --with-deps webkit */
const { webkit, devices } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
(async () => {
  const c = await webkit.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'wk-')), { ...devices['iPhone 15'] });
  const p = c.pages()[0] || await c.newPage();
  p.on('console', (m) => console.error('sayfa:', m.text().slice(0, 300))); p.on('pageerror', (e) => console.error('hata:', e.message));
  await p.goto('http://localhost:8300/deneme.html');
  await new Promise((r) => setTimeout(r, 400e3));
})().catch((e) => { console.error(e); process.exit(1); });
