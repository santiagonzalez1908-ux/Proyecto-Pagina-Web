const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

test('las bebidas se muestran como un collage de fotos con su nombre', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.deepStrictEqual(await page.locator('#bebidas figcaption').allInnerTexts(),
      ['Café negro', 'Capuchino', 'Latte', 'Espresso', 'Chocolate', 'Vainilla y caramelo', 'Aromáticas', 'Para todo el equipo']);
    await page.evaluate(() => document.querySelectorAll('#bebidas img').forEach((i) => { i.loading = 'eager'; }));
    await page.waitForFunction(() => [...document.querySelectorAll('#bebidas img')].every((i) => i.complete));
    assert.ok(await page.locator('#bebidas img').evaluateAll((i) => i.length >= 8 && i.every((x) => x.naturalWidth > 0)));
  } finally { await cerrar(); }
});

test('proveedores incluye las marcas que pidió Leinco', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.deepStrictEqual(await page.locator('#proveedores .marcas h3').allInnerTexts(),
      ['Café Quindío', 'Juan Valdez', 'Soca', 'Colcafé Cappuccino', 'Corona', 'Aromáticas Hindú']);
    assert.strictEqual(await page.locator('#proveedores .marcas .fotos').count(), 6);
    assert.ok(!(await page.locator('#proveedores').innerText()).includes('pendiente'));
  } finally { await cerrar(); }
});
