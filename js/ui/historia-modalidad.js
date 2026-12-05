import { CONTENIDO } from '../data/contenido.js';
import { MODALIDADES } from '../data/modalidades.js';
import { img } from '../views/components.js';
import { icono } from '../views/icons.js';
import { esc } from '../utils/format.js';
import { reducirMovimiento } from './movimiento.js';
import { crearCuerda } from './cuerda.js';
import { banda, bezier, EASE_OUT, EASE_SPRING, easeInOut, muestrear, recortar } from './satin.js';

/*
 * "Elige tu camino" (arriba de Modalidades). Pensado para que los papás entiendan rápido:
 *
 * 1. Entrada: cae la pelotita celeste del inicio, rebota hacia arriba y en lo alto del rebote se abre:
 *    de ella salen, uno por uno, la bolita Recreativa (verde), la Competitiva (morada) y la cápsula
 *    "¿No sabe cuál escoger?", cada una lanzada derechito a su lugar, donde da un rebotito.
 *    Las bolitas brincan por turnos para invitar a tocarlas.
 * 2. Una cuerda con los colores de la academia cuelga de frente del título "Elige tu camino": se
 *    mece, se puede empujar con el dedo o el mouse y brinca cuando pasa la pelotita.
 *    En compu, al pasar el mouse por una bolita, gira sobre su eje como la Tierra.
 * 3. Al tocar una bolita se abre una hoja desde abajo (sheet) con la escena de Kiki y la ficha de
 *    la modalidad. En Recreativa la cinta se vuelve el hula hula que Kiki baila.
 *
 * La cinta usa la misma técnica que la del inicio (satin.js): es el rastro de su cabeza.
 */

const TXT = CONTENIDO.modalidades.historia;
const porId = (id) => MODALIDADES.find((m) => m.id === id);
const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const suave = (u) => u * u * (3 - 2 * u);
const DOS_PI = 2 * Math.PI;

// ── Ajustes fáciles ─────────────────────────────────────────────────────────
// Escenario de las bolitas (unidades de 480 × 220, como .caminos): centros de cada bolita (miden el 33 % del ancho)
const BOLITAS = { izq: 130, der: 350, cy: 108, alto: 220 };
// Entrada (milisegundos): cae, rebota hacia arriba y en lo alto la pelotita lanza los botones uno por uno
const GIRO = 900; // ms que tarda una vuelta de la bolita (igual que en historia.css)
const ENTRADA = { espera: 250, cae: 600, sube: 560, vuelo: 1150, vueloQuiz: 950, entre: 800, aterriza: 480 };
// Color de cada camino (las clases tono-* de variables.css)
export const TONO = { recreativa: 'lima', competitiva: 'morado' };

// Escena de la hoja (SVG de 300 × 300): círculo, Kiki y aro
const DISCO = { cx: 150, cy: 150, r: 128 };
const KIKI = {
  recreativa: { src: 'kiki-aro', x: 102.5, y: 32, w: 95, h: 236, cintura: 0.6 },
  competitiva: { src: 'kiki-saludo', x: 87.5, y: 32, w: 125, h: 236 },
};
const ARO = { rx: 64, ry: 15 };
ARO.cy = KIKI.recreativa.y + KIKI.recreativa.h * KIKI.recreativa.cintura;

// Segundos de cada momento al abrir la hoja
export const TIEMPOS = {
  entra: 0.5, // la cinta entra trazando su camino
  vuelta: 1.4, // da una vuelta completa alrededor del círculo
  disco: 0.9, // se pinta el círculo
  kiki: 1.6, // aparece Kiki
  encoge: [2.0, 2.8], // Recreativa: la cinta se encoge hasta la cintura...
  // ...y en 2.8 s queda convertida en el hula hula
};
// ────────────────────────────────────────────────────────────────────────────

const LARGO = 2 * Math.PI * DISCO.r; // la cinta de la escena mide justo la vuelta al círculo
const N = 96;
const GROSOR = 10;
const ritmoVuelta = bezier(0.33, 0.33, 0.4, 1); // arranca parejo y frena suave al cerrar

/** Texto letra por letra (cada palabra junta), para poder pegarlo sobre la bolita y que gire con ella. */
const letras = (t) => t.split(' ').map((p) => `<span class="pal">${[...p].map((c) => `<i>${esc(c)}</i>`).join('')}</span>`).join(' ');

/** HTML de la sección. debajo: lo que va justo debajo de las bolitas (el botón del quiz). */
export function historiaHTML(debajo = '') {
  const boton = (m, x) => `
    <button class="camino camino-${m.id}" type="button" data-camino="${m.id}" aria-haspopup="dialog" aria-label="${esc(m.nombre)}: ${esc(m.lema)}" style="--x:${x}%">
      <span class="bola"><span class="cara" aria-hidden="true"><b>${letras(m.nombre)}</b><span>${letras(m.lema)}</span></span></span>
      <svg class="estela" viewBox="-80 -80 160 160" aria-hidden="true" focusable="false">
        <path pathLength="1" d="M-46 -26 Q-60 -29 -76 -34"/>
        <path pathLength="1" d="M-55 -2 L-79 -2"/>
        <path pathLength="1" d="M-50 20 Q-62 22 -74 26"/>
      </svg>
    </button>`;
  return `
    <section class="historia" data-historia aria-labelledby="t-historia">
      <h2 id="t-historia">${esc(TXT.titulo)}</h2>
      <div class="caminos" data-caminos style="--cy:${((BOLITAS.cy / BOLITAS.alto) * 100).toFixed(2)}%">
        ${boton(porId('recreativa'), (BOLITAS.izq / 4.8).toFixed(2))}
        ${boton(porId('competitiva'), (BOLITAS.der / 4.8).toFixed(2))}
      </div>
      <span class="c-pelota" aria-hidden="true"></span>
      <p class="lead">${esc(TXT.texto)}</p>
      ${debajo}

      <dialog class="hoja" data-hoja aria-labelledby="t-hoja">
        <div class="hoja-barra" data-arrastre>
          <span class="hoja-asa" aria-hidden="true"></span>
          <button class="hoja-cerrar" type="button" data-cerrar aria-label="Cerrar">
            <svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <div class="modo" data-modo>
          <div class="modo-escena">
            <svg class="m-svg" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="mGrad" gradientUnits="userSpaceOnUse" x1="${DISCO.cx - DISCO.r}" y1="0" x2="${DISCO.cx + DISCO.r}" y2="0">
                  <stop class="m-s1" offset="0"/><stop class="m-s2" offset=".5"/><stop class="m-s3" offset="1"/>
                </linearGradient>
              </defs>
              <circle class="m-disco" cx="${DISCO.cx}" cy="${DISCO.cy}" r="${DISCO.r}"/>
              <g class="m-aro m-aro-atras" style="transform-origin:${DISCO.cx}px ${ARO.cy}px">${mitadAro(false)}</g>
              <image class="m-kiki" href="" preserveAspectRatio="xMidYMax meet"/>
              <g class="m-aro m-aro-adelante" style="transform-origin:${DISCO.cx}px ${ARO.cy}px">${mitadAro(true)}</g>
              <path class="m-cinta" fill="url(#mGrad)"/>
              <path class="m-brillo"/>
            </svg>
            <p class="m-titulo" data-titulo></p>
          </div>
          <article class="ficha" data-ficha></article>
        </div>
      </dialog>
      <p class="sr" aria-live="polite" data-narra></p>
    </section>`;
}

/** Media elipse del aro: la de atrás va por arriba de la cintura, la de adelante por abajo. */
function mitadAro(adelante) {
  const { rx, ry, cy } = ARO;
  const cx = DISCO.cx;
  const d = adelante
    ? `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`
    : `M${cx + rx} ${cy} A${rx} ${ry} 0 0 0 ${cx - rx} ${cy}`;
  return `<path class="m-aro-base" d="${d}"/><path class="m-aro-raya" d="${d}" pathLength="100"/>`;
}

/** Una maza dibujada (cuerpo, rayas, cuello y bolita), para decorar la ficha. */
const maza = (clase) => `
  <svg class="maza ${clase}" viewBox="0 0 40 118" aria-hidden="true" focusable="false">
    <path class="maza-cuerpo" d="M20 3C31 3 35 14 34 30 33 44 27 54 23 61H17C13 54 7 44 6 30 5 14 9 3 20 3Z"/>
    <path class="maza-raya" d="M9 38Q20 43 31 38M10 45Q20 50 30 45"/>
    <rect class="maza-cuello" x="17.5" y="59" width="5" height="46" rx="2.5"/>
    <circle class="maza-cuello" cx="20" cy="108" r="7"/><circle class="maza-hueco" cx="20" cy="108" r="2.6"/>
  </svg>`;

/** Ficha de la modalidad: lo importante, fácil de leer. */
function fichaHTML(m, sede) {
  const otro = MODALIDADES.find((x) => x.id !== m.id);
  const destino = (ruta) => (sede ? `#sede/${sede.id}/${ruta}?modalidad=${m.id}` : '#sedes');
  const tiempo = m.puntos.find((p) => p.icono === 'reloj');
  const resto = m.puntos.filter((p) => p !== tiempo);
  return `
    <div class="mazas">${maza('maza-1')}${maza('maza-2')}</div>
    <p class="tag">${esc(m.lema)}</p>
    <h3 id="t-hoja">${esc(m.nombre)}</h3>
    <p class="ficha-resumen">${esc(m.resumen)}</p>
    <div class="ficha-tiempo">
      ${icono('reloj')}
      <p><b>${esc(m.historia.tiempo.cifra)}</b> <span>${esc(m.historia.tiempo.detalle)}</span></p>
      ${tiempo.texto.length > 30 ? `<small>${esc(tiempo.texto)}</small>` : ''}
    </div>
    <ul class="ficha-puntos">
      ${resto.map((p, i) => `
        <li style="--i:${i}"><span class="ficha-ic">${icono(p.icono)}</span><div><b>${esc(p.titulo)}</b><p>${esc(p.texto)}</p></div></li>`).join('')}
    </ul>
    ${m.nota ? `<p class="ficha-nota">${esc(m.nota)}</p>` : ''}
    <div class="ficha-ctas">
      <a class="btn ${m.id === 'recreativa' ? 'btn-verde' : ''}" href="${destino('matricula')}">${sede ? 'Matricular' : 'Escoger sede'} ${icono('derecha')}</a>
      ${sede ? `<a class="btn ghost" href="${destino('horarios')}">${icono('reloj')} Ver horarios</a>` : ''}
      <button class="btn ghost btn-chico" type="button" data-camino="${otro.id}">Ver ${esc(otro.nombre.toLowerCase())}</button>
    </div>`;
}

/**
 * Arma la sección. Devuelve elegir(id) (para que el quiz pueda abrir una modalidad) y destruir().
 */
export function crearHistoria(sec, { sede = null } = {}) {
  const caminos = sec.querySelector('[data-caminos]');
  const hoja = sec.querySelector('[data-hoja]');
  const escena = sec.querySelector('.modo-escena');
  const ficha = sec.querySelector('[data-ficha]');
  const titulo = sec.querySelector('[data-titulo]');
  const svg = sec.querySelector('.m-svg');
  const cuerpo = svg.querySelector('.m-cinta');
  const brillo = svg.querySelector('.m-brillo');
  const disco = svg.querySelector('.m-disco');
  const kiki = svg.querySelector('.m-kiki');
  const aros = svg.querySelectorAll('.m-aro');

  let raf = 0;
  let antes = 0;
  let reloj = 0;
  let animaciones = [];
  let timers = [];

  // ── la cuerda colgada del título ──
  const cuerda = crearCuerda(sec, sec.querySelector('#t-historia'));

  // ── cinta de la escena (en la hoja) ──
  let camino = null;
  let t = 0;
  let enHistoria = false;
  let rastro = [];
  let encogido = 0;
  let momentos = [];
  const entrada = [[250, -30], [70, -50], [60, 22], [DISCO.cx, DISCO.cy - DISCO.r]];

  function moverCabeza(x, y) {
    const u = rastro.at(-1);
    if (u) {
      const pasos = Math.min(24, Math.max(1, Math.ceil(Math.hypot(x - u[0], y - u[1]) / 3)));
      for (let i = 1; i <= pasos; i++) rastro.push([lerp(u[0], x, i / pasos), lerp(u[1], y, i / pasos)]);
    } else rastro.push([x, y]);
    rastro = recortar(rastro, LARGO);
  }

  /** Cabeza de la cinta en el segundo t: entra por una curva y da una vuelta al círculo. */
  function cabeza(tt) {
    if (tt < TIEMPOS.entra) {
      const u = tt / TIEMPOS.entra;
      const v = 1 - u;
      const [p0, p1, p2, p3] = entrada;
      return [0, 1].map((k) => v ** 3 * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u ** 3 * p3[k]);
    }
    const u = clamp01((tt - TIEMPOS.entra) / TIEMPOS.vuelta);
    const a = -Math.PI / 2 + 2 * Math.PI * ritmoVuelta(u);
    return [DISCO.cx + DISCO.r * Math.cos(a), DISCO.cy + DISCO.r * Math.sin(a)];
  }

  /** La cinta ya cerrada en círculo (para el cuadro final sin animación). */
  function rastroCirculo() {
    rastro = [];
    for (let i = 0; i <= 240; i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / 240;
      rastro.push([DISCO.cx + DISCO.r * Math.cos(a), DISCO.cy + DISCO.r * Math.sin(a)]);
    }
  }

  function dibujarEscena() {
    let pts = muestrear(rastro, LARGO, N);
    if (encogido > 0) {
      // Recreativa: el círculo se encoge y se acuesta hasta la cintura de Kiki
      const kx = lerp(1, ARO.rx / DISCO.r, encogido);
      const ky = lerp(1, ARO.ry / DISCO.r, encogido);
      const dy = lerp(0, ARO.cy - DISCO.cy, encogido);
      pts = pts.map(([x, y]) => [DISCO.cx + (x - DISCO.cx) * kx, DISCO.cy + (y - DISCO.cy) * ky + dy]);
    }
    const { cuerpo: dc, brillo: db } = banda(pts, GROSOR, reloj);
    cuerpo.setAttribute('d', dc);
    brillo.setAttribute('d', db);
  }

  // ── momentos de la escena ──
  const anima = (el, frames, opts) => {
    const a = el.animate(frames, { fill: 'forwards', ...opts });
    animaciones.push(a);
    return a;
  };

  function verDisco(ya) {
    disco.classList.add('visto');
    if (ya) return;
    anima(disco, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 700, easing: EASE_SPRING, fill: 'none' });
  }

  function verKiki(ya) {
    kiki.classList.add('visto');
    if (ya) return;
    anima(kiki, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: EASE_OUT, fill: 'none' });
    anima(kiki, [{ transform: 'translateY(14px) scale(.9)' }, { transform: 'none' }], { duration: 750, easing: EASE_SPRING, fill: 'none' });
  }

  function verTitulo(ya) {
    titulo.classList.add('visto');
    if (ya) return;
    anima(titulo, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE_OUT, fill: 'none' });
  }

  function volverseAro(ya) {
    escena.classList.add('con-aro');
    if (ya) return;
    for (const a of aros) anima(a, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: EASE_OUT, fill: 'none' });
  }

  function momentosDe(id) {
    const lista = [
      { t: TIEMPOS.disco, f: verDisco },
      { t: TIEMPOS.kiki, f: verKiki },
      { t: TIEMPOS.kiki + 0.3, f: verTitulo },
    ];
    if (id === 'recreativa') lista.push({ t: TIEMPOS.encoge[1], f: volverseAro });
    return lista.sort((a, b) => a.t - b.t);
  }

  function pasoEscena(dt) {
    t += dt;
    while (momentos.length && momentos[0].t <= t) momentos.shift().f(false);
    const fin = camino === 'recreativa' ? TIEMPOS.encoge[1] : TIEMPOS.entra + TIEMPOS.vuelta;
    if (t <= fin + dt) {
      const [x, y] = cabeza(Math.min(t, TIEMPOS.entra + TIEMPOS.vuelta));
      moverCabeza(x, y);
      if (camino === 'recreativa') encogido = easeInOut(clamp01((t - TIEMPOS.encoge[0]) / (TIEMPOS.encoge[1] - TIEMPOS.encoge[0])));
      dibujarEscena();
    } else {
      enHistoria = false; // ya quedó quieta (el aro baila con CSS)
    }
  }

  function limpiar() {
    for (const a of animaciones) a.cancel();
    animaciones = [];
    for (const id of timers) clearTimeout(id);
    timers = [];
    disco.classList.remove('visto');
    kiki.classList.remove('visto');
    titulo.classList.remove('visto');
    escena.classList.remove('con-aro');
    encogido = 0;
  }

  // ── la hoja (sheet) que sube desde abajo ──
  let cerrando = false;

  function abrirHoja() {
    if (hoja.open) return;
    cerrando = false;
    hoja.classList.remove('cerrando');
    hoja.style.translate = '';
    hoja.showModal();
    hoja.scrollTop = 0;
    if (!reducirMovimiento()) {
      hoja.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 520, easing: EASE_OUT });
    }
  }

  function cerrarHoja() {
    if (!hoja.open || cerrando) return;
    if (reducirMovimiento()) {
      hoja.close();
      return;
    }
    cerrando = true;
    hoja.classList.add('cerrando');
    const desde = hoja.style.translate || '0 0';
    hoja.style.translate = '';
    hoja.animate([{ translate: desde }, { translate: '0 100%' }], { duration: 320, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' })
      .onfinish = (e) => {
        hoja.close();
        e.target.cancel();
      };
  }

  function alCerrar() {
    cerrando = false;
    hoja.classList.remove('cerrando');
    hoja.style.translate = '';
    enHistoria = false;
    camino = null;
    delete sec.dataset.camino;
    limpiar();
  }

  // arrastrar la barrita hacia abajo también cierra
  let arrastre = null;
  const barra = sec.querySelector('[data-arrastre]');
  const alBajar = (e) => {
    if (e.target.closest('[data-cerrar]')) return;
    arrastre = { y: e.clientY, dy: 0 };
    barra.setPointerCapture(e.pointerId);
  };
  const alMover = (e) => {
    if (!arrastre) return;
    arrastre.dy = Math.max(0, e.clientY - arrastre.y);
    hoja.style.translate = `0 ${arrastre.dy}px`;
  };
  const alSoltar = () => {
    if (!arrastre) return;
    const { dy } = arrastre;
    arrastre = null;
    if (dy > 90) cerrarHoja();
    else {
      hoja.animate([{ translate: hoja.style.translate || '0 0' }, { translate: '0 0' }], { duration: 250, easing: EASE_OUT });
      hoja.style.translate = '';
    }
  };
  barra.addEventListener('pointerdown', alBajar);
  barra.addEventListener('pointermove', alMover);
  barra.addEventListener('pointerup', alSoltar);
  barra.addEventListener('pointercancel', alSoltar);

  const alCancelar = (e) => {
    e.preventDefault(); // Esc: cierra con la animación
    cerrarHoja();
  };
  const alClicHoja = (e) => {
    if (e.target === hoja || e.target.closest('[data-cerrar]')) cerrarHoja(); // el fondo oscuro o la X
  };
  hoja.addEventListener('cancel', alCancelar);
  hoja.addEventListener('close', alCerrar);
  hoja.addEventListener('click', alClicHoja);

  // ── escoger un camino ──
  function elegir(id) {
    const m = porId(id);
    if (!m) return;
    if (!caminos.classList.contains('listos')) terminarEntrada();
    limpiar();
    camino = id;
    sec.dataset.camino = id;

    // escena
    const k = KIKI[id];
    kiki.setAttribute('href', img(k.src));
    for (const [a, v] of Object.entries({ x: k.x, y: k.y, width: k.w, height: k.h })) kiki.setAttribute(a, v);
    titulo.textContent = m.historia.titulo;
    sec.querySelector('[data-narra]').textContent = `${m.nombre}: ${m.lema}. ${m.historia.tiempo.cifra} ${m.historia.tiempo.detalle}.`;

    // ficha
    ficha.className = `ficha tono-${TONO[id]}`;
    ficha.innerHTML = fichaHTML(m, sede);

    const yaAbierta = hoja.open;
    abrirHoja();
    if (yaAbierta) hoja.scrollTo({ top: 0, behavior: reducirMovimiento() ? 'auto' : 'smooth' });
    const quieto = reducirMovimiento();

    if (!quieto) {
      anima(ficha, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 160, easing: EASE_OUT, fill: 'backwards' });
      ficha.querySelectorAll('.ficha-puntos li').forEach((li, i) => {
        anima(li, [{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 420 + i * 90, easing: EASE_OUT, fill: 'backwards' });
      });
    }

    if (quieto) {
      // sin movimiento: directo al cuadro final
      rastroCirculo();
      encogido = id === 'recreativa' ? 1 : 0;
      dibujarEscena();
      for (const mo of momentosDe(id)) mo.f(true);
      enHistoria = false;
    } else {
      t = 0;
      rastro = [];
      // la cola ya viene completa desde arriba, fuera de la escena
      const [x0, y0] = entrada[0];
      for (let d = LARGO; d >= 0; d -= 6) rastro.push([x0 + d * 0.35, y0 - d]);
      momentos = momentosDe(id);
      enHistoria = true;
      dibujarEscena();
      arrancar();
    }
  }

  // ── bucle ──
  const activa = () => !reducirMovimiento() && enHistoria;

  function cuadro(ahora) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000 || 0.016));
    antes = ahora;
    reloj += dt;
    if (enHistoria) pasoEscena(dt);
    if (activa()) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (raf || !activa()) return;
    antes = performance.now();
    raf = requestAnimationFrame(cuadro);
  }

  // ── eventos ──
  const alClic = (e) => {
    const b = e.target.closest('[data-camino]');
    if (!b || !sec.contains(b)) return;
    elegir(b.dataset.camino);
  };
  sec.addEventListener('click', alClic);

  // en compu, al pasar el mouse la bolita da una vuelta sobre su eje como la Tierra (de izquierda a
  // derecha). Las letras van pegadas a la superficie: cada una se corre por su paralelo, se angosta
  // al acercarse a la orilla, pasa por detrás y vuelve a salir por el otro lado.
  const giros = new Set();
  function girar(bola) {
    // una sola bolita gira a la vez
    if (giros.size || reducirMovimiento()) return false;
    const ls = [...bola.querySelectorAll('.cara i')];
    for (const l of ls) l.style.transform = l.style.opacity = '';
    const rb = bola.getBoundingClientRect();
    const k = rb.width / bola.offsetWidth || 1; // por si está agrandada (hover) o aplastada
    const R = (bola.offsetWidth / 2) * 0.97;
    const datos = ls.map((el) => {
      const r = el.getBoundingClientRect();
      const x = (r.left + r.width / 2 - rb.left) / k - bola.offsetWidth / 2;
      const y = (r.top + r.height / 2 - rb.top) / (rb.height / bola.offsetHeight || 1) - bola.offsetHeight / 2;
      const aro = Math.sqrt(Math.max(R * R - y * y, 1)); // el paralelo donde va la letra
      const l0 = Math.asin(Math.max(-0.99, Math.min(0.99, x / aro)));
      return { el, x, aro, l0, c0: Math.cos(l0) };
    });
    bola.classList.add('girando');
    const ini = performance.now();
    const giro = { raf: 0 };
    giros.add(giro);
    const cuadro = (ahora) => {
      const t = Math.min(1, (ahora - ini) / GIRO);
      const th = easeInOut(t) * 2 * Math.PI;
      for (const d of datos) {
        const lam = d.l0 + th;
        const c = Math.cos(lam);
        d.el.style.transform = t < 1 ? `translateX(${(d.aro * Math.sin(lam) - d.x).toFixed(2)}px) scaleX(${Math.max(0.001, c / d.c0).toFixed(3)})` : '';
        // de espaldas no se ve; en la orilla se va apagando
        d.el.style.opacity = t < 1 ? Math.max(0, Math.min(1, (c + 0.05) / 0.25)).toFixed(2) : '';
      }
      if (t < 1) giro.raf = requestAnimationFrame(cuadro);
      else {
        bola.classList.remove('girando');
        giros.delete(giro);
      }
    };
    giro.raf = requestAnimationFrame(cuadro);
    return true;
  }
  // una vuelta por cada vez que el mouse llega: para otra, el mouse tiene que salir de verdad de la
  // bolita (las letras que pasan bajo el mouse o un brinquito no cuentan)
  const yaGiro = new WeakSet();
  const alEntrar = (e) => {
    if (e.pointerType !== 'mouse') return;
    const camino = e.target.closest?.('.camino');
    if (!camino || yaGiro.has(camino)) return;
    if (girar(camino.querySelector('.bola'))) yaGiro.add(camino);
  };
  const alMoverMouse = (e) => {
    for (const camino of caminos.querySelectorAll('.camino')) {
      if (!yaGiro.has(camino)) continue;
      const r = camino.getBoundingClientRect();
      const afuera = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) > r.width * 0.62;
      if (afuera) yaGiro.delete(camino);
    }
  };
  caminos.addEventListener('pointerover', alEntrar);
  document.addEventListener('pointermove', alMoverMouse, { passive: true });


  // ── entrada: la pelotita cae, rebota y en lo alto se abre en tres ──
  const pelota = sec.querySelector('.c-pelota');
  const quizBtn = sec.querySelector('[data-quiz-abrir]');
  const salen = [...caminos.querySelectorAll('.camino'), quizBtn].filter(Boolean);
  const animEntrada = [];
  const timersEntrada = [];
  const animaEntrada = (el, frames, opts) => {
    const a = el.animate(frames, { fill: 'forwards', ...opts });
    animEntrada.push(a);
    return a;
  };

  function listos() {
    sec.classList.remove('entrando', 'saliendo');
    caminos.classList.add('listos');
  }

  /** Corta la entrada a la mitad (si se escoge un camino antes de que termine). */
  function terminarEntrada() {
    for (const a of animEntrada) a.cancel();
    animEntrada.length = 0;
    for (const id of timersEntrada) clearTimeout(id);
    timersEntrada.length = 0;
    listos();
  }

  /** Dónde toca el piso la pelotita: entre las dos bolitas, a la altura de sus centros. */
  function piso() {
    const c = caminos.getBoundingClientRect();
    return { x: c.left + c.width / 2, y: c.top + (c.height * BOLITAS.cy) / BOLITAS.alto };
  }

  let ALTO_REBOTE = 90; // px que sube la pelotita antes de abrirse (se ajusta al tamaño de las bolitas)

  function entrar() {
    sec.classList.add('entrando');
    const p = piso();
    ALTO_REBOTE = Math.round((p.y - caminos.getBoundingClientRect().top) * 0.42);
    const r = sec.getBoundingClientRect();
    pelota.style.left = `${p.x - r.left}px`;
    pelota.style.top = `${p.y - r.top}px`;
    const alto = p.y + 60; // desde arriba de la pantalla
    const total = ENTRADA.cae + 160 + ENTRADA.sube;
    const o = (ms) => ms / total;
    const caer = 'cubic-bezier(.55, 0, 1, .45)';
    const subir = 'cubic-bezier(.15, .6, .35, 1)';
    const pos = (y, sx = 1, sy = sx) => `translateY(${y}px) scale(${sx}, ${sy})`;
    // cae grande (como si viniera hacia la pantalla), se aplasta, y rebota hacia arriba estirándose
    animaEntrada(pelota, [
      { transform: pos(-alto, 1.6), opacity: 0, easing: caer },
      { transform: pos(-alto * 0.8, 1.5), opacity: 1, offset: o(ENTRADA.cae * 0.12), easing: caer },
      { transform: pos(0, 1), offset: o(ENTRADA.cae) },
      { transform: pos(0, 1.35, 0.68), offset: o(ENTRADA.cae + 80) },
      { transform: pos(0, 1), offset: o(ENTRADA.cae + 160), easing: subir },
      { transform: pos(-ALTO_REBOTE * 0.55, 0.9, 1.12), offset: o(ENTRADA.cae + 160 + ENTRADA.sube * 0.4), easing: 'ease-out' },
      { transform: pos(-ALTO_REBOTE, 1.08) },
    ], { duration: total, delay: ENTRADA.espera, fill: 'both' }).onfinish = abrirPelotita;
    timersEntrada.push(setTimeout(() => cuerda.sacudir(1), ENTRADA.espera + ENTRADA.cae * 0.45));
  }

  /** Salpicaduras delicadas de la gotita celeste (las mismas del botón del inicio). */
  function salpicar() {
    const x = parseFloat(pelota.style.left);
    const y = parseFloat(pelota.style.top) - ALTO_REBOTE;
    for (let i = 0; i < 14; i++) {
      const g = document.createElement('span');
      g.className = 'gotita';
      const t0 = 4 + Math.random() * 5;
      g.style.cssText = `left:${x}px;top:${y}px;width:${t0}px;height:${t0}px`;
      sec.append(g);
      const ang = (i / 14) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
      const d = 22 + Math.random() * 30;
      const dx = Math.cos(ang) * d;
      const dy = Math.sin(ang) * d;
      const a = g.animate([
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) scale(.9)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 16}px)) scale(.3)`, opacity: 0 },
      ], { duration: 720 + Math.random() * 240, easing: 'cubic-bezier(.2,.7,.4,1)' });
      a.onfinish = () => g.remove();
      a.oncancel = () => g.remove();
      animEntrada.push(a);
    }
  }

  /** En lo alto del rebote la pelotita revienta y de ahí salen los botones, uno por uno. */
  function abrirPelotita() {
    // en lo alto la pelotita revienta como una gotita (igual que en el botón del inicio) y desaparece;
    // de ahí van saliendo los botones, uno por uno
    animaEntrada(pelota, [
      { opacity: 1, transform: `translateY(${-ALTO_REBOTE}px) scale(1.08)` },
      { opacity: 0, transform: `translateY(${-ALTO_REBOTE}px) scale(1.55)` },
    ], { duration: 260, easing: 'ease-out' });
    salpicar();
    const p = piso();
    const cy = p.y - ALTO_REBOTE;
    const d = pelota.offsetWidth;
    sec.classList.remove('entrando');
    sec.classList.add('saliendo');
    salen.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const dx = p.x - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      const k = d / Math.max(r.width, r.height);
      const esQuiz = b === quizBtn;
      const retraso = 220 + i * ENTRADA.entre;
      const vuelo = esQuiz ? ENTRADA.vueloQuiz : ENTRADA.vuelo;
      const total = vuelo + ENTRADA.aterriza;
      // lanzada: avanza parejo hacia su lugar y cae con gravedad (sin desviarse a otro lado)
      const cuadros = [];
      for (let j = 0; j <= 12; j++) {
        const u = j / 12;
        const ox = dx * (1 - u);
        const oy = dy * (1 - u * u);
        const esc = k + (1 - k) * (1 - (1 - u) ** 2);
        cuadros.push({ offset: (u * vuelo) / total, transform: `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) scale(${esc.toFixed(3)})`, opacity: Math.min(1, u / 0.3) });
      }
      // al llegar: se aplasta, da un brinquito de rebote y se acomoda (el piso es su borde de abajo)
      const h = r.height;
      const aplasta = (sx, sy, y = 0) => `translate(0, ${(y + ((1 - sy) * h) / 2).toFixed(1)}px) scale(${sx}, ${sy})`;
      const fuerza = esQuiz ? 0.5 : 1;
      const a = (ms) => (vuelo + ms) / total;
      cuadros.push(
        { offset: a(90), transform: aplasta(1 + 0.12 * fuerza, 1 - 0.15 * fuerza), opacity: 1, easing: 'ease-out' },
        { offset: a(250), transform: aplasta(0.97, 1.04, -16 * fuerza), opacity: 1, easing: 'ease-in' },
        { offset: a(390), transform: aplasta(1 + 0.05 * fuerza, 1 - 0.06 * fuerza), opacity: 1, easing: 'ease-out' },
        { offset: 1, transform: 'none', opacity: 1 },
      );
      cuadros[0].filter = 'saturate(.2) brightness(1.2)';
      cuadros[12].filter = 'none';
      animaEntrada(b, cuadros, { duration: total, delay: retraso, fill: 'backwards' });
      // el texto aparece cuando ya va llegando (en las bolitas, el texto vive dentro de .bola)
      [...(b.querySelector('.cara') ?? b).children].forEach((hijo, j) => {
        animaEntrada(hijo, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], {
          duration: 380, delay: retraso + vuelo * 0.75 + j * 90, easing: EASE_OUT, fill: 'backwards',
        });
      });
      // la cuerda brinca un poquito cuando cae cada bolita
      if (!esQuiz) timersEntrada.push(setTimeout(() => cuerda.sacudir(0.5), retraso + vuelo));
    });
    const fin = 220 + (salen.length - 1) * ENTRADA.entre + ENTRADA.vuelo + ENTRADA.aterriza;
    timersEntrada.push(setTimeout(listos, fin + 50));
  }

  if (reducirMovimiento()) {
    listos();
  } else {
    entrar();
  }

  return {
    elegir,
    destruir() {
      cancelAnimationFrame(raf);
      raf = 0;
      for (const a of animaciones) a.cancel();
      for (const id of timers) clearTimeout(id);
      for (const a of animEntrada) a.cancel();
      for (const id of timersEntrada) clearTimeout(id);
      cuerda.destruir();
      sec.removeEventListener('click', alClic);
      caminos.removeEventListener('pointerover', alEntrar);
      for (const g of giros) cancelAnimationFrame(g.raf);
      document.removeEventListener('pointermove', alMoverMouse);
      hoja.removeEventListener('close', alCerrar);
      hoja.removeEventListener('cancel', alCancelar);
      if (hoja.open) hoja.close();
    },
  };
}
