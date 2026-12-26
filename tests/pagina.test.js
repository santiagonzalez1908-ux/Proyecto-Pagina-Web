const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const { abrir, SITIO } = require('./ayuda');

const SECCIONES = ['inicio', 'nosotros', 'maquinas', 'modalidades', 'bebidas', 'proveedores', 'servicio'];

test('una sola página, con las secciones en orden y el menú apuntando a ellas', async () => {
  assert.deepStrictEqual(fs.readdirSync(SITIO).filter((f) => f.endsWith('.html')), ['index.html']);
  const { page, cerrar } = await abrir('index.html');
  try {
    assert.deepStrictEqual(await page.locator('main > section').evaluateAll((s) => s.map((e) => e.id)), SECCIONES);
    assert.deepStrictEqual(await page.locator('.cabecera nav a').evaluateAll((a) => a.map((e) => e.getAttribute('href'))), SECCIONES.map((s) => '#' + s));
    assert.strictEqual(await page.locator('h1').count(), 1);
  } finally { await cerrar(); }
});

test('ir a otra sección no cambia la máquina elegida y marca el menú', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    await page.click('[data-opcion="zensia"]');
    await page.click('.cabecera nav a[href="#servicio"]');
    assert.ok(await page.locator('[data-panel="zensia"]').isVisible());
    await page.waitForFunction(() => document.querySelector('.cabecera nav a[aria-current]')?.getAttribute('href') === '#servicio', null, { timeout: 3000 });
  } finally { await cerrar(); }
});

test('en celular el menú se cierra al elegir una sección', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 360, height: 740 } });
  try {
    await page.click('.menu-boton');
    await page.click('.cabecera nav a[href="#bebidas"]');
    assert.strictEqual(await page.locator('.cabecera nav a').first().isVisible(), false);
  } finally { await cerrar(); }
});

test('los bloques se despliegan', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    for (const id of ['nosotros', 'modalidades', 'servicio']) {
      const bloque = page.locator(`#${id} details`).first();
      assert.strictEqual(await bloque.locator('p').first().isVisible(), false);
      await bloque.locator('summary').click();
      await bloque.locator('p').first().waitFor({ state: 'visible', timeout: 2000 });
    }
    assert.deepStrictEqual(await page.locator('#modalidades summary').allInnerTexts(), ['Venta por bebidas', 'Empresarial', 'Venta al público']);
  } finally { await cerrar(); }
});

test('sin imágenes rotas y sin desplazamiento horizontal en celular y computador', async () => {
  for (const width of [360, 900, 1280]) {
    const { page, cerrar } = await abrir('index.html', { viewport: { width, height: 740 } });
    try {
      await page.evaluate(() => document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }));
      await page.waitForFunction(() => [...document.images].every((i) => i.complete));
      assert.deepStrictEqual(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)), []);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width, `ancho ${width}`);
      assert.deepStrictEqual(page.errores, []);
    } finally { await cerrar(); }
  }
});
