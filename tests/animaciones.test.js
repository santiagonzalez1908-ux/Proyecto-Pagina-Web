const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

const opacidad = (page, sel) => page.locator(sel).evaluate((e) => getComputedStyle(e).opacity);

test('las secciones aparecen al llegar a ellas', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    assert.strictEqual(await opacidad(page, '#servicio > .contenedor'), '0');
    await page.locator('#servicio').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#servicio > .contenedor')).opacity === '1', null, { timeout: 3000 });
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});

test('con movimiento reducido todo está a la vista desde el inicio', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.strictEqual(await opacidad(page, '#servicio > .contenedor'), '1');
  } finally { await cerrar(); }
});

test('los botones responden al presionarlos y los bloques se abren con movimiento', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    await page.locator('.pausa').hover();
    await page.mouse.down();
    await page.waitForTimeout(300);
    assert.strictEqual(await page.locator('.pausa').evaluate((e) => getComputedStyle(e).scale), '0.97');
    await page.mouse.up();
    const duracion = await page.locator('details').first().evaluate((e) => getComputedStyle(e, '::details-content').transitionDuration);
    assert.match(duracion, /0\.25s/);
  } finally { await cerrar(); }
});
