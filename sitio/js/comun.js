function enlaceWhatsApp(numero, mensaje) {
  const digitos = String(numero || '').replace(/\D/g, '');
  return digitos ? `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}` : null;
}

if (typeof module !== 'undefined') module.exports = { enlaceWhatsApp };

if (typeof document !== 'undefined') {
  // El menú se conecta primero: no depende de config.js.
  document.documentElement.classList.add('js');
  const menu = document.querySelector('.menu-boton');
  menu.addEventListener('click', () => {
    const abierto = document.querySelector('.cabecera').classList.toggle('abierta');
    menu.setAttribute('aria-expanded', abierto);
  });

  const enlace = enlaceWhatsApp(window.LEINCO?.whatsapp, window.LEINCO?.mensaje);
  document.querySelectorAll('.boton-whatsapp').forEach((boton) => {
    if (enlace) {
      boton.href = enlace;
      boton.target = '_blank';
      boton.rel = 'noopener';
      return;
    }
    boton.addEventListener('click', (evento) => {
      evento.preventDefault();
      const aviso = document.querySelector('.aviso');
      aviso.textContent = 'Número pendiente';
      aviso.hidden = false;
      setTimeout(() => { aviso.hidden = true; }, 3000);
    });
  });

}
