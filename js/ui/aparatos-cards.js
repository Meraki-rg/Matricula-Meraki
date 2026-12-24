import { imagen } from '../views/components.js';
import { maza } from './ficha-modalidad.js';
import { reducirMovimiento } from './movimiento.js';

/*
 * Los aparatos que se mueven dentro de las opciones de la matrícula:
 *   «¿Qué modalidad?»              → Recreativa: la pelota cae desde arriba, rebota y de vez en cuando la
 *                                    vuelven a lanzar. Competitiva: malabares con dos mazas.
 *   «¿Ya entrena en competitiva?»  → nueva: el aro, con los colores difuminados. Ya entrena: la cinta
 *                                    ondeando como la de verdad.
 * Aquí está el dibujo de cada uno y animarAparatos(), que mueve los que haya en la pantalla. Con
 * movimiento reducido quedan quietos.
 */

// ── Ajustes fáciles ─────────────────────────────────────────────────────────
// La pelota: gravedad (px/s²), cuánto rebota, cuántos segundos descansa y qué tan alto la lanzan (parte de la card)
const PELOTA = { gravedad: 1300, rebote: 0.66, descanso: 2.6, lanzar: 0.55 };
// Las mazas: segundos de ida y vuelta, qué parte de cada tiro va en el aire y cuántas vueltas da
const MAZAS = { ciclo: 3.2, aire: 0.8, vueltas: 1 };
// La cinta: qué tan rápido corren las olas, cuántas se ven, lo ancho de la tela y qué tan ladeada va
const CINTA = { rapidez: 3, olas: 2.6, ancho: 11, ladeo: 0.6 };

// ── Los dibujos ─────────────────────────────────────────────────────────────
export const pelotaCard = () => `
  <span class="opt-pelota" data-aparato="pelota" aria-hidden="true"><i class="op-sombra"></i>${imagen('pelota', { lazy: false })}</span>`;

export const mazasCard = () => `
  <span class="opt-mazas" data-aparato="mazas" aria-hidden="true">${maza()}${maza()}</span>`;

export const aroCard = () => `
  <span class="aro-suave" aria-hidden="true"><i class="as-luz"></i><i class="as-aro"></i></span>`;

export const cintaCard = () => '<canvas class="cinta-ondea" data-aparato="cinta" aria-hidden="true"></canvas>';

// ── La pelota ───────────────────────────────────────────────────────────────
function pelota(caja, yaPuesta) {
  const bola = caja.querySelector('img');
  const sombra = caja.querySelector('.op-sombra');
  const card = caja.closest('.opt');
  let alto = yaPuesta ? 0 : card.clientHeight + 20; // qué tan arriba del piso está
  let v = 0;
  let aplasta = 0;
  let espera = yaPuesta ? PELOTA.descanso : 0.35; // primero entra la pantalla

  return (dt) => {
    aplasta = Math.max(0, aplasta - dt * 11);
    if (espera > 0) {
      espera -= dt;
      if (espera <= 0 && alto === 0) v = Math.sqrt(2 * PELOTA.gravedad * card.clientHeight * PELOTA.lanzar);
    } else {
      v -= PELOTA.gravedad * dt;
      alto += v * dt;
      if (alto <= 0 && v < 0) {
        alto = 0;
        aplasta = Math.min(1, -v / 650);
        v = -v * PELOTA.rebote;
        if (v < 70) { v = 0; espera = PELOTA.descanso; }
      }
    }
    const k = 1 - aplasta * 0.16;
    bola.style.transform = `translateY(${(-alto).toFixed(1)}px) scale(${(2 - k).toFixed(3)}, ${k.toFixed(3)})`;
    const cerca = Math.max(0, 1 - alto / 170);
    sombra.style.transform = `scale(${(0.4 + 0.6 * cerca).toFixed(3)})`;
    sombra.style.opacity = (0.1 + 0.9 * cerca).toFixed(2);
  };
}

// ── Las mazas ───────────────────────────────────────────────────────────────
function mazas(caja) {
  const lista = [...caja.querySelectorAll('.maza')];
  let t = 0;
  return (dt) => {
    t += dt;
    const W = caja.clientWidth;
    const H = caja.clientHeight;
    const largo = lista[0].clientHeight;
    const manos = [W * 0.3, W * 0.74];
    const abajo = H - largo * 0.62;
    const sube = abajo - largo * 0.56; // en lo alto no se sale de la card
    lista.forEach((m, k) => {
      const u = (t / MAZAS.ciclo + k * 0.75) % 1; // media vuelta va y media vuelve; una sale cuando la otra va en lo alto
      const ida = u < 0.5;
      const p = (u % 0.5) * 2;
      const [a, b, s] = ida ? [manos[0], manos[1], 1] : [manos[1], manos[0], -1];
      let x = a;
      let y = abajo;
      let rot = -14 * s;
      if (p < MAZAS.aire) {
        const q = p / MAZAS.aire;
        x = a + (b - a) * q;
        y = abajo - sube * 4 * q * (1 - q);
        rot = (-14 + (360 * MAZAS.vueltas + 28) * q) * s;
      } else {
        // la mano la recibe, baja un poquito y toma impulso para el otro tiro
        const q = (p - MAZAS.aire) / (1 - MAZAS.aire);
        x = b;
        y = abajo + Math.sin(q * Math.PI) * 9;
        rot = 14 * s;
      }
      m.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
    });
  };
}

// ── La cinta ────────────────────────────────────────────────────────────────
/*
 * La tela es una franja: la orilla de abajo es la misma curva de la orilla de arriba, corrida. Donde la
 * curva se devuelve se ve el revés (más oscuro), y por eso parece tela que ondea. Las olas nacen en la
 * punta de la varilla y corren hacia la cola.
 */
const COLORES = [[205, 222, 136], [111, 200, 196], [132, 96, 178]]; // lima, turquesa y morado, más suaves
const LADO = 150; // el dibujo se hace en una cuadrícula de 150 × 150
const PEDAZOS = 170;

function colorTela(s, luz) {
  const u = s * (COLORES.length - 1);
  const i = Math.min(COLORES.length - 2, Math.floor(u));
  const tono = COLORES[i].map((c, j) => c + (COLORES[i + 1][j] - c) * (u - i));
  const hacia = luz > 0 ? 255 : 40;
  return `rgb(${tono.map((c) => Math.round(c + (hacia - c) * Math.abs(luz))).join(' ')})`;
}

function cinta(lienzo) {
  const g = lienzo.getContext('2d');
  let t = 0;

  // las olas son vueltecitas aplastadas (como las espirales de la rutina), más grandes hacia el centro
  function punto(s, punta) {
    const fase = s * CINTA.olas * Math.PI * 2 - t * CINTA.rapidez;
    const suelta = Math.min(1, s * 3.5) ** 1.3; // amarrada a la varilla casi no se mueve; luego se suelta
    const ola = suelta * (1 - s * 0.3);
    return [
      punta[0] + 94 * s + 11 * ola * Math.cos(fase),
      punta[1] + 6 * s + 46 * s * s + 23 * ola * Math.sin(fase),
    ];
  }

  return (dt) => {
    t += dt;
    const px = Math.round(lienzo.clientWidth * Math.min(3, devicePixelRatio || 1));
    if (!px) return;
    if (lienzo.width !== px) { lienzo.width = px; lienzo.height = px; }
    g.setTransform(px / LADO, 0, 0, px / LADO, 0, 0);
    g.clearRect(0, 0, LADO, LADO);
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // la mano mueve la varilla al ritmo de las olas
    const mano = [10, 108];
    const punta = [34 + 2 * Math.cos(t * CINTA.rapidez), 36 - 4 * Math.sin(t * CINTA.rapidez)];

    const pts = [];
    for (let i = 0; i <= PEDAZOS; i++) pts.push(punto(i / PEDAZOS, punta));
    const reves = [];
    const frentes = [];
    for (let i = 0; i < PEDAZOS; i++) {
      const s = i / PEDAZOS;
      const [a, b] = [pts[i], pts[i + 1]];
      const h = (x) => CINTA.ancho * Math.min(1, 0.12 + x * 9); // empieza en puntita, donde se amarra
      const [ha, hb] = [h(s), h((i + 1) / PEDAZOS)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const frente = (dx - dy * CINTA.ladeo) / (Math.hypot(dx, dy) || 1); // 1: de frente; 0: de canto; menos: el revés
      // el brillo del satín cambia suave con la inclinación de la tela
      const luz = frente < 0 ? -0.24 - 0.1 * frente : 0.3 * frente * frente * (dy < 0 ? 1 : 0.55) - 0.06;
      (frente < 0 ? reves : frentes).push({ s, a, b, ha, hb, luz });
    }
    // primero lo que va por detrás (el revés) y encima lo que va de frente
    for (const { s, a, b, ha, hb, luz } of [...reves, ...frentes]) {
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.lineTo(b[0] + hb * CINTA.ladeo, b[1] + hb);
      g.lineTo(a[0] + ha * CINTA.ladeo, a[1] + ha);
      g.closePath();
      g.fillStyle = colorTela(s, luz);
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 0.7; // tapa la rayita entre un pedazo y otro
      g.fill();
      g.stroke();
    }

    // la varilla, con su mango
    g.strokeStyle = '#B9B5B8';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(...mano);
    g.lineTo(...punta);
    g.stroke();
    g.strokeStyle = '#8460B2';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(...mano);
    g.lineTo(mano[0] + (punta[0] - mano[0]) * 0.27, mano[1] + (punta[1] - mano[1]) * 0.27);
    g.stroke();
  };
}

/** Mueve los aparatos que haya en la pantalla. Devuelve cómo detenerlos (o null si no hay ninguno). */
export function animarAparatos(raiz) {
  const quieto = reducirMovimiento();
  const yaPuesta = quieto || !!raiz.querySelector('.paso-quieto');
  const CUAL = { pelota: (el) => pelota(el, yaPuesta), mazas, cinta };
  const pasos = [...raiz.querySelectorAll('[data-aparato]')].map((el) => CUAL[el.dataset.aparato](el));
  if (!pasos.length) return null;
  pasos.forEach((p) => p(quieto ? 0.45 : 0));
  if (quieto) return null;
  let antes = performance.now();
  let raf = requestAnimationFrame(function cuadro(ahora) {
    const dt = Math.min(0.04, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    pasos.forEach((p) => p(dt));
    raf = requestAnimationFrame(cuadro);
  });
  return () => cancelAnimationFrame(raf);
}
