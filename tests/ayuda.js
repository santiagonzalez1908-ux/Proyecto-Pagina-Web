const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const SITIO = path.join(__dirname, '..', 'sitio');

// `config` reemplaza js/config.js, para probar sin número u otros datos.
async function abrir(pagina, { config, ...opciones } = {}) {
  const navegador = await chromium.launch();
  const page = await navegador.newPage(opciones);
  page.errores = [];
  page.on('pageerror', (e) => page.errores.push(e.message));
  if (config) await page.route('**/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `window.LEINCO = ${JSON.stringify(config)};` }));
  const [archivo, ancla] = pagina.split('#');
  const url = pathToFileURL(path.join(SITIO, archivo)).href + (ancla ? '#' + ancla : '');
  page.setDefaultTimeout(5000);
  try {
    await page.goto(url);
  } catch (e) {
    await navegador.close();
    throw e;
  }
  return { page, cerrar: () => navegador.close() };
}

module.exports = { abrir, SITIO };
