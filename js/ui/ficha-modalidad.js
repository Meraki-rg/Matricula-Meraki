import { CONTENIDO } from '../data/contenido.js';
import { MODALIDADES } from '../data/modalidades.js';
import { enlaceRecorrido, modalidadElegida } from '../services/eleccion.js';
import { dibujoCamino } from './dibujos-camino.js';
import { img } from '../views/components.js';
import { icono } from '../views/icons.js';
import { esc } from '../utils/format.js';
import { reducirMovimiento } from './movimiento.js';
import { banda, muestrear, recortar } from './satin.js';

/*
 * La ficha de cada modalidad dentro de la hoja, con el diseño del Canva de la academia:
 * el encabezado como un papel ("Gimnasia rítmica" + la modalidad) y las cards unidas por flechitas
 * dibujadas a mano que se trazan mientras se baja. Cada card tiene su aparato, con un sentido:
 *
 * - Encabezado: la cinta envuelve la card de forma vertical (dos vueltas), da vueltas entre el texto,
 *   hace un infinito por toda la card y se va.
 * - Objetivos: la pelota rebota dentro de la card; cuando pierde fuerza la lanzan hacia arriba,
 *   se sale por arriba y vuelve a caer (como en una competencia).
 * - Compromiso ↔ Inversión: malabares con las mazas entre las dos cards: llega una y se lanza la otra.
 * - Actividades: un hula hula parado atraviesa la card (por delante a un lado, por detrás al otro) y gira.
 * - Perfil ideal: las zapatillas de punta (las de los aparatos) dan pasitos delicados en puntas.
 *
 * Al bajar el collage se va armando; al subir, cada cosa se va como llegó.
 * - Cierre: para ver los horarios, un botón que lleva solo a los de esta modalidad.
 */

const TXT = CONTENIDO.modalidades.historia;
const NS = 'http://www.w3.org/2000/svg';
const TONO_MODO = { recreativa: 'lima', competitiva: 'morado' };

// ── Ajustes fáciles ─────────────────────────────────────────────────────────
// La cinta del título, en segundos: las dos vueltas envolviendo la card, las vueltas entre el texto, el
// infinito por toda la card (0: no lo hace) y la salida volando; cuántas vueltas da en las dos primeras, qué
// tan anchas son las del texto y qué tan larga es la tela (1: la de siempre)
const RUTINA = { envolver: 1.8, texto: 1.5, infinito: 1.4, vuela: 0.6, enlace: 0.3, grosor: 9, vueltas: 2, ancho: 0.62, largo: 1 };
// La pelota de Objetivos: gravedad (px/s²), cuánto rebota y qué tan alto la lanzan por encima de la card
const PELOTA = { gravedad: 1500, rebote: 0.74, lanzar: 170, diametro: 34 };
// Las mazas: cada cuánto se lanzan (ms), cuánto tarda el vuelo y qué tan alto suben
const MAZAS = { cada: 4200, vuelo: 1050, otra: 820, alto: 86 };
// ────────────────────────────────────────────────────────────────────────────

/** Una flechita dibujada a mano (la punta la arma crearFicha según hacia dónde termina el trazo). */
const TRAZOS = {
  rizo: 'M92 4C104 10 104 26 92 30C80 34 76 20 88 16C102 11 104 38 92 56C84 68 72 76 56 82',
  baja: 'M40 4C22 22 20 52 38 84',
  lado: 'M6 28C34 8 76 8 110 30',
  vuelta: 'M104 4C110 40 86 70 22 80',
  sube: 'M10 8C16 56 64 78 110 72',
};
const flecha = (forma, clase = '') => `
  <svg class="f-flecha f-flecha-${forma} ${clase}" viewBox="0 0 120 90" aria-hidden="true" focusable="false">
    <path class="f-flecha-trazo" pathLength="1" d="${TRAZOS[forma]}"/><path class="f-flecha-punta"/>
  </svg>`;

/** Las tres capas de la cinta del título: detrás de la card, sobre su fondo y encima de las letras (las mueve cintaDelTitulo). */
export const CAPAS_CINTA = {
  atras: `
      <svg class="f-cinta f-cinta-atras" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="fGradCinta" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#C3D86F"/><stop offset=".5" stop-color="#50BBB8"/><stop offset="1" stop-color="#5E348B"/>
          </linearGradient>
        </defs>
        <path class="f-cinta-cuerpo" fill="url(#fGradCinta)"/>
        <path class="f-cinta-brillo"/>
      </svg>`,
  adelante: `
      <svg class="f-cinta f-cinta-adelante" aria-hidden="true" focusable="false">
        <defs>
          <mask id="fMascaraCinta" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000">
            <path class="f-cinta-mascara"/>
          </mask>
        </defs>
        <g mask="url(#fMascaraCinta)">
          <path class="f-cinta-cuerpo" fill="url(#fGradCinta)"/>
          <path class="f-cinta-brillo"/>
        </g>
      </svg>`,
  encima: `
      <svg class="f-cinta f-cinta-encima" aria-hidden="true" focusable="false">
        <defs>
          <mask id="fMascaraEncima" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000">
            <path class="f-cinta-mascara"/>
          </mask>
        </defs>
        <g mask="url(#fMascaraEncima)">
          <path class="f-cinta-cuerpo" fill="url(#fGradCinta)"/>
          <path class="f-cinta-brillo"/>
        </g>
        <g class="f-varilla"><line class="f-varilla-palo"/><line class="f-varilla-mango"/></g>
      </svg>`,
};

/** Una maza (la de los aparatos de la academia). */
export const maza = (clase = '') => `
  <svg class="maza ${clase}" viewBox="0 0 40 118" aria-hidden="true" focusable="false">
    <path class="maza-cuerpo" d="M20 3C31 3 35 14 34 30 33 44 27 54 23 61H17C13 54 7 44 6 30 5 14 9 3 20 3Z"/>
    <path class="maza-raya" d="M9 38Q20 43 31 38M10 45Q20 50 30 45"/>
    <rect class="maza-cuello" x="17.5" y="59" width="5" height="46" rx="2.5"/>
    <circle class="maza-cuello" cx="20" cy="108" r="7"/><circle class="maza-hueco" cx="20" cy="108" r="2.6"/>
  </svg>`;

/** Una zapatilla de punta (recortada del dibujo de aparatos de la academia). */
const zapatilla = (lado) => `<img class="zapatilla zapatilla-${lado}" src="${img(`zapatilla-${lado}`)}" alt="" width="${lado === 'izq' ? 23 : 25}" height="60" decoding="async">`;

/** Los colores del aro, repetidos a lo largo (lima → celeste → lila → lima, para que la vuelta no se corte). */
export const PARADAS_ARO = '<stop offset="0" stop-color="#C3D86F"/><stop offset=".33" stop-color="#50BBB8"/><stop offset=".66" stop-color="#8A68B8"/><stop offset="1" stop-color="#C3D86F"/>';

/* El hula hula de Actividades: sus colores corren a lo largo del aro (hacia arriba por un lado y hacia
   abajo por el otro), así se nota que gira. */
const gradAroFicha = (id, dir) => `
            <linearGradient id="${id}" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1="0" y1="0" x2="0" y2="50">
              ${PARADAS_ARO}
              <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="0 ${dir * 50}" dur=".8s" repeatCount="indefinite"/>
            </linearGradient>`;

const vinetas = (lista) => `<ul class="f-lista">${lista.map((v) => `
  <li>${v.etiqueta ? `<u>${esc(v.etiqueta)}:</u> ` : ''}${esc(v.texto)}</li>`).join('')}</ul>`;

const ORDEN = ['objetivos', 'compromiso', 'inversion', 'actividades', 'perfil'];
const card = (clave, lista, extra = '') => `
  <section class="f-card f-${clave} f-aparece" aria-labelledby="f-t-${clave}">
    <div class="f-card-cab">
      <h4 class="f-pill" id="f-t-${clave}">${esc(TXT.tarjetas[clave])}</h4>
      <span class="f-num" aria-hidden="true">${String(ORDEN.indexOf(clave) + 1).padStart(2, '0')}</span>
    </div>
    ${vinetas(lista)}
    ${extra}
  </section>`;

/** La ficha completa de la modalidad (va dentro de la hoja, debajo de la escena de Kiki). */
export function fichaHTML(m, sede) {
  const t = m.tarjetas;
  // con sede: sigue el recorrido (nivel → edad → horarios); sin sede: la escoge
  const horarios = sede ? enlaceRecorrido(sede.id, m.id) : `#modalidad/${m.id}`;
  const matricula = sede ? `#sede/${sede.id}/matricula?modalidad=${m.id}` : '#sedes';
  const otra = MODALIDADES.find((x) => x.id !== m.id); // para "Ver Competitiva" / "Ver Recreativa"
  return `
    <header class="f-cab f-aparece tono-${TONO_MODO[m.id]}">
      ${CAPAS_CINTA.atras}
      <div class="f-papel">
      ${CAPAS_CINTA.adelante}
        <p class="f-cab-gr">${esc(TXT.gimnasia)}</p>
        <h3 class="f-cab-modo" id="t-hoja">${esc(m.nombre)}</h3>
      ${CAPAS_CINTA.encima}
      </div>
    </header>

    ${flecha('rizo', 'f-sola f-a-der')}
    ${card('objetivos', t.objetivos, '<div class="f-cancha" aria-hidden="true"><span class="f-pelota"></span></div>')}
    ${flecha('baja', 'f-sola f-a-izq')}

    <div class="f-par f-par-mazas">
      ${card('compromiso', t.compromiso)}
      ${flecha('lado', 'f-entre')}
      ${card('inversion', t.inversion)}
      <div class="f-malabar" aria-hidden="true">${maza('f-maza')}${maza('f-maza')}</div>
    </div>

    ${flecha('vuelta', 'f-sola f-a-centro')}

    <div class="f-par">
      <div class="f-con-aro f-aparece">
        <svg class="f-aro f-aro-atras" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>${gradAroFicha('fGradAro', -1)}${gradAroFicha('fGradAroAd', 1)}</defs>
          <path class="f-aro-base" d="M50 98A48 48 0 0 1 50 2" stroke="url(#fGradAro)"/>
        </svg>
        ${card('actividades', t.actividades)}
        <svg class="f-aro f-aro-adelante" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path class="f-aro-base" d="M50 2A48 48 0 0 1 50 98" stroke="url(#fGradAroAd)"/>
        </svg>
      </div>
      ${flecha('sube', 'f-entre')}
      ${card('perfil', t.perfil, `<div class="f-piso" aria-hidden="true"><div class="f-pasitos">${zapatilla('izq')}${zapatilla('der')}</div></div>`)}
    </div>

    ${m.nota ? `<p class="f-nota f-aparece">${esc(m.nota)}</p>` : ''}

    <div class="f-cierre f-aparece">
      ${cierre(m, sede, horarios, matricula)}
      <div class="f-cierre-btns">
        ${botonCierre(m, sede, horarios, matricula)}
        ${otra ? `<button class="btn f-btn-otra f-otra-${otra.id}" type="button" data-otra="${otra.id}"><span class="f-bolita f-dibujo-${otra.id}" aria-hidden="true">${dibujoCamino(otra.id)}</span> ${esc(TXT.verOtra)} ${esc(otra.nombre)}</button>` : ''}
      </div>
      ${sede && !modalidadElegida() ? `<a class="btn ghost btn-chico" href="${matricula}">Matricular ${icono('derecha')}</a>` : ''}
    </div>`;
}

/*
 * El cierre de la ficha depende de la modalidad que ya escogió (pocos botones, para no confundir):
 * - es esta misma: "¡Esta es su modalidad!" y el botón para seguir con la matrícula (o a escoger sede);
 * - escogió la otra: solo se ve (sin botón para cambiarse): "Su modalidad es …" y el de ver la suya;
 * - todavía no escoge: sin sede, «Elegir esta modalidad»; con sede, ver los horarios de esta modalidad.
 * (Al lado siempre está el de ver la otra modalidad.)
 */
function cierre(m, sede) {
  const ya = modalidadElegida();
  const txt = ya === m.id ? TXT.cierreEsLaSuya
    : ya ? TXT.cierreOtra.replace('{modalidad}', MODALIDADES.find((x) => x.id === ya)?.nombre ?? '')
    : sede ? TXT.cierre : TXT.cierreSinSede;
  return `<p class="f-cierre-txt">${esc(txt)}</p>`;
}
function botonCierre(m, sede, horarios, matricula) {
  const ya = modalidadElegida();
  if (ya === m.id) {
    return `<a class="btn f-btn-horarios f-btn-elegir f-elegir-${m.id}" href="${sede ? matricula : `#sedes?horarios=${m.id}`}">${icono('check')} ${esc(sede ? TXT.seguirMatricula : TXT.seguirSede)} ${icono('derecha')}</a>`;
  }
  if (ya) return ''; // escogió la otra: esta solo se ve
  return `<a class="btn f-btn-horarios ${sede ? '' : `f-btn-elegir f-elegir-${m.id}`}" href="${horarios}">${sede ? `${icono('reloj')} ${esc(TXT.verHorarios)} · ${esc(m.horarios)}` : `${icono('check')} ${esc(TXT.elegir)}`}</a>`;
}

/**
 * Le da vida a la ficha ya puesta en la hoja: flechas y cards que aparecen al bajar, y cada aparato
 * animado solo mientras se ve. Devuelve destruir().
 */
export function crearFicha(ficha, hoja) {
  const quieto = reducirMovimiento();
  if (quieto) ficha.querySelectorAll('.f-aro').forEach((a) => a.pauseAnimations?.()); // el aro quieto
  const vivos = []; // { el, paso(dt), visible }
  let raf = 0;
  let antes = 0;
  const timers = [];
  const animaciones = [];

  // ── puntas de las flechas: siguen la dirección con que termina cada trazo ──
  for (const svg of ficha.querySelectorAll('.f-flecha')) {
    const trazo = svg.querySelector('.f-flecha-trazo');
    const largo = trazo.getTotalLength();
    const a = trazo.getPointAtLength(largo);
    const b = trazo.getPointAtLength(Math.max(0, largo - 6));
    const ang = Math.atan2(a.y - b.y, a.x - b.x);
    const ala = (g) => `L${(a.x - 14 * Math.cos(ang + g)).toFixed(1)} ${(a.y - 14 * Math.sin(ang + g)).toFixed(1)}`;
    svg.querySelector('.f-flecha-punta').setAttribute('d', `M${a.x.toFixed(1)} ${a.y.toFixed(1)}${ala(0.5)}M${a.x.toFixed(1)} ${a.y.toFixed(1)}${ala(-0.5)}`);
  }

  // ── aparecer al bajar ──
  const aparecen = [...ficha.querySelectorAll('.f-aparece, .f-flecha')];
  if (quieto) for (const el of aparecen) el.classList.add('visto');
  else {
    // Todo lo que ya pasó por encima de la "línea" (un poquito arriba del borde de abajo) tiene que
    // verse, y lo de abajo no. Va saliendo en su orden (card, flecha, card…) y al subir se va de abajo
    // hacia arriba mientras todavía se ve, así se nota cómo se va cada cosa. Lo que ya quedó arriba
    // de la pantalla se pone de una.
    let listos = 0; // los primeros "listos" están a la vista
    let espera = 0;
    let pendiente = 0;
    // dónde queda su borde de arriba en la hoja, sin contar lo que baja cuando está escondido (34px en el CSS)
    const arribaDe = (el) => el.getBoundingClientRect().top - hoja.getBoundingClientRect().top - (el.classList.contains('visto') ? 0 : 34);
    const meta = () => {
      const linea = hoja.clientHeight * 0.9;
      let n = 0;
      while (n < aparecen.length && arribaDe(aparecen[n]) < linea) n++;
      return n;
    };
    const turno = () => {
      espera = 0;
      const n = meta();
      if (listos < n) {
        const el = aparecen[listos++];
        el.classList.add('visto');
        el.dispatchEvent(new Event('aparece'));
        const ya = arribaDe(el) + el.offsetHeight < 0 || listos < n - 2; // ya quedó atrás: sin esperar
        espera = setTimeout(turno, ya ? 30 : el.classList.contains('f-flecha') ? 380 : 240);
      } else if (listos > n) {
        const el = aparecen[--listos];
        el.classList.remove('visto');
        el.dispatchEvent(new Event('desaparece'));
        espera = setTimeout(turno, 90);
      }
    };
    const alMover = () => {
      if (espera || pendiente) return;
      pendiente = requestAnimationFrame(() => { pendiente = 0; if (!espera) turno(); });
    };
    hoja.addEventListener('scroll', alMover, { passive: true });
    espera = setTimeout(turno, 120);
    timers.push({ limpiar: () => { clearTimeout(espera); cancelAnimationFrame(pendiente); hoja.removeEventListener('scroll', alMover); } });
  }

  // ── cada aparato corre solo mientras se ve ──
  const vista = quieto ? null : new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      const v = vivos.find((x) => x.el === e.target);
      if (v) v.visible = e.isIntersecting;
    }
    arrancar();
  }, { root: hoja });

  function cuadro(ahora) {
    raf = 0;
    const dt = Math.min(0.04, Math.max(0, (ahora - antes) / 1000 || 0.016));
    antes = ahora;
    let alguno = false;
    for (const v of vivos) {
      if (!v.visible) continue;
      v.paso(dt);
      alguno = true;
    }
    if (alguno && hoja.open) raf = requestAnimationFrame(cuadro);
  }
  function arrancar() {
    if (raf || quieto || !hoja.open || !vivos.some((v) => v.visible)) return;
    antes = performance.now();
    raf = requestAnimationFrame(cuadro);
  }
  const vivir = (el, paso) => {
    vivos.push({ el, paso, visible: false });
    vista?.observe(el);
  };

  cintaDelTitulo(ficha.querySelector('.f-cab'), vivir, quieto);
  pelotaQueRebota(ficha.querySelector('.f-cancha'), vivir, quieto);
  malabares(ficha.querySelector('.f-par-mazas'), quieto, timers, animaciones);
  aroQueCae(ficha.querySelector('.f-con-aro'), quieto, animaciones);

  return {
    destruir() {
      cancelAnimationFrame(raf);
      raf = 0;
      vista?.disconnect();
      for (const id of timers) (id?.limpiar ? id.limpiar() : clearTimeout(id));
      for (const a of animaciones) a.cancel();
      vivos.length = 0;
    },
  };
}

// ── la cinta del título: abraza la card, se pasea entre las letras, hace un infinito y se va ──
/*
 * Como en el inicio: la punta de la varilla dibuja y la cinta es su rastro. Al aparecer el título:
 *   1. envuelve la card de forma vertical, dos vueltas, como cuando se envuelve un regalo: baja por
 *      delante, da la vuelta por el borde de abajo, sube por detrás y vuelve a salir por arriba;
 *   2. da un par de vueltas entre el texto: por arriba pasa detrás de las letras y por abajo delante;
 *   3. hace un infinito por toda la card: baja por delante y sube por detrás;
 *   4. se va volando y se desvanece.
 *
 * Tres capas, de abajo hacia arriba: detrás de la card, sobre el fondo de la card (debajo de las
 * letras) y encima de las letras. Cada punto de la cinta recuerda en qué capa iba (nivel 0, 1 o 2) y
 * las dos capas de arriba solo enseñan, con una máscara, los tramos que les tocan.
 */
const ARRIBA = 60; // px por encima del título que cubre el dibujo de la cinta (igual que .f-cinta en el CSS)
const ORILLA = 26; // px a los lados del título que cubre el dibujo de la cinta
const ESPERA_CINTA = 1400; // ms después de abrir la hoja en que llega la cinta

/** repetir: segundos de descanso para volver a salir sola (la de la matrícula); sin él, sale al aparecer el título. rutina: lo que cambia de RUTINA. */
export function cintaDelTitulo(cab, vivir, quieto, repetir = null, rutina = {}) {
  const atras = cab?.querySelector('.f-cinta-atras');
  const fondo = cab?.querySelector('.f-cinta-adelante');
  const encima = cab?.querySelector('.f-cinta-encima');
  if (!atras || !fondo || !encima) return;
  const capas = [atras, fondo, encima];
  const irse = () => { for (const s of capas) s.classList.add('ida'); };
  if (quieto) { irse(); return; } // sin movimiento no hay rutina: no sale
  const cuerpos = capas.map((s) => s.querySelector('.f-cinta-cuerpo'));
  const brillos = capas.map((s) => s.querySelector('.f-cinta-brillo'));
  const mascaras = [fondo, encima].map((s) => s.querySelector('.f-cinta-mascara'));
  const palo = encima.querySelector('.f-varilla-palo');
  const mango = encima.querySelector('.f-varilla-mango');
  const { envolver: T1, texto: T2, infinito: T3, vuela: T4, enlace, grosor, vueltas, ancho, largo: tela } = { ...RUTINA, ...rutina };
  const fin = T1 + T2 + T3;
  const DIR = [0.55, 0.83]; // hacia dónde sale la varilla desde la punta
  let card = { x0: 0, y0: 0, x1: 0, y1: 0 }; // la card del título, en las medidas del dibujo
  let nivel = 1; // 0: detrás de la card · 1: sobre su fondo, bajo las letras · 2: encima de las letras
  let adentro = false;
  let reloj = 0;
  let rastro = [];
  let largo = 400;
  let c = { x: 0, y: 0 };
  let A = 100;
  let B = 60;
  let h = 100;
  let W = 300;

  function medir() {
    const w = cab.offsetWidth;
    h = cab.offsetHeight;
    W = w + ORILLA * 2;
    const H = h + ARRIBA + ORILLA;
    for (const s of capas) {
      s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      s.style.width = `${W}px`;
      s.style.height = `${H}px`;
    }
    card = { x0: ORILLA, y0: ARRIBA, x1: ORILLA + w, y1: ARRIBA + h };
    c = { x: W / 2, y: ARRIBA + h / 2 };
    A = Math.min(W / 2 - 14, 260);
    B = H / 2 - 8;
    largo = Math.min(600, W * 1.45) * tela;
  }

  // 1. envolver la card de forma vertical: dos vueltas que avanzan de izquierda a derecha. Baja por
  //    delante (encima de todo) y sube por detrás de la card, asomándose por los bordes de arriba y abajo.
  const envolver = (u) => {
    const a = u * vueltas * Math.PI * 2;
    const xc = c.x - (W / 2 - ORILLA) * 0.5 + (W - 2 * ORILLA) * 0.5 * u;
    return [xc + 16 * Math.sin(a), c.y - (h / 2 + 16) * Math.cos(a)];
  };
  const nivelEnvolver = (u) => (Math.sin(u * vueltas * Math.PI * 2) > 0 ? 2 : 0);
  // 2. un par de vueltas entre el texto: por arriba detrás de las letras y por abajo delante
  const entreTexto = (u) => {
    const a = -Math.PI / 2 + u * vueltas * Math.PI * 2;
    return [c.x + (W / 2 - ORILLA) * ancho * Math.cos(a), c.y + h * 0.28 * Math.sin(a)];
  };
  const nivelTexto = (u) => (Math.sin(-Math.PI / 2 + u * vueltas * Math.PI * 2) > 0 ? 2 : 1);
  // 3. un infinito por toda la card: baja por delante (sobre la card, bajo las letras) y sube por detrás
  const infinito = (u) => {
    const a = u * 2 * Math.PI;
    return [c.x + (W / 2 - ORILLA + 18) * Math.cos(a), c.y + (h / 2 + 18) * Math.sin(2 * a)];
  };
  const nivelInfinito = (u) => (Math.cos(2 * u * 2 * Math.PI) > 0 ? 1 : 0);

  /** Mezcla suave hacia el comienzo de la siguiente figura en los últimos "enlace" segundos. */
  const enlazar = ([x, y], falta, [x2, y2]) => {
    if (falta >= enlace) return [x, y];
    const w = 1 - falta / enlace;
    const s = w * w * (3 - 2 * w);
    return [x + (x2 - x) * s, y + (y2 - y) * s];
  };

  /** Dónde está la punta de la varilla en el segundo t, y en qué capa va. */
  function punta(t) {
    if (t < T1) {
      const u = t / T1;
      return { p: enlazar(envolver(u), T1 - t, entreTexto(0)), n: nivelEnvolver(u) };
    }
    if (t < T1 + T2) {
      const u = (t - T1) / T2;
      return { p: enlazar(entreTexto(u), T1 + T2 - t, infinito(0)), n: nivelTexto(u) };
    }
    if (t < fin) {
      const u = (t - T1 - T2) / T3;
      return { p: infinito(u), n: nivelInfinito(u) };
    }
    // se va volando hacia arriba a la derecha, por delante
    const [x0, y0] = infinito(1);
    const u = (t - fin) / T4;
    return { p: [x0 + u * W * 0.9, y0 - u * u * 260], n: 1 };
  }

  function mover({ p: [x, y], n }) {
    const dentro = x > card.x0 && x < card.x1 && y > card.y0 && y < card.y1;
    nivel = n;
    adentro = dentro;
    const u = rastro.at(-1);
    if (u) {
      const pasos = Math.min(24, Math.max(1, Math.ceil(Math.hypot(x - u[0], y - u[1]) / 3)));
      for (let q = 1; q <= pasos; q++) rastro.push([u[0] + ((x - u[0]) * q) / pasos, u[1] + ((y - u[1]) * q) / pasos, nivel]);
    } else rastro.push([x, y, nivel]);
    rastro = recortar(rastro, largo);
  }

  /** La máscara de una capa: un trazo grueso por los tramos que van en ese nivel o más arriba. */
  function tramos(desde) {
    let d = '';
    let seguido = false;
    for (const [x, y, f] of rastro) {
      if (f >= desde) {
        d += `${seguido ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
        seguido = true;
      } else seguido = false;
    }
    return d;
  }

  function dibujar() {
    if (rastro.length < 2) return;
    const [hx, hy] = rastro.at(-1);
    const { cuerpo: dc, brillo: db } = banda(muestrear(rastro, largo, 100), grosor, reloj);
    for (const k of cuerpos) k.setAttribute('d', dc);
    for (const b of brillos) b.setAttribute('d', db);
    mascaras[0].setAttribute('d', tramos(1));
    mascaras[1].setAttribute('d', tramos(2));
    // la varilla va en la mano, por delante; si la punta va por detrás de la card, no se ve
    palo.parentNode.style.opacity = adentro && nivel === 0 ? '0' : '';
    const L = 44;
    const ex = hx + DIR[0] * L;
    const ey = hy + DIR[1] * L;
    for (const [l, a] of [[palo, [hx, hy]], [mango, [hx + DIR[0] * L * 0.62, hy + DIR[1] * L * 0.62]]]) {
      l.setAttribute('x1', a[0].toFixed(1));
      l.setAttribute('y1', a[1].toFixed(1));
      l.setAttribute('x2', ex.toFixed(1));
      l.setAttribute('y2', ey.toFixed(1));
    }
  }

  /** Empieza: la cinta llega desde arriba a la izquierda, ya extendida. */
  function empezar() {
    medir();
    for (const s of capas) s.classList.remove('ida');
    const [x0, y0] = punta(0).p;
    rastro = [];
    nivel = 1;
    adentro = false;
    for (let d = largo; d >= 0; d -= 6) rastro.push([x0 - d * 0.45, y0 - d * 0.7, 2]);
    reloj = 0;
    dibujar();
  }

  // al abrir la hoja espera un momento; después, al volver al título, llega de una
  const abierta = performance.now();
  let espera = 0;
  cab.addEventListener('aparece', () => {
    clearTimeout(espera);
    espera = setTimeout(empezar, Math.max(0, ESPERA_CINTA - (performance.now() - abierta)));
  });
  cab.addEventListener('desaparece', () => {
    clearTimeout(espera);
    reloj = fin + T4;
    irse();
  });
  irse();
  let descanso = 0.7; // primero entra la pantalla
  vivir(encima, (dt) => {
    if (!rastro.length || reloj >= fin + T4) { // no ha llegado o ya se fue
      if (repetir !== null && (descanso -= dt) <= 0) {
        descanso = repetir;
        empezar();
      }
      return;
    }
    for (let q = 0; q < 3; q++) {
      reloj += dt / 3;
      mover(punta(reloj));
    }
    if (reloj >= fin) irse(); // se desvanece mientras se va
    dibujar();
  });
}

// ── Objetivos: la pelota que rebota y la lanzan ──────────────────────────────
function pelotaQueRebota(cancha, vivir, quieto) {
  if (!cancha) return;
  const bola = cancha.querySelector('.f-pelota');
  const { gravedad: g, rebote, lanzar, diametro: D } = PELOTA;
  const r = D / 2;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let giro = 0;
  let aplasta = 0;
  let listo = false;

  function empezar() {
    const W = cancha.clientWidth;
    x = W * (0.25 + Math.random() * 0.5);
    y = -r - 20;
    vx = (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 60);
    vy = 0;
    listo = true;
  }

  function poner() {
    const k = 1 - aplasta * 0.28;
    bola.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r + (1 - k) * r).toFixed(1)}px) scale(${(2 - k).toFixed(3)}, ${k.toFixed(3)}) rotate(${giro.toFixed(1)}deg)`;
  }

  if (quieto) {
    bola.classList.add('quieta');
    return;
  }

  vivir(cancha, (dt) => {
    const W = cancha.clientWidth;
    const H = cancha.clientHeight;
    if (!listo || !W) empezar();
    const piso = H - r - 8;
    vy += g * dt;
    x += vx * dt;
    y += vy * dt;
    giro += ((vx * dt) / r) * (180 / Math.PI);
    aplasta = Math.max(0, aplasta - dt * 7);
    // las paredes de la card
    if (x < r) { x = r; vx = Math.abs(vx); }
    if (x > W - r) { x = W - r; vx = -Math.abs(vx); }
    // el piso: rebota cada vez menos; cuando ya casi no rebota, la lanzan bien alto (se sale por arriba)
    if (y > piso && vy > 0) {
      y = piso;
      aplasta = Math.min(1, vy / 900);
      vy = -vy * rebote;
      vx *= 0.9;
      if (Math.abs(vy) < 330) {
        vy = -Math.sqrt(2 * g * (piso + lanzar));
        vx = (W / 2 - x) * 0.4 + (Math.random() - 0.5) * 160;
      }
    }
    poner();
  });
}

// ── Compromiso ↔ Inversión: malabares con las mazas ─────────────────────────
function malabares(par, quieto, timers, animaciones) {
  if (!par) return;
  const caja = par.querySelector('.f-malabar');
  const mazas = [...caja.querySelectorAll('.f-maza')];
  const cards = [par.querySelector('.f-compromiso'), par.querySelector('.f-inversion')];
  let lado = [0, 1]; // en qué card está cada maza
  let corriendo = false;

  /** Dónde descansa una maza en cada card: acostadita en la esquina de abajo que da hacia la otra card. */
  function reposo(i) {
    const rp = par.getBoundingClientRect();
    const rc = cards[i].getBoundingClientRect();
    const juntas = cards[1].getBoundingClientRect().top - cards[0].getBoundingClientRect().top < 80;
    const x = i === 0 || !juntas ? rc.right - rp.left - 40 : rc.left - rp.left + 40;
    const y = rc.bottom - rp.top - 22;
    return { x, y, rot: i === 0 ? 62 : -62 };
  }

  function colocar() {
    mazas.forEach((m, k) => {
      const p = reposo(lado[k]);
      m.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
    });
  }

  function lanzar(k, desde, hacia) {
    const a = reposo(desde);
    const b = reposo(hacia);
    const cima = Math.min(a.y, b.y) - MAZAS.alto;
    const vueltas = (hacia > desde ? 1 : -1) * 720;
    const cuadros = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const x = a.x + (b.x - a.x) * u;
      // parábola que pasa por a, la cima y b
      const y = (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * (2 * cima - (a.y + b.y) / 2) + u * u * b.y;
      const rot = a.rot + (b.rot - a.rot + vueltas) * u;
      cuadros.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)` });
    }
    const an = mazas[k].animate(cuadros, { duration: MAZAS.vuelo, easing: 'linear', fill: 'forwards' });
    animaciones.push(an);
    an.onfinish = () => {
      mazas[k].style.transform = cuadros.at(-1).transform;
      an.cancel();
    };
  }

  function ronda() {
    if (!par.isConnected) return;
    // la maza de Compromiso vuela a Inversión y, justo antes de que llegue, la de Inversión vuela a Compromiso
    const enCompromiso = lado.indexOf(0);
    const enInversion = lado.indexOf(1);
    lanzar(enCompromiso, 0, 1);
    timers.push(setTimeout(() => lanzar(enInversion, 1, 0), MAZAS.otra));
    timers.push(setTimeout(() => {
      lado = lado.map((l) => 1 - l);
      ronda();
    }, MAZAS.cada));
  }

  colocar();
  new ResizeObserver(() => { if (!corriendo || quieto) colocar(); }).observe(par);
  if (quieto) return;
  // empiezan cuando el par ya se ve
  const io = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting) || corriendo) return;
    corriendo = true;
    io.disconnect();
    colocar();
    timers.push(setTimeout(ronda, 900));
  }, { root: par.closest('dialog'), threshold: 0.6 });
  io.observe(par);
}

// ── Actividades: el hula hula parado cae y atraviesa la card ─────────────────
function aroQueCae(con, quieto, animaciones) {
  if (!con) return;
  if (quieto) {
    con.classList.add('con-aro');
    return;
  }
  con.addEventListener('aparece', () => {
    con.classList.add('con-aro');
    for (const aro of con.querySelectorAll('.f-aro')) {
      animaciones.push(aro.animate([{ opacity: 0, scale: '.6' }, { opacity: 1, scale: '1' }], { duration: 600, delay: 300, easing: 'cubic-bezier(.34, 1.4, .64, 1)', fill: 'backwards' }));
    }
  });
}
