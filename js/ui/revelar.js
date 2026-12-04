import { reducirMovimiento } from './movimiento.js';

// Aparición al hacer scroll: [data-reveal] recibe .visto al entrar en pantalla.
// [data-contar="n"] además cuenta de 0 a n.
const io = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      // si se saltó por encima (scroll rápido o enlace), también se muestra
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
      e.target.classList.add('visto');
      if (e.target.dataset.contar) contar(e.target);
      for (const n of e.target.querySelectorAll('[data-contar]')) contar(n);
      io.unobserve(e.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
);

function contar(el) {
  const fin = Number(el.dataset.contar);
  if (el.dataset.contado || reducirMovimiento() || !fin) return;
  el.dataset.contado = '1';
  const t0 = performance.now();
  const dur = 700 + fin * 40;
  const paso = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(fin * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

export function revelar(root = document) {
  for (const el of root.querySelectorAll('[data-reveal]:not(.visto)')) io.observe(el);
}
