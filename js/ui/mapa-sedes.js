import { esc } from '../utils/format.js';
import { img } from '../views/components.js';
import { reducirMovimiento } from './movimiento.js';

/*
 * El mapita de Alajuela en "Escoja su sede": dibujado como de cuento (contorno grueso tipo sticker,
 * volcanes que echan humito, arbolitos que se mecen, nubes, el río que corre y un carrito que va y
 * viene por la carretera entre las dos sedes). Cada sede es un "blip" como los de los mapas de los
 * videojuegos, pero para niños: una burbuja de su color con su aparato adentro, que cae rebotando,
 * respira y tiene una onda en el piso. Tocarla lleva a la sede.
 *
 * La forma de la provincia y los lugares son aproximados (es un dibujo, no un mapa exacto).
 */

// ── Ajustes fáciles (unidades del dibujo: 400 × 360) ────────────────────────
// dónde va cada sede en el mapa (más o menos donde están, un poquito separadas para que no se tapen)
const LUGAR = { 'san-ramon': [132, 250], naranjo: [236, 236] };
const COLOR = { turquesa: ['#50BBB8', '#2E8F8C'], morado: ['#7B4BB0', '#4A2470'], lima: ['#B5CC34', '#7E9410'] };
// la provincia, a mano alzada (de arriba a la izquierda, en el sentido del reloj)
const PROVINCIA = [
  [40, 74], [92, 52], [150, 64], [208, 42], [268, 58], [328, 46], [366, 72], [352, 122], [334, 170], [322, 214],
  [304, 250], [314, 288], [292, 322], [250, 332], [206, 316], [168, 332], [122, 342], [92, 318], [106, 282],
  [82, 240], [66, 192], [42, 152], [24, 110],
];
// la carretera: entra por la izquierda, pasa por San Ramón y Naranjo y sigue hacia la derecha
const CARRETERA = 'M70 284 C96 278 112 262 132 266 S170 290 196 268 S222 240 236 252 S270 276 296 268';
const ARBOLES = [[176, 110, 1], [196, 124, 0.8], [300, 108, 1.1], [86, 200, 0.9], [100, 214, 0.75], [276, 296, 0.9], [176, 214, 0.8], [318, 160, 0.85]];
// ────────────────────────────────────────────────────────────────────────────

/** Curva suave que pasa por todos los puntos (cerrada). */
function curvaCerrada(p) {
  const n = p.length;
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return `${d}Z`;
}
const FORMA = curvaCerrada(PROVINCIA);

const arbol = ([x, y, k], i) => `
  <g transform="translate(${x} ${y}) scale(${k})"><g class="mp-arbol" style="--i:${i}">
    <rect x="-2.5" y="-2" width="5" height="12" rx="2" fill="#9A6B45"/>
    <circle cy="-10" r="11" fill="#7FB04A"/><circle cx="-6" cy="-6" r="7" fill="#8FC157"/><circle cx="5" cy="-14" r="5" fill="#A6D06D"/>
  </g></g>`;

const volcan = (x, y, k, nombre) => `
  <g transform="translate(${x} ${y}) scale(${k})" class="mp-volcan">
    <path d="M-34 14 L-8 -24 Q0 -30 8 -24 L34 14 Z" fill="#B8957A" stroke="#5E4636" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-10 -21 Q0 -27 10 -21 L6 -12 Q0 -8 -6 -12 Z" fill="#F2EADF"/>
    <g class="mp-humo"><circle cx="0" cy="-34" r="6"/><circle cx="6" cy="-44" r="7"/><circle cx="-2" cy="-56" r="8"/></g>
    <text y="30" class="mp-nombre-chico">${nombre}</text>
  </g>`;

const nube = (x, y, k, i) => `
  <g transform="translate(${x} ${y}) scale(${k})"><g class="mp-nube" style="--i:${i}">
    <path d="M-26 8 Q-30 -4 -18 -6 Q-14 -18 0 -14 Q10 -22 20 -10 Q32 -10 30 4 Q30 10 22 10 L-20 10 Q-26 10 -26 8Z" fill="#fff" stroke="#CFC8D6" stroke-width="2"/>
  </g></g>`;

/** El blip de una sede: burbuja de su color con el aparato adentro, su colita, el nombre y la onda en el piso. */
function blip(s, i, href) {
  const [x, y] = LUGAR[s.id];
  const [c, oscuro] = COLOR[s.color] ?? COLOR.morado;
  const ancho = Math.round(s.nombre.length * 9 + 26); // el letrerito, a la medida del nombre
  return `
  <a class="mp-sede" href="${href}" style="--i:${i}; --c:${c}" aria-label="Sede ${esc(s.nombre)}">
    <g transform="translate(${x} ${y})">
      <ellipse class="mp-onda" rx="22" ry="7" fill="none" stroke="${c}" stroke-width="3"/>
      <ellipse class="mp-sombra" rx="13" ry="4.5" fill="rgba(42,38,39,.22)"/>
      <g class="mp-blip">
        <g class="mp-blip-in">
          <path d="M-10 -14 L0 0 L10 -14 Z" fill="${oscuro}"/>
          <circle cy="-40" r="27" fill="${c}" stroke="${oscuro}" stroke-width="3.5"/>
          <circle cy="-40" r="20" fill="#fff"/>
          <image href="${img(s.aparato)}" x="-17" y="-57" width="34" height="34"/>
          <ellipse cx="-10" cy="-56" rx="8" ry="4.5" fill="#fff" opacity=".55" transform="rotate(-30 -10 -56)"/>
        </g>
      </g>
      <g class="mp-letrero">
        <rect x="${-ancho / 2}" y="10" width="${ancho}" height="22" rx="11" fill="#fff" stroke="${oscuro}" stroke-width="2.5"/>
        <text y="26" fill="${oscuro}">${esc(s.nombre)}</text>
      </g>
    </g>
  </a>`;
}

/** HTML del mapa. destino(s): a dónde lleva cada sede. */
export function mapaHTML(sedes, destino) {
  return `
  <figure class="mapa-sedes" data-mapa>
    <svg class="mp" viewBox="0 0 400 370" role="group" aria-label="Mapa de Alajuela con las sedes de Meraki">
      <defs>
        <clipPath id="mpProvincia"><path d="${FORMA}"/></clipPath>
        <pattern id="mpPuntos" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#C9E0A0"/></pattern>
      </defs>
      <!-- el agua alrededor, con olitas -->
      <rect class="mp-agua" x="2" y="2" width="396" height="366" rx="28"/>
      <g class="mp-olas">
        <path d="M18 40 q6 -5 12 0 t12 0"/><path d="M350 300 q6 -5 12 0 t12 0"/><path d="M30 336 q6 -5 12 0 t12 0"/><path d="M370 20 q6 -5 12 0 t12 0"/>
      </g>
      ${nube(70, 26, 0.9, 0)}${nube(300, 22, 0.7, 1)}

      <!-- la provincia: sombra de sticker, relleno y borde punteado por dentro -->
      <path d="${FORMA}" transform="translate(5 7)" fill="rgba(94,52,139,.18)"/>
      <path class="mp-tierra" d="${FORMA}"/>
      <g clip-path="url(#mpProvincia)">
        <path d="${FORMA}" fill="url(#mpPuntos)"/>
        <!-- el río (corre hacia el norte) -->
        <path class="mp-rio" d="M226 200 C214 170 244 150 232 120 S250 80 240 30"/>
        <path class="mp-rio-luz" d="M226 200 C214 170 244 150 232 120 S250 80 240 30"/>
      </g>
      <path class="mp-borde" d="${FORMA}"/>

      ${volcan(118, 142, 1, 'Arenal')}
      ${volcan(286, 206, 0.72, 'Poás')}
      ${ARBOLES.map(arbol).join('')}

      <!-- la carretera y el carrito -->
      <path class="mp-calle" d="${CARRETERA}"/>
      <path class="mp-calle-rayas" id="mpCarretera" d="${CARRETERA}"/>
      <g class="mp-carro">
        <g transform="translate(0 -6)">
          <rect x="-11" y="-6" width="22" height="10" rx="4" fill="#F2B544" stroke="#8A5A10" stroke-width="1.8"/>
          <path d="M-6 -6 L-3 -12 H5 L8 -6Z" fill="#BFE6F2" stroke="#8A5A10" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="-6" cy="4" r="3.2" fill="#2A2627"/><circle cx="6" cy="4" r="3.2" fill="#2A2627"/>
        </g>
        <animateMotion dur="9s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1">
          <mpath href="#mpCarretera"/>
        </animateMotion>
      </g>

      <!-- el nombre de la provincia, en su cinta -->
      <g class="mp-titulo" transform="translate(200 352)">
        <path d="M-74 -16 H74 L64 -2 L74 12 H-74 L-64 -2 Z" fill="#5E348B"/>
        <text y="5">Alajuela</text>
      </g>
      <!-- la rosa de los vientos -->
      <g class="mp-norte" transform="translate(360 330)">
        <g class="mp-norte-in">
          <circle r="16" fill="#fff" stroke="#5E348B" stroke-width="2.5"/>
          <path d="M0 -12 L5 0 L0 12 L-5 0Z" fill="#E7DDF0"/><path d="M0 -12 L5 0 H-5Z" fill="#5E348B"/>
        </g>
        <text y="-21">N</text>
      </g>

      ${sedes.map((s, i) => blip(s, i, destino(s))).join('')}
    </svg>
    <figcaption class="mp-pista">Toque la sede que le quede mejor</figcaption>
  </figure>`;
}

/** Con movimiento reducido el carrito se queda quieto (la animación SMIL no obedece al CSS). */
export function montarMapa(root) {
  const svg = root.querySelector('[data-mapa] svg');
  if (svg && reducirMovimiento()) svg.pauseAnimations();
}
