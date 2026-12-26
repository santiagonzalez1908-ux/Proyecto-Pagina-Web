document.querySelectorAll('[data-selector]').forEach((selector) => {
  const opciones = [...selector.querySelectorAll('[data-opcion]')];
  const paneles = [...selector.querySelectorAll('[data-panel]')];
  const elegir = (id) => {
    const valido = opciones.some((o) => o.dataset.opcion === id) ? id : opciones[0].dataset.opcion;
    opciones.forEach((o) => o.setAttribute('aria-pressed', o.dataset.opcion === valido));
    paneles.forEach((p) => { p.hidden = p.dataset.panel !== valido; });
  };
  opciones.forEach((o) => o.addEventListener('click', () => elegir(o.dataset.opcion)));
  // Un ancla de sección (#servicio) no debe cambiar lo que el visitante eligió.
  addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (opciones.some((o) => o.dataset.opcion === id)) elegir(id);
  });
  elegir(location.hash.slice(1));
});

document.querySelectorAll('.miniaturas button').forEach((boton) => {
  boton.addEventListener('click', () => {
    const panel = boton.closest('[data-panel]');
    const foto = panel.querySelector('.foto');
    const mini = boton.querySelector('img');
    foto.src = mini.src;
    foto.alt = mini.alt;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      foto.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    }
    panel.querySelectorAll('.miniaturas button').forEach((b) => b.setAttribute('aria-pressed', b === boton));
  });
});
