const { chromium } = require('playwright');
(async () => {
  const dir = process.argv[2], b = await chromium.launch();
  for (const [scale, name] of [[2, 'poster-print.png'], [1, 'poster-share.png']]) {
    const p = await b.newPage({ viewport: { width: 1240, height: 1754 }, deviceScaleFactor: scale });
    await p.goto('file://' + dir + '/poster.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const over = await p.evaluate(() => { const g = document.querySelector('.perks').getBoundingClientRect(), c = document.querySelector('.cta').getBoundingClientRect(); return [Math.round(g.bottom), Math.round(c.top)]; });
    console.log(name, 'perks bottom / cta top', over);
    await p.screenshot({ path: dir + '/' + name });
    if (scale === 2) await p.pdf({ path: dir + '/Raj Creation poster (A4 print).pdf', format: 'A4', printBackground: true, scale: 0.6398 });
  }
  await b.close();
})();
