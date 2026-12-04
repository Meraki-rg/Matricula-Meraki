// Preferencia de movimiento reducido. Todas las animaciones decorativas cuelgan de html.motion.
const mq = matchMedia('(prefers-reduced-motion: reduce)');

export const reducirMovimiento = () => mq.matches;

export function initMovimiento() {
  const aplicar = () => document.documentElement.classList.toggle('motion', !mq.matches);
  aplicar();
  mq.addEventListener('change', aplicar);
}

/** Pantallas con mouse (hover real); en táctil se omiten los efectos de seguimiento. */
export const conMouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
