/** Formatea un monto en colones costarricenses. */
export const crc = (n) => '₡' + n.toLocaleString('es-CR');

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto para insertarlo de forma segura en HTML. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

/** Enlace de WhatsApp (wa.me) con un mensaje opcional. */
export const whatsapp = (numero, texto = '') =>
  `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

/** Envuelve cada palabra en un <span> para animarlas en cascada. */
export const palabras = (texto) =>
  esc(texto)
    .split(' ')
    .map((p, i) => `<span class="palabra" style="--i:${i}">${p}</span>`)
    .join(' ');
