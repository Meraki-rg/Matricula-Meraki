/*
 * Noche estrellada del inicio: puntitos, estrellas y luceros que destellan a destiempo, cada vez en
 * otro lugar. Se dibujan todos en un solo <canvas> (antes eran 64 elementos animados por separado y
 * en tablet trababan la bienvenida). Cada tipo tiene su dibujo con el brillo ya pintado (una imagen
 * hecha una sola vez) y en cada cuadro solo se estampa con su tamaño, giro y transparencia.
 */
import { reducirMovimiento } from './movimiento.js';

const ESTRELLA = new Path2D('M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z');
const LUCERO_A = new Path2D('M24 0C24.8 17 31 23.2 48 24 31 24.8 24.8 31 24 48 23.2 31 17 24.8 0 24 17 23.2 23.2 17 24 0Z');
const LUCERO_B = new Path2D('M24 14C24.4 21 27 23.6 34 24 27 24.4 24.4 27 24 34 23.6 27 21 24.4 14 24 21 23.6 23.6 21 24 14Z');
const MORADO = 'rgba(94, 52, 139,';

/*
 * Cada tipo: cuántas, tamaño (px) y duración (s) al azar entre dos valores, el cuadro de la imagen
 * (k veces el tamaño, para que quepa el brillo) y su animación: [momento, opacidad, escala, giro].
 * Son las mismas que tenían en CSS (titilar, destello y lucero).
 */
const TIPOS = [
  {
    cuantas: 34, t: [4, 7], dur: [1.6, 3.4], k: 5,
    pasos: [[0, 0, 0.3, 0], [0.3, 1, 1, 0], [0.45, 0.35, 0.7, 0], [0.6, 1, 1.1, 0], [0.8, 0, 0.4, 0], [1, 0, 0.3, 0]],
    // un puntito redondo (el 72 % del tamaño) con brillo morado y blanco
    dibujo: { lado: 7, k: 5, brillos: [[8, 1, '#fff'], [8, 1, '#fff'], [5, 0.45], [1.5, 0.85]], pintar: (c, s) => { c.beginPath(); c.arc(0, 0, s * 0.36, 0, Math.PI * 2); c.fill(); } },
  },
  {
    cuantas: 22, t: [14, 28], dur: [3, 6.5], k: 3, gira: true,
    pasos: [[0, 0, 0.2, 0], [0.55, 0, 0.2, 0], [0.68, 1, 1, 35], [0.74, 0.7, 0.85, 50], [0.86, 0, 0.4, 80], [1, 0, 0.2, 0]],
    dibujo: { lado: 28, k: 3, brillos: [[10, 1, '#fff'], [10, 1, '#fff'], [6, 0.4], [1.5, 0.9]], pintar: (c, s) => { c.scale(s / 24, s / 24); c.translate(-12, -12); c.fill(ESTRELLA); } },
  },
  {
    cuantas: 8, t: [32, 50], dur: [5, 9], k: 3,
    pasos: [[0, 0, 0.1, 0], [0.5, 0, 0.1, 0], [0.62, 1, 1.1, 20], [0.7, 0.85, 0.9, 28], [0.78, 1, 1, 36], [0.92, 0, 0.2, 60], [1, 0, 0.1, 0]],
    dibujo: {
      lado: 50, k: 3, brillos: [[16, 1, '#fff'], [16, 1, '#fff'], [9, 0.45], [2, 0.95]],
      pintar: (c, s) => {
        c.scale(s / 48, s / 48);
        c.translate(-24, -24);
        c.fill(LUCERO_A);
        c.translate(24, 24);
        c.rotate(Math.PI / 4);
        c.translate(-24, -24);
        c.fill(LUCERO_B);
      },
    },
  },
];

const entre = ([a, b]) => a + Math.random() * (b - a);
const suave = (x) => x * x * (3 - 2 * x); // como ease-in-out, en cada tramo

/** La imagen de un tipo, con su brillo (morado ceñido, morado amplio y blanco por fuera, dos veces para que se note), a 2x. */
function sello({ lado, k, brillos, pintar }) {
  const r = 2; // píxeles por px: nítida en pantallas de alta densidad
  const tam = Math.ceil(lado * k * r);
  const lienzo = document.createElement('canvas');
  lienzo.width = tam;
  lienzo.height = tam;
  // primero la figura entera, blanca y sin brillo (el lucero son dos piezas: el brillo va alrededor de las dos juntas)
  const figura = document.createElement('canvas');
  figura.width = tam;
  figura.height = tam;
  const f = figura.getContext('2d');
  f.fillStyle = '#fff';
  f.translate(tam / 2, tam / 2);
  pintar(f, lado * r);
  // luego el brillo de afuera hacia adentro y encima la figura limpia
  const c = lienzo.getContext('2d');
  for (const [blur, op, color] of brillos) {
    c.shadowBlur = blur * r;
    c.shadowColor = color ?? `${MORADO} ${op})`;
    c.drawImage(figura, 0, 0);
  }
  c.shadowColor = 'transparent';
  c.drawImage(figura, 0, 0);
  return lienzo;
}

/** Valor de la animación en el momento f (0–1) de su vuelta. */
function enMomento(pasos, f) {
  let i = 0;
  while (i < pasos.length - 2 && f > pasos[i + 1][0]) i++;
  const [t0, ...a] = pasos[i];
  const [t1, ...b] = pasos[i + 1];
  const x = suave(Math.min(1, Math.max(0, (f - t0) / (t1 - t0 || 1))));
  return a.map((v, j) => v + (b[j] - v) * x);
}

export function crearCielo(capa) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'cielo';
  capa.append(lienzo);
  const c = lienzo.getContext('2d');
  const sellos = TIPOS.map((t) => sello(t.dibujo));

  const astros = TIPOS.flatMap((tipo, n) => Array.from({ length: tipo.cuantas }, () => {
    const dur = entre(tipo.dur) * 1000;
    return {
      tipo, sello: sellos[n], dur,
      t: entre(tipo.t),
      giro: tipo.gira ? Math.random() * 90 - 45 : 0,
      x: 0.02 + Math.random() * 0.96,
      y: 0.02 + Math.random() * 0.96,
      desfase: Math.random() * dur,
      vuelta: 0,
    };
  }));

  let w = 0;
  let h = 0;
  let dpr = 1;
  function medir() {
    const r = capa.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    lienzo.width = Math.round(w * dpr);
    lienzo.height = Math.round(h * dpr);
  }

  function pintar(ahora) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, lienzo.width, lienzo.height);
    const quieto = reducirMovimiento();
    for (const a of astros) {
      let op = 0.85;
      let esc = 1;
      let giro = a.giro;
      if (!quieto) {
        const total = ahora + a.desfase;
        const vuelta = Math.floor(total / a.dur);
        if (vuelta !== a.vuelta) { // terminó un destello: el siguiente sale en otro lugar
          a.vuelta = vuelta;
          a.x = 0.02 + Math.random() * 0.96;
          a.y = 0.02 + Math.random() * 0.96;
        }
        [op, esc, giro] = enMomento(a.tipo.pasos, (total % a.dur) / a.dur);
        giro += a.giro;
      }
      if (op <= 0.01 || esc <= 0) continue;
      const lado = a.t * a.tipo.k * esc;
      c.setTransform(dpr, 0, 0, dpr, a.x * w * dpr, a.y * h * dpr);
      if (giro) c.rotate((giro * Math.PI) / 180);
      c.globalAlpha = Math.min(1, op);
      c.drawImage(a.sello, -lado / 2, -lado / 2, lado, lado);
    }
    c.globalAlpha = 1;
  }

  let raf = 0;
  const cuadro = (ahora) => {
    pintar(ahora);
    raf = !document.hidden && !reducirMovimiento() ? requestAnimationFrame(cuadro) : 0;
  };
  const arrancar = () => { if (!raf) raf = requestAnimationFrame(cuadro); };
  const ro = new ResizeObserver(() => { medir(); if (reducirMovimiento()) pintar(0); });
  ro.observe(capa);
  medir();
  arrancar();
  document.addEventListener('visibilitychange', arrancar);

  return {
    destruir() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', arrancar);
    },
  };
}
