import { conMouse, reducirMovimiento } from './movimiento.js';

// Efectos de toque globales (delegados en document, sirven para todas las vistas):
// - onda (ripple) al tocar botones y tarjetas
// - inclinación 3D de [data-tilt] y botones "magnéticos" [data-magnet] con mouse

const CON_ONDA = '.btn, .tarjeta-link, .opt, .chip, .seg button';

function onda(e) {
  const el = e.target.closest(CON_ONDA);
  if (!el || el.disabled || reducirMovimiento()) return;
  const r = el.getBoundingClientRect();
  const d = Math.max(r.width, r.height) * 2.2;
  const s = document.createElement('span');
  s.className = 'onda';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  el.append(s);
  s.addEventListener('animationend', () => s.remove());
}

let inclinado = null;
let magnetico = null;

function soltar(el, ...props) {
  for (const p of props) el.style.removeProperty(p);
}

function seguir(e) {
  if (reducirMovimiento()) return;
  const t = e.target.closest?.('[data-tilt]');
  if (inclinado && inclinado !== t) soltar(inclinado, '--rx', '--ry', '--mx', '--my');
  inclinado = t;
  if (t) {
    const r = t.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    t.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    t.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
    t.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
    t.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
  }

  const m = e.target.closest?.('[data-magnet]');
  if (magnetico && magnetico !== m) soltar(magnetico, '--tx', '--ty');
  magnetico = m;
  if (m) {
    const r = m.getBoundingClientRect();
    m.style.setProperty('--tx', `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
    m.style.setProperty('--ty', `${((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1)}px`);
  }
}

export function initToques() {
  document.addEventListener('pointerdown', onda, { passive: true });
  if (conMouse()) document.addEventListener('pointermove', seguir, { passive: true });
}
