const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { abrir, SITIO } = require('./ayuda');

const PAGINAS = ['index', 'nosotros', 'maquinas', 'modalidades', 'bebidas', 'servicio'];

test('nosotros, modalidades y servicio despliegan su contenido', async () => {
  for (const nombre of ['nosotros', 'modalidades', 'servicio']) {
    const { page, cerrar } = await abrir(`${nombre}.html`);
    try {
      const bloque = page.locator('details').first();
      assert.strictEqual(await bloque.locator('p').first().isVisible(), false);
      await bloque.locator('summary').click();
      assert.ok(await bloque.locator('p').first().isVisible());
      if (nombre === 'modalidades') {
        assert.deepStrictEqual(await page.locator('summary').allInnerTexts(), ['Venta por bebidas', 'Empresarial', 'Venta al público']);
      }
    } finally { await cerrar(); }
  }
});

test('las seis páginas: misma cabecera y pie, sin roturas, caben en 360 px', async () => {
  let comun;
  for (const nombre of PAGINAS) {
    const { page, cerrar } = await abrir(`${nombre}.html`, { viewport: { width: 360, height: 740 } });
    try {
      const actual = await page.evaluate(() => (document.querySelector('.cabecera').outerHTML + document.querySelector('.pie').outerHTML).replace(/ aria-current="page"/g, ''));
      comun ??= actual;
      assert.strictEqual(actual, comun, nombre);
      await page.evaluate(() => document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }));
      await page.waitForFunction(() => [...document.images].every((i) => i.complete));
      assert.deepStrictEqual(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)), [], nombre);
      const enlaces = await page.locator('a[href$=".html"]').evaluateAll((a) => a.map((e) => e.getAttribute('href')));
      for (const e of enlaces) assert.ok(fs.existsSync(path.join(SITIO, e)), `${nombre} → ${e}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 360, nombre);
      assert.deepStrictEqual(page.errores, [], nombre);
    } finally { await cerrar(); }
  }
});
