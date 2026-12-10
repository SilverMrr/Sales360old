// =============================================================
//  Régénère les icônes de l'app à partir du dessin de Pipou
//  node tools/icon.js   → assets/icons/icon-512.png (puis lancer montage/resize, voir REPRISE.md)
// =============================================================
const path = require('path');
const { chromium } = require('playwright');
const { setup, BASE, ROOT } = require('./harness.js');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await setup(ctx);
  const p = await ctx.newPage();
  await p.goto(BASE + 'index.html');
  await p.evaluate(async () => {
    const { pipouSvg } = await import('./js/art/scenes.js');
    document.body.innerHTML = `<div id="ic" style="position:fixed;inset:0;width:512px;height:512px;overflow:hidden;
      background:radial-gradient(circle at 50% 28%, #FFF6D8 0, rgba(255,246,216,0) 45%), linear-gradient(180deg,#8FDDF0 0%,#BDEBFF 45%,#FFD1E6 100%);">
      <div style="position:absolute;left:0;right:0;bottom:0;height:150px;background:radial-gradient(ellipse 70% 100% at 50% 100%, #FFE29A 0 55%, transparent 56%)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:118px;background:radial-gradient(ellipse 58% 100% at 50% 100%, #7ED987 0 60%, transparent 61%)"></div>
      <div style="position:absolute;left:66px;top:70px;width:380px">${pipouSvg('happy')}</div>
      <div style="position:absolute;left:96px;top:84px;font-size:50px">✨</div>
      <div style="position:absolute;right:96px;top:296px;font-size:40px">⭐</div>
    </div>`;
    document.body.style.cssText = 'margin:0;background:none';
    document.querySelector('#ic svg').style.width = '100%';
  });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(ROOT, 'assets/icons/icon-512.png'), clip: { x: 0, y: 0, width: 512, height: 512 } });
  await b.close();
  console.log('icon-512.png écrit. Tailles dérivées : python3 tools/icons.py');
})();
