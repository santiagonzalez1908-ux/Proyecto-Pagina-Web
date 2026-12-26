const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const { abrir, SITIO } = require('./ayuda');

const SECCIONES = ['inicio', 'frase', 'nosotros', 'maquinas', 'modalidades', 'planes', 'bebidas', 'proveedores', 'servicio'];

test('una sola página, con las secciones en orden y el menú apuntando a ellas', async () => {
  assert.deepStrictEqual(fs.readdirSync(SITIO).filter((f) => f.endsWith('.html')), ['index.html']);
  const { page, cerrar } = await abrir('index.html');
  try {
    assert.deepStrictEqual(await page.locator('main > section').evaluateAll((s) => s.map((e) => e.id)), SECCIONES);
    assert.deepStrictEqual(await page.locator('.cabecera nav a').evaluateAll((a) => a.map((e) => e.getAttribute('href'))), SECCIONES.filter((s) => s !== 'frase').map((s) => '#' + s));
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

test('la frase principal va justo después de la portada, grande y con foto de oficina', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    const frase = page.locator('#frase h2');
    assert.strictEqual((await frase.innerText()).replace(/\s+/g, ' '), 'Dale a tu equipo y tus clientes el café que se merecen, sin disparar tu presupuesto.');
    assert.ok(parseFloat(await frase.evaluate((e) => getComputedStyle(e).fontSize)) >= 56);
    assert.match(await page.locator('#frase img').getAttribute('src'), /oficina/);
  } finally { await cerrar(); }
});

test('tres planes, cada uno con su botón de cotización por WhatsApp', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.deepStrictEqual(await page.locator('#planes h3').allInnerTexts(), ['Alquiler', 'Edificios', 'Corporativo']);
    assert.deepStrictEqual(await page.locator('#planes .boton-whatsapp').allInnerTexts(), ['Cotizar alquiler', 'Cotizar para mi edificio', 'Hablar con ventas']);
    const mensajes = await page.locator('#planes .boton-whatsapp').evaluateAll((b) => b.map((e) => e.dataset.mensaje));
    assert.ok(mensajes.every(Boolean) && new Set(mensajes).size === 3, `${mensajes}`);
  } finally { await cerrar(); }
});
