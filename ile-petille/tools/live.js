// =============================================================
//  Test du site en ligne : chargement, service worker, mode hors ligne
//  node tools/live.js [url]      (par défaut https://ile-petille.netlify.app/)
//  Écrit live-online.png et live-offline.png dans le dossier courant.
// =============================================================
const { chromium, devices } = require('playwright');

(async () => {
  const url = process.argv[2] || 'https://ile-petille.netlify.app/';
  const px = process.env.HTTPS_PROXY || process.env.https_proxy;
  const b = await chromium.launch(px ? { proxy: { server: px } } : {});
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, ignoreHTTPSErrors: !!px });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const sw = await p.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration();
    const keys = await caches.keys();
    const n = keys.length ? (await (await caches.open(keys[0])).keys()).length : 0;
    return { registered: !!r, active: !!(r && r.active), caches: keys, cachedFiles: n };
  });
  console.log('Service worker :', JSON.stringify(sw));
  await p.click('#start-btn');
  await p.waitForTimeout(800);
  await p.fill('.intro-name', 'Test');
  await p.click('.modal .ok'); await p.waitForTimeout(500);
  await p.click('.modal .ok'); await p.waitForTimeout(1500);
  await p.screenshot({ path: 'live-online.png' });

  await ctx.setOffline(true);
  await p.reload({ waitUntil: 'load' }).catch((e) => errs.push('reload: ' + e.message));
  await p.waitForTimeout(1500);
  await p.click('#start-btn').catch((e) => errs.push('hors ligne : ' + e.message.split('\n')[0]));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'live-offline.png' });
  // l'échec du script injecté par Netlify (/.netlify/scripts/...) hors ligne est normal
  console.log(errs.filter((e) => !/\.netlify\/scripts|ERR_INTERNET_DISCONNECTED/.test(e)).join('\n') || 'no errors');
  await b.close();
})();
