// =============================================================
//  Parcours de test automatisé (Playwright)
//
//  node tools/play.js <appareil> <préfixe> [étapes...]
//    appareil : iphone | iphonel (paysage) | ipad | ipadl (paysage)
//    préfixe  : début du nom des captures (écrites dans le dossier courant)
//
//  Le script fait toujours : écran titre → prénom « Jade » → intro → carte
//  → bulle de Pipou → premier lieu proposé. Puis il exécute les étapes :
//    click:<sélecteur CSS>     clic (forcé)
//    wait:<ms>                 attente
//    shot:<nom>                capture <préfixe>-<nom>.png
//    eval:<code JS>            exécuté dans la page (affiche le résultat)
//    go:'<écran>',{params}     navigation interne, ex. go:'place',{place:'cafe'}
//
//  Affiche « no errors » si aucune erreur console / JS n'a été vue.
//
//  Exemples :
//    node tools/play.js iphone t
//    node tools/play.js ipad t "go:'shop',{place:'boutique'}" "wait:800" "shot:shop"
//    node tools/play.js iphone t "eval:import('./js/minigames/runner.js').then(m=>m.startMinigame('catch','mia'))" "click:.modal .go" "wait:4000" "shot:catch"
// =============================================================
const { chromium, devices } = require('playwright');
const { setup, BASE } = require('./harness.js');

const DEVICES = {
  iphone: 'iPhone 13', iphonel: 'iPhone 13 landscape', ipad: 'iPad Pro 11', ipadl: 'iPad Pro 11 landscape',
};

(async () => {
  const [, , dev = 'iphone', prefix = 'p', ...steps] = process.argv;
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices[DEVICES[dev] || DEVICES.iphone], deviceScaleFactor: 1 });
  await setup(ctx);
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${prefix}-${n}.png` }); };

  await p.goto(BASE + 'index.html');
  await p.waitForTimeout(900);
  await shot('0splash');
  await p.click('#start-btn');
  await p.waitForTimeout(900);
  await shot('1intro');
  await p.fill('.intro-name', 'Jade');
  await p.click('.modal .ok');
  await p.waitForTimeout(600);
  await shot('2intro2');
  await p.click('.modal .ok');
  await p.waitForTimeout(1600);
  await shot('3map');
  await p.click('.pipou-btn', { force: true });
  await shot('4pipou');
  await p.click('.helper-bubble .btn', { force: true });
  await p.waitForTimeout(1800);
  await shot('5place');

  for (const s of steps) {
    try {
      if (s.startsWith('click:')) await p.click(s.slice(6), { timeout: 3000, force: true });
      else if (s.startsWith('wait:')) await p.waitForTimeout(+s.slice(5));
      else if (s.startsWith('shot:')) await shot(s.slice(5));
      else if (s.startsWith('eval:')) console.log('eval', await p.evaluate(s.slice(5)));
      else if (s.startsWith('go:')) await p.evaluate(`import('./js/ui/nav.js').then(m=>m.go(${s.slice(3)}))`);
    } catch (e) { errs.push('step ' + s + ': ' + e.message.split('\n')[0]); }
  }
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
