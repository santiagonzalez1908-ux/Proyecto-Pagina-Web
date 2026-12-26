const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const SITIO = path.join(__dirname, '..', 'sitio');

async function abrir(pagina, opciones = {}) {
  const navegador = await chromium.launch();
  const page = await navegador.newPage(opciones);
  page.errores = [];
  page.on('pageerror', (e) => page.errores.push(e.message));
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
