import { img } from '../views/components.js';
import { reducirMovimiento } from './movimiento.js';

/*
 * El telón entre pantallas. Van variando, siempre con los colores de la academia (una capa fuerte y,
 * pegada a ella, una clarita, como líquido) y con aparatos que juegan (pelota, aro, mazas, cinta, una
 * estrellita o Kiki). Va por debajo de la barra de arriba. La pantalla cambia cuando el telón la tapa.
 *
 *   ola   (al volver, o si no se tocó nada): una ola con las orillas onduladas barre la pantalla de
 *         lado a lado (inspirada en un "liquid login"); los aparatos viajan en su orilla.
 *   gota  (al tocar un botón o un enlace): una gota de color crece desde donde se tocó hasta tapar
 *         todo; luego se abre un hueco desde ese mismo punto y los aparatos salen disparados.
 *   foco  (al tocar una tarjeta: una edad, un nivel, una modalidad…): la pantalla se cierra alrededor
 *         de la tarjeta como un reflector; ella brinca y salen estrellitas; se cierra del todo y la
 *         pantalla nueva se abre desde ahí.
 */

// [fuerte, clarito] de cada color; van rotando para que no se repita
const COLORES = [['#5E348B', '#C7B2E0'], ['#50BBB8', '#B5E3E0'], ['#8DB31F', '#D3E79A']];
// la ola mide 200 unidades de ancho (200vw) y 100 de alto (100vh): orillas onduladas de 35 de ancho
const OLA = 'M35 0C12 10 40 26 18 42C0 55 30 70 12 84C4 90 16 96 22 100H178C162 92 190 78 172 64C152 50 184 36 166 22C156 14 172 6 165 0Z';
const ESTRELLA = '<svg viewBox="0 0 24 24"><path d="M12 1.8 14.9 8.6 22.2 9.2 16.6 14 18.3 21.2 12 17.4 5.7 21.2 7.4 14 1.8 9.2 9.1 8.6Z" fill="#F2C14E" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const ELEMENTOS = {
  pelota: () => `<img src="${img('pelota')}" alt="" width="64" height="64">`,
  aro: () => `<img src="${img('aro')}" alt="" width="64" height="64">`,
  mazas: () => `<img src="${img('mazas')}" alt="" width="64" height="47">`,
  cinta: () => `<img src="${img('cinta')}" alt="" width="51" height="64">`,
  estrella: () => ESTRELLA,
  kiki: () => `<img src="${img('kiki-brazos')}" alt="" width="30" height="60">`,
};
// las tarjetas que, al tocarlas, se llevan el foco
const TARJETAS = '.opt, .tipo-op, .nivel-op, .edad-col, .hficha, .casillero, .c-tarjeta, .camino, .mp-boton, .mp-pop-ir, .sede-op, .modalidad-op';

let vuelta = 0;
let enCurso = null; // { anims, timer, cambiar, listo, c }
let toque = null; // el último toque: { x, y, el, t }

const azar = (lista, n) => [...lista].sort(() => Math.random() - 0.5).slice(0, n);
const cosa = (k, i) => `<span class="tl-cosa tl-${k}" style="--i:${i}">${ELEMENTOS[k]()}</span>`;

/** Anota dónde se tocó (para que el telón salga de ahí). Se llama una vez, al arrancar. */
export function initTelon() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('a, button, label, [data-edad]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    // con teclado no hay coordenadas: el centro del botón
    const conPunto = e.clientX || e.clientY;
    toque = {
      x: conPunto ? e.clientX : r.left + r.width / 2,
      y: conPunto ? e.clientY : r.top + r.height / 2,
      el: el.closest(TARJETAS) ?? el,
      tarjeta: Boolean(el.closest(TARJETAS)),
      t: performance.now(),
    };
  }, true);
}

function capa() {
  let c = document.querySelector('.telon');
  if (!c) {
    c = document.createElement('div');
    c.className = 'telon';
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
  }
  return c;
}

/** Termina de una vez el telón que va (si se navega otra vez a la mitad). */
function cortar() {
  if (!enCurso) return;
  const { anims, timer, cambiar, listo, c } = enCurso;
  enCurso = null;
  clearTimeout(timer);
  for (const a of anims) a.cancel();
  if (cambiar) cambiar();
  c.innerHTML = '';
  delete c.dataset.modo;
  listo();
}

// ── ola ──
function ola(c, dir, [fuerte, clarito]) {
  const DURA = 1150;
  c.dataset.dir = dir === 'atras' ? 'atras' : 'adelante';
  c.innerHTML = `
    <div class="tl-ola tl-atras"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="${OLA}" fill="${clarito}"/></svg></div>
    <div class="tl-ola tl-frente">
      <svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="${OLA}" fill="${fuerte}"/></svg>
      ${azar(Object.keys(ELEMENTOS), 3).map(cosa).join('')}
    </div>`;
  const [atras, frente] = c.querySelectorAll('.tl-ola');
  const viaje = [{ translate: '100vw 0' }, { translate: '-200vw 0' }];
  const facil = 'cubic-bezier(.62, 0, .38, 1)';
  const anims = [
    // la clarita va un poquito adelante
    atras.animate(viaje, { duration: DURA, easing: facil, fill: 'both' }),
    frente.animate(viaje, { duration: DURA, easing: facil, delay: 90, fill: 'both' }),
    // los aparatos dan vueltas (uno sí y otro no, al revés) y crecen al pasar por el centro
    ...[...c.querySelectorAll('.tl-cosa')].map((el, i) => {
      const s = i % 2 ? -1 : 1;
      return el.animate([
        { rotate: '0deg', scale: 0.6 },
        { rotate: `${s * 540}deg`, scale: 1.1, offset: 0.5 },
        { rotate: `${s * 900}deg`, scale: 0.7 },
      ], { duration: DURA, delay: 90, easing: 'ease-in-out', fill: 'both' });
    }),
  ];
  return { anims, cambiaEn: 90 + DURA / 2 };
}

/* Gota y foco usan una capa con máscara redonda: --r1 es el borde de afuera del color y --r2 el hueco
   de adentro (ver .tl-disco en animations.css). */
const disco = (clase, color, x, y) => `<div class="tl-disco ${clase}" style="--c:${color}; --x:${x}px; --y:${y}px"></div>`;
const lejos = (x, y) => Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 40;

// ── gota: crece desde el toque, tapa, y se abre desde el mismo punto ──
function gota(c, [fuerte, clarito], { x, y }) {
  const R = lejos(x, y);
  const CRECE = 560;
  const ABRE = 620;
  c.innerHTML = `
    ${disco('tl-atras', clarito, x, y)}${disco('tl-frente', fuerte, x, y)}
    <div class="tl-chispero" style="--x:${x}px; --y:${y}px">${azar(Object.keys(ELEMENTOS), 5).map(cosa).join('')}</div>`;
  const [atras, frente] = c.querySelectorAll('.tl-disco');
  const crece = (el, delay) => el.animate([{ '--r1': '0px', '--r2': '0px' }, { '--r1': `${R}px`, '--r2': '0px' }],
    { duration: CRECE, delay, easing: 'cubic-bezier(.55, 0, .3, 1)', fill: 'forwards' });
  const abre = (el, delay) => el.animate([{ '--r1': `${R}px`, '--r2': '0px' }, { '--r1': `${R}px`, '--r2': `${R}px` }],
    { duration: ABRE, delay, easing: 'cubic-bezier(.6, 0, .3, 1)', fill: 'forwards' });
  const anims = [
    crece(atras, 0), crece(frente, 90),
    // al abrir, la fuerte abre primero y la clarita la sigue (queda un anillito clarito en la orilla)
    abre(frente, 90 + CRECE + 80), abre(atras, 90 + CRECE + 160),
    // los aparatos salen disparados del punto, girando, cuando se abre
    ...[...c.querySelectorAll('.tl-cosa')].map((el, i, todos) => {
      const ang = (i / todos.length) * Math.PI * 2 + Math.random() * 0.6;
      const d = Math.min(innerWidth, innerHeight) * (0.32 + Math.random() * 0.12);
      return el.animate([
        { translate: '-50% -50%', scale: 0, rotate: '0deg', opacity: 1 },
        { translate: `calc(-50% + ${Math.cos(ang) * d}px) calc(-50% + ${Math.sin(ang) * d}px)`, scale: 1, rotate: `${(i % 2 ? -1 : 1) * 300}deg`, opacity: 1, offset: 0.7 },
        { translate: `calc(-50% + ${Math.cos(ang) * d * 1.25}px) calc(-50% + ${Math.sin(ang) * d * 1.25 + 30}px)`, scale: 0.6, rotate: `${(i % 2 ? -1 : 1) * 420}deg`, opacity: 0 },
      ], { duration: ABRE + 200, delay: 90 + CRECE + 40, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'both' });
    }),
  ];
  return { anims, cambiaEn: 90 + CRECE + 20 };
}

// ── foco: se cierra alrededor de la tarjeta, ella brinca, se cierra del todo y abre desde ahí ──
function foco(c, [fuerte, clarito], el) {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const R = lejos(x, y);
  const ojo = Math.min(Math.hypot(r.width, r.height) / 2 + 18, Math.min(innerWidth, innerHeight) * 0.48);
  const CIERRA = 520;
  const MIRA = 520; // el rato en que la tarjeta brinca con sus estrellitas
  const TAPA = 300;
  const ABRE = 620;
  c.innerHTML = `
    ${disco('tl-atras', clarito, x, y)}${disco('tl-frente', fuerte, x, y)}
    <div class="tl-chispero" style="--x:${x}px; --y:${y}px">${Array.from({ length: 6 }, (_, i) => `<span class="tl-cosa tl-estrella" style="--i:${i}">${ESTRELLA}</span>`).join('')}</div>`;
  const [atras, frente] = c.querySelectorAll('.tl-disco');
  const lleno = (h) => ({ '--r1': `${R}px`, '--r2': `${h}px` });
  const fin = CIERRA + MIRA + TAPA;
  const cierra = (capa, mas, delay) => capa.animate([
    { ...lleno(R), offset: 0 },
    { ...lleno(ojo + mas), offset: CIERRA / fin, easing: 'cubic-bezier(.3, 0, .2, 1)' },
    { ...lleno(ojo + mas + 6), offset: (CIERRA + MIRA) / fin, easing: 'cubic-bezier(.6, 0, .9, .4)' },
    { ...lleno(0), offset: 1 },
  ], { duration: fin, delay, fill: 'forwards' });
  const abre = (capa, delay) => capa.animate([lleno(0), lleno(R)], { duration: ABRE, delay, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' });
  const anims = [
    cierra(atras, 16, 0), cierra(frente, 0, 60),
    abre(frente, 60 + fin + 60), abre(atras, 60 + fin + 140),
    // la tarjeta: un brinquito con estirón (como pelota) mientras la miran
    el.animate([
      { scale: 1, rotate: '0deg' },
      { scale: '1.08 .94', rotate: '-2deg', offset: 0.25 },
      { scale: '.96 1.08', rotate: '2deg', offset: 0.5 },
      { scale: '1.04 .98', rotate: '-1deg', offset: 0.75 },
      { scale: 1, rotate: '0deg' },
    ], { duration: MIRA + 120, delay: CIERRA - 60, easing: 'ease-in-out' }),
    // las estrellitas brotan alrededor de la tarjeta, por la orilla del reflector
    ...[...c.querySelectorAll('.tl-cosa')].map((s, i, todas) => {
      const ang = (i / todas.length) * Math.PI * 2 - Math.PI / 2;
      const d = ojo + 4;
      const p = (k) => `calc(-50% + ${Math.cos(ang) * d * k}px) calc(-50% + ${Math.sin(ang) * d * k}px)`;
      return s.animate([
        { translate: p(0.8), scale: 0, rotate: '0deg', opacity: 1 },
        { translate: p(1), scale: 1, rotate: '120deg', opacity: 1, offset: 0.45 },
        { translate: p(1.15), scale: 0.4, rotate: '220deg', opacity: 0 },
      ], { duration: MIRA + 80, delay: CIERRA - 40 + i * 40, easing: 'ease-out', fill: 'both' });
    }),
  ];
  return { anims, cambiaEn: 60 + fin + 20 };
}

/**
 * Cruza el telón y, cuando tapa la pantalla, llama a cambiar(). Devuelve una promesa que se cumple
 * cuando ya salió. dir: 'adelante' | 'atras' | 'lado'.
 */
export function telon(dir, cambiar) {
  cortar();
  if (reducirMovimiento()) {
    cambiar();
    return Promise.resolve();
  }
  const c = capa();
  const colores = COLORES[vuelta++ % COLORES.length];
  // si se acaba de tocar algo (y se va hacia adelante), el telón sale de ahí
  const t = toque && performance.now() - toque.t < 2500 && dir !== 'atras' ? toque : null;
  toque = null;
  const visible = t?.el?.isConnected && (() => {
    const r = t.el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.width > 0;
  })();
  const modo = !t ? 'ola' : t.tarjeta && visible ? 'foco' : 'gota';
  c.dataset.modo = modo;
  delete c.dataset.dir;
  const { anims, cambiaEn } = modo === 'foco' ? foco(c, colores, t.el) : modo === 'gota' ? gota(c, colores, t) : ola(c, dir, colores);
  return new Promise((listo) => {
    const timer = setTimeout(() => {
      if (!enCurso) return;
      enCurso.cambiar = null;
      cambiar();
    }, cambiaEn);
    enCurso = { anims, timer, cambiar, listo, c };
    // (la animación de la tarjeta puede cancelarse cuando la pantalla vieja se va: no importa)
    Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      if (enCurso?.anims !== anims) return;
      enCurso = null;
      c.innerHTML = '';
      delete c.dataset.modo;
      listo();
    }).catch(() => {});
  });
}
