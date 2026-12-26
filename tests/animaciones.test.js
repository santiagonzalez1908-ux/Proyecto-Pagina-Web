const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

const opacidad = (page, sel) => page.locator(sel).evaluate((e) => getComputedStyle(e).opacity);

test('las secciones aparecen al llegar a ellas', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    assert.strictEqual(await opacidad(page, '#nosotros > .contenedor'), '0');
    await page.locator('#nosotros').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#nosotros > .contenedor')).opacity === '1', null, { timeout: 3000 });
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});

test('con movimiento reducido todo está a la vista desde el inicio', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.strictEqual(await opacidad(page, '#nosotros > .contenedor'), '1');
  } finally { await cerrar(); }
});

test('los botones responden al presionarlos', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    await page.locator('.pausa').hover();
    await page.mouse.down();
    await page.waitForTimeout(300);
    assert.strictEqual(await page.locator('.pausa').evaluate((e) => getComputedStyle(e).scale), '0.97');
    await page.mouse.up();
  } finally { await cerrar(); }
});
