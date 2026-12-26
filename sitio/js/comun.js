function enlaceWhatsApp(numero, mensaje) {
  const digitos = String(numero || '').replace(/\D/g, '');
  return digitos ? `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}` : null;
}

if (typeof module !== 'undefined') module.exports = { enlaceWhatsApp };

if (typeof document !== 'undefined') {
  // El menú se conecta primero: no depende de config.js.
  document.documentElement.classList.add('js');

  // La página siempre abre en el inicio: el navegador no recupera la posición
  // anterior y se quita la sección (#...) que traiga el enlace.
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  scrollTo({ top: 0, behavior: 'instant' });
  const menu = document.querySelector('.menu-boton');
  menu.addEventListener('click', () => {
    const abierto = document.querySelector('.cabecera').classList.toggle('abierta');
    menu.setAttribute('aria-expanded', abierto);
  });

  const enlaces = [...document.querySelectorAll('.cabecera nav a')];
  enlaces.forEach((a) => a.addEventListener('click', () => {
    document.querySelector('.cabecera').classList.remove('abierta');
    menu.setAttribute('aria-expanded', false);
  }));
  // Marca en el menú la sección que cruza el centro de la pantalla.
  const vigia = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach((e) => enlaces.forEach((a) => {
      if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }));
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach((s) => vigia.observe(s));

  // Cada sección aparece una sola vez al llegar a ella. Sin JavaScript o con
  // movimiento reducido no se oculta nada.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revelado = new IntersectionObserver((entradas) => {
      entradas.filter((e) => e.isIntersecting).forEach((e) => {
        e.target.classList.add('visible');
        revelado.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('main > section:not(#inicio) > .contenedor').forEach((bloque) => {
      bloque.classList.add('revelar');
      revelado.observe(bloque);
    });
  }

  const avisar = (texto) => {
    const aviso = document.querySelector('.aviso');
    aviso.textContent = texto;
    aviso.hidden = false;
    setTimeout(() => { aviso.hidden = true; }, 3000);
  };

  // Datos de contacto escritos en config.js; correo y teléfono quedan como enlaces.
  document.querySelectorAll('[data-dato]').forEach((campo) => {
    const valor = window.LEINCO?.[campo.dataset.dato];
    if (!valor) return;
    const href = { correo: `mailto:${valor}`, telefono: `tel:${String(valor).replace(/[^\d+]/g, '')}`, whatsapp: enlaceWhatsApp(valor, window.LEINCO.mensaje) }[campo.dataset.dato];
    if (!href) { campo.textContent = valor; return; }
    const enlace = document.createElement('a');
    enlace.href = href;
    enlace.textContent = valor;
    campo.replaceChildren(enlace);
  });

  document.querySelector('.formulario')?.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const { nombre, empresa, interes, detalle } = Object.fromEntries(new FormData(evento.target));
    const texto = `Hola, soy ${nombre} de ${empresa}. Me interesa: ${interes}.${detalle ? ` ${detalle}` : ''}`;
    const url = enlaceWhatsApp(window.LEINCO?.whatsapp, texto);
    if (url) window.open(url, '_blank', 'noopener');
    else avisar('Número pendiente');
  });

  document.querySelectorAll('.boton-whatsapp').forEach((boton) => {
    // Un botón puede llevar su propio mensaje (data-mensaje).
    const enlace = enlaceWhatsApp(window.LEINCO?.whatsapp, boton.dataset.mensaje || window.LEINCO?.mensaje);
    if (enlace) {
      boton.href = enlace;
      boton.target = '_blank';
      boton.rel = 'noopener';
      return;
    }
    boton.addEventListener('click', (evento) => {
      evento.preventDefault();
      avisar('Número pendiente');
    });
  });

}
