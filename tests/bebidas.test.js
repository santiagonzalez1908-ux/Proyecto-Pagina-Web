const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

test('siete bebidas, cada una con su imagen y texto, y las marcas', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    const ids = await page.locator('#bebidas [data-opcion]').evaluateAll((o) => o.map((e) => e.dataset.opcion));
    assert.deepStrictEqual(ids, ['espresso', 'americano', 'capuchino', 'latte', 'chocolate', 'cortado', 'agua']);
    await page.click('[data-opcion="latte"]');
    const panel = page.locator('[data-panel="latte"]');
    assert.ok(await panel.isVisible());
    assert.ok(await panel.locator('img').evaluate((i) => i.complete && i.naturalWidth > 0));
    assert.match(await panel.innerText(), /Café latte/);
    assert.strictEqual(await page.locator('#bebidas [data-panel]:visible').count(), 1);
    for (const marca of ['Café Quindío', 'Juan Valdez', 'Soca']) assert.ok(await page.getByText(marca, { exact: true }).isVisible());
  } finally { await cerrar(); }
});
