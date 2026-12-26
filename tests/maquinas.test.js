const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

const visibles = (page) => page.locator('#maquinas [data-panel]:visible').evaluateAll((p) => p.map((e) => e.dataset.panel));

test('elegir máquina muestra solo su ficha y la galería cambia la foto', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    assert.deepStrictEqual(await visibles(page), ['vitro-s1']);
    const grande = page.locator('[data-panel="vitro-s1"] .foto');
    const antes = await grande.getAttribute('src');
    await page.locator('[data-panel="vitro-s1"] .miniaturas button').nth(1).click();
    assert.notStrictEqual(await grande.getAttribute('src'), antes);
    await page.click('[data-opcion="zensia"]');
    assert.deepStrictEqual(await visibles(page), ['zensia']);
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});

test('el ancla elige la máquina y una inexistente muestra la primera', async () => {
  for (const [ancla, esperado] of [['zensia', 'zensia'], ['otra', 'vitro-s1']]) {
    const { page, cerrar } = await abrir(`index.html#${ancla}`);
    try {
      assert.deepStrictEqual(await visibles(page), [esperado]);
    } finally { await cerrar(); }
  }
});
