/* Los cajones del menú de la sede (madera pintada de celeste): el fondo en 3D de cada cajón y lo que
   hay adentro: el folleto-mapa tríptico (Ubicación), la medalla y la cinta (Modalidades), el reloj
   deportivo con la hora de verdad y su mecate (Horarios) y las cosas de las niñas en clase. */
import { CONTORNO, LIMITES } from '../data/mapa-bordes.js';
import { LUGARES, PROVINCIAS } from '../data/mapa-cr.js';

const T = '#2A2627'; // la tinta
const tr = (w = 2) => `stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const linea = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const BRILLO = 'fill="#FFFFFF" opacity=".45"';

/*
 * El color de las cosas según el mueble: en el verde (San Ramón) van moradas, que resaltan; en el
 * morado (Naranjo) van verdes, para que no se pierdan en la madera. tonoDelMueble() se llama antes de dibujar.
 */
const ACENTOS = {
  verde: { p: '#5E348B', anillo: '#7B4FB0', d: '#C3D86F', botella: ['#8E6BB0', '#DCC8E8', '#BC9BC7', '#7E5AA3'] },
  morado: { p: '#7FA81C', anillo: '#9DC73C', d: '#FFFFFF', botella: ['#6F9A1E', '#E6F3BC', '#B8D46A', '#628A18'] },
};
let A = ACENTOS.verde;
export function tonoDelMueble(mueble) { A = ACENTOS[mueble] ?? ACENTOS.verde; }

const C = {
  turquesa: '#50BBB8',
  menta: '#9BD1C8',
  morado: '#5E348B',
  lila: '#BC9BC7',
  lima: '#A2B81B',
  limaClaro: '#C3D86F',
  rosa: '#F2A7C3',
  oro: '#F7C548',
};

/** Los tres colores de la academia difuminados (como la cuerda de modalidades). */
const degradado = (id, x1, y1, x2, y2) => `
  <linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
    <stop offset="0" stop-color="#C3D86F"/><stop offset=".22" stop-color="#A9CC7E"/><stop offset=".45" stop-color="#50BBB8"/>
    <stop offset=".68" stop-color="#7E62A8"/><stop offset="1" stop-color="#5E348B"/>
  </linearGradient>`;

/** Un trazo de cuerda o de cinta con volumen: la base con los colores, las hebras torcidas y la luz. */
const cuerda = (d, grad, grosor, clase = '') => `
  <g class="${clase}">
    <path class="cj-trazo" d="${d}" pathLength="1" ${linea(T, grosor + 1.8)} opacity=".55"/>
    <path class="cj-trazo" d="${d}" pathLength="1" ${linea(`url(#${grad})`, grosor)}/>
    <path class="cj-hebra" d="${d}" pathLength="1" fill="none" stroke="#FFFFFF" stroke-width="${grosor}" stroke-dasharray=".012 .03" opacity=".2"/>
    <path class="cj-trazo" d="${d}" pathLength="1" ${linea('#FFFFFF', grosor * 0.28)} opacity=".45" transform="translate(-.5 -.6)"/>
  </g>`;

/** El cajón por dentro, en perspectiva y de madera pintada: techo, paredes, fondo y piso con sus vetas. */
export const fondoCajon = () => `
  <svg class="cj-fondo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect width="100" height="100" fill="var(--cj-fondo)"/>
    <path d="M18 14 Q20 40 17 60 T19 84 M34 12 Q31 36 34 58 T32 86 M52 12 Q55 30 52 52 T54 86 M70 12 Q67 38 70 62 T68 86" ${linea('#FFFFFF', 0.8)} opacity=".35" vector-effect="non-scaling-stroke"/>
    <path d="M26 12 Q28 46 25 86 M61 12 Q58 50 62 86 M80 12 Q82 44 79 86" ${linea('#2E6F8C', 0.7)} opacity=".12" vector-effect="non-scaling-stroke"/>
    <path d="M0 0 H100 L86 11 H14Z" fill="var(--cj-techo)"/>
    <path d="M0 0 L14 11 V86 L0 100Z" fill="var(--cj-lado)"/>
    <path d="M100 0 L86 11 V86 L100 100Z" fill="var(--cj-lado)" opacity=".85"/>
    <path d="M0 100 L14 86 H86 L100 100Z" fill="var(--cj-piso)"/>
    <path d="M10 95 H90 M5 98.5 H95 M16 90.5 Q50 89 84 90.5" ${linea('#2E6F8C', 0.6)} opacity=".18" vector-effect="non-scaling-stroke"/>
    <path d="M4 20 Q7 50 5 80 M96 22 Q93 50 95 78" ${linea('#2E6F8C', 0.6)} opacity=".14" vector-effect="non-scaling-stroke"/>
    <path d="M14 11 H86 V32 H14Z" fill="#0B3550" opacity=".12"/><path d="M14 11 H86 V19 H14Z" fill="#0B3550" opacity=".14"/>
    <path d="M0 0 L14 11 V86 L0 100Z M100 0 L86 11 V86 L100 100Z" fill="#0B3550" opacity=".06"/>
    <path d="M7 5.5 L14 11 V86 L7 93Z M93 5.5 L86 11 V86 L93 93Z" fill="#0B3550" opacity=".14"/>
    <path d="M14 86 H86 L91 90 H9Z" fill="#0B3550" opacity=".16"/>
    <path d="M14 11 V86 M86 11 V86 M14 86 H86" ${linea('#0B3550', 0.6)} opacity=".16" vector-effect="non-scaling-stroke"/>
  </svg>`;

// ── Ubicación: un folleto tríptico (una hoja horizontal doblada en tres) con el mapa ──
const tierra = Object.values(PROVINCIAS).join('');
const pin = (x, y, color, k = 1) => `<g transform="translate(${x} ${(95 - 95 * k + y).toFixed(2)}) scale(${k})"><path d="M0 0 C-5 -7 -7 -10 -7 -13.5 A7 7 0 0 1 7 -13.5 C7 -10 5 -7 0 0Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.8"/><circle cy="-13.5" r="2.8" fill="#FFFFFF"/></g>`;
const corazon = (x, y, k, c = '#F28DB2') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 4 C-5 0 -6 -3 -4 -5 C-2.4 -6.4 -.6 -5.6 0 -4 C.6 -5.6 2.4 -6.4 4 -5 C6 -3 5 0 0 4Z" fill="${c}"/>`;
const estrellita = (x, y, k, c = C.oro) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z" fill="${c}"/>`;

/** La portada (afuera del panel izquierdo, un tercio de la hoja): Costa Rica con su pin y un corazoncito. */
const portada = (sede) => `
  <svg viewBox="0 0 43 100" aria-hidden="true">
    <rect width="43" height="100" fill="#FFFBF2"/>
    <rect x="3" y="3" width="37" height="94" rx="4" fill="#D3E9EF"/>
    <path d="M3 74 Q12 69 21.5 74 T40 74 V93 A4 4 0 0 1 36 97 H7 A4 4 0 0 1 3 93Z" fill="#BFE0EA"/>
    <text x="21.5" y="17" text-anchor="middle" font-size="4.6" font-weight="800" fill="${A.p}" letter-spacing=".6">MERAKI</text>
    <g transform="translate(3.4 24) scale(.088)">
      <path d="${tierra}" fill="#F3E7C8"/>
      <path d="${PROVINCIAS.alajuela}" fill="#C4C47F"/>
      <path d="${LIMITES}" fill="none" stroke="#7A5636" stroke-width="4" stroke-dasharray="10 7" opacity=".7"/>
      <path d="${CONTORNO}" fill="none" stroke="#6B4A2E" stroke-width="7.5" stroke-linejoin="round"/>
      ${pin(LUGARES[sede][0], LUGARES[sede][1], C.morado, 4.4)}
    </g>
    ${estrellita(8, 11, 0.7)}${estrellita(35.5, 11, 0.55, '#F28DB2')}${corazon(34.5, 64, 0.9)}${estrellita(9, 66, 0.45, '#FFFFFF')}
    <rect x="6" y="76" width="31" height="16" rx="5" fill="${A.p}"/>
    <text x="21.5" y="83" text-anchor="middle" font-size="5" font-weight="800" fill="${C.limaClaro}">¿CÓMO</text>
    <text x="21.5" y="89.4" text-anchor="middle" font-size="5" font-weight="800" fill="${C.limaClaro}">LLEGAR?</text>
  </svg>`;

/** La contraportada (afuera del panel derecho): papelito con rayitas y la marca. */
const contraportada = () => `
  <svg viewBox="0 0 43 100" aria-hidden="true">
    <rect width="43" height="100" fill="#FCF6E8"/>
    <path d="M8 26 H35 M8 33 H31 M8 40 H34" ${linea('#E0D2B4', 2.2)}/>
    <circle cx="21.5" cy="66" r="9" fill="${C.menta}"/>${corazon(21.5, 67, 1.2, '#FFFFFF')}
    <text x="21.5" y="88" text-anchor="middle" font-size="5" font-weight="800" fill="${A.p}" letter-spacing=".6">MERAKI</text>
  </svg>`;

/** Adentro, abierto del todo: un mapita tierno de donde están las sedes, repartido en los tres paneles. */
const VENTANA = [136, 110, 75, 58.14]; // en unidades del mapa: x, y, ancho, alto (3 paneles de 43 × 100)
const mapaAdentro = (sede, k) => {
  const [x, y, w, h] = VENTANA;
  const [sr, na] = [LUGARES['san-ramon'], LUGARES.naranjo];
  const yo = sede === 'naranjo' ? na : sr;
  return `
  <svg viewBox="${(x + (w / 3) * k).toFixed(2)} ${y} ${(w / 3).toFixed(2)} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#D3E9EF"/>
    <path d="${tierra}" fill="#F3E7C8"/>
    <path d="${PROVINCIAS.alajuela}" fill="#CFD08E"/>
    <path d="${LIMITES}" fill="none" stroke="#7A5636" stroke-width=".55" stroke-dasharray="1.6 1.1" opacity=".7"/>
    <path d="${CONTORNO}" fill="none" stroke="#6B4A2E" stroke-width=".8"/>
    <g transform="translate(152 120)"><path d="M-5 3 L-1.4 -3 H1.4 L5 3Z" fill="#8C9496"/><path d="M-1.4 -3 Q0 -2 1.4 -3 L.6 -1 L-.6 -1Z" fill="#E8683A"/><circle cx="1.2" cy="-5" r="1.4" fill="#C9D2D4"/><circle cx="2.6" cy="-6.8" r="1.1" fill="#C9D2D4"/></g>
    <g fill="#6E9A48"><circle cx="196" cy="118" r="2"/><circle cx="198.6" cy="119" r="1.6"/><circle cx="143" cy="130" r="1.8"/><circle cx="164" cy="124" r="1.6"/><circle cx="204" cy="131" r="1.8"/><circle cx="170" cy="160" r="1.8"/><circle cx="196" cy="158" r="1.6"/></g>
    <path d="M${sr[0]} ${sr[1]} Q${sr[0] + 2} ${sr[1] + 7} ${(sr[0] + na[0]) / 2} ${sr[1] + 7.5} Q${na[0] - 1} ${na[1] + 7} ${na[0]} ${na[1]}" fill="none" stroke="${C.morado}" stroke-width=".55" stroke-dasharray="1.3 1"/>
    ${pin(sr[0], sr[1], C.lima, 0.32)}${pin(na[0], na[1], C.morado, 0.32)}
    <circle cx="${yo[0]}" cy="${yo[1] - 4.3}" r="3.6" fill="none" stroke="${C.oro}" stroke-width=".6"/>
    ${corazon(181.4, 147.4, 0.32)}${estrellita(140, 115, 0.36)}${estrellita(205, 116, 0.3, '#FFFFFF')}
    <g transform="translate(204 160)"><circle r="3" fill="#FFFBF2" stroke="#6B4A2E" stroke-width=".3"/><path d="M0 -2.4 L.7 0 H-.7Z" fill="#E8683A"/><path d="M0 2.4 L.7 0 H-.7Z" fill="#6B4A2E"/></g>
  </svg>`;
};

/** El folleto: el panel del centro fijo, el derecho doblado debajo y el izquierdo (la portada) encima. */
export const folleto = (sede) => `
  <span class="mf-escena" data-tiro="1" aria-hidden="true">
    <span class="mf">
      <span class="mf-panel mf-centro"><span class="mf-cara">${mapaAdentro(sede, 1)}</span></span>
      <span class="mf-panel mf-der">
        <span class="mf-cara mf-adentro">${mapaAdentro(sede, 2)}</span>
        <span class="mf-cara mf-afuera">${contraportada()}</span>
      </span>
      <span class="mf-panel mf-izq">
        <span class="mf-cara mf-adentro">${mapaAdentro(sede, 0)}</span>
        <span class="mf-cara mf-afuera">${portada(sede)}</span>
      </span>
      <span class="mf-brillos">${'<i></i>'.repeat(4)}</span>
    </span>
  </span>`;

// ── Modalidades: la medalla colgada de su cinta (lo competitivo) y un trofeo ──
const ORO = (id) => `
  <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#D99A14"/><stop offset=".32" stop-color="#FFE38F"/><stop offset=".6" stop-color="#F5C443"/><stop offset="1" stop-color="#C98410"/>
  </linearGradient>`;
const ESTRELLA = 'M0 -6.4 L1.9 -2.4 L6.2 -2 L2.9 .8 L3.9 5 L0 2.8 L-3.9 5 L-2.9 .8 L-6.2 -2 L-1.9 -2.4Z';
/** Una tira de la cinta de la medalla: flaquita, morada con su rayita lima en el centro. */
const tira = (d) => `<path d="${d}" ${linea(T, 4.4)}/><path d="${d}" ${linea(A.p, 3)}/><path d="${d}" ${linea(A.d, 0.9)}/>`;
export const medallaYTrofeo = () => `
  <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
    <defs>${ORO('cjOro')}${ORO('cjOroM')}</defs>
    <circle cx="30" cy="14" r="2.4" fill="#9A8F86" ${tr(1)}/>
    <g class="cj-cae" style="--d:0" data-tiro="1"><g class="cj-medalla">
      ${tira('M29 14.5 Q22.5 30 28.8 45')}${tira('M31 14.5 Q37.5 30 31.2 45')}
      <circle cx="30" cy="46.6" r="2.1" fill="none" stroke="${T}" stroke-width="2.4"/>
      <circle cx="30" cy="46.6" r="2.1" fill="none" stroke="#E9B530" stroke-width="1.1"/>
      <circle cx="30" cy="58.6" r="10.2" fill="url(#cjOroM)" ${tr(1.7)}/>
      <circle cx="30" cy="58.6" r="7.2" fill="none" stroke="#C98410" stroke-width=".9"/>
      <path transform="translate(30 59) scale(.8)" d="${ESTRELLA}" fill="#E3A21F"/>
      <path d="M23.2 54 A7.6 7.6 0 0 1 27.4 51.4" ${linea('#FFFFFF', 1.5)} opacity=".75"/>
    </g></g>
    <g class="cj-cae" style="--d:1">
      <rect x="56" y="86" width="28" height="9" rx="2" fill="${A.p}" ${tr(1.6)}/>
      <rect x="63" y="88.6" width="14" height="3.8" rx="1" fill="${C.oro}"/>
      <rect x="60" y="81" width="20" height="6" rx="1.6" fill="url(#cjOro)" ${tr(1.4)}/>
      <path d="M66.4 81.4 L68 70.6 H72 L73.6 81.4Z" fill="url(#cjOro)" ${tr(1.4)}/>
      <path d="M54.5 46 Q44 46.5 46 56 Q48 63 57.5 63 M85.5 46 Q96 46.5 94 56 Q92 63 82.5 63" ${linea(T, 4.6)}/>
      <path d="M54.5 46 Q44 46.5 46 56 Q48 63 57.5 63 M85.5 46 Q96 46.5 94 56 Q92 63 82.5 63" ${linea('#F0BB3A', 2.4)}/>
      <path d="M53 42 H87 Q87 60 76 68 Q73 71 70 71 Q67 71 64 68 Q53 60 53 42Z" fill="url(#cjOro)" ${tr(1.8)}/>
      <ellipse cx="70" cy="42" rx="17" ry="2.6" fill="#FFE38F" ${tr(1.4)}/>
      <path transform="translate(70 54) scale(.95)" d="${ESTRELLA}" fill="#E3A21F"/>
      <path d="M58 47 Q58.5 57 64.5 64" ${linea('#FFFFFF', 1.8)} opacity=".7"/>
    </g>
    <g data-tiro="3">${[[86, 36, 1, '#FFE38F', 0], [55, 52, .7, '#FFFFFF', 1], [90, 66, .8, '#F7C548', 2], [62, 34, .6, '#FFD54A', 3], [79, 78, .55, '#FFFFFF', 4]].map(([x, y, k, c, n]) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="cj-destello" style="--n:${n}" d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2Z" fill="${c}"/></g>`).join('')}</g>
  </svg>`;

// ── Horarios: el reloj deportivo (con la hora de verdad) colgado de un clavito, y su mecate ──
export const relojYMecate = () => `
  <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
    <defs>${degradado('cjMecate', 30, 90, 72, 112)}</defs>
    <g data-tiro="3">${cuerda('M62 96 C70 96 72 92.6 62 91.6 C50 90.6 32 91.4 31 94.6 C30 98 44 99.6 56 99.4 C68 99.2 74 96.4 70 94 C66 91.8 46 92 38 93.6 C30 95.4 34 100.6 50 101.6 C60 102.2 66 102.6 68 104.6 C69.6 106.8 68 109.4 69 112.4', 'cjMecate', 4, 'cj-mecate')}
    <circle class="cj-mecate-punta" cx="69" cy="113.2" r="3.2" fill="${A.p}" ${tr(1.2)}/></g>
    <circle cx="50" cy="13" r="2.6" fill="#9A8F86" ${tr(1)}/>
    <g class="cj-cae" style="--d:0" data-tiro="2"><g class="rj-cuelga">
      <path d="M50 13 L46.6 41.6 M50 13 L53.4 41.6" ${linea(T, 3.4)}/>
      <path d="M50 13 L46.6 41.6 M50 13 L53.4 41.6" ${linea(A.p, 2)}/>
      <path d="M50 13 L46.6 41.6 M50 13 L53.4 41.6" fill="none" stroke="${C.limaClaro}" stroke-width="1.2" stroke-dasharray="1.4 1.8"/>
      <g class="rj-cuerpo" transform="translate(50 64) scale(.62)">
        <rect x="-6" y="-37" width="12" height="8" rx="2" fill="${C.limaClaro}" ${tr(1.6)}/>
        <rect x="-3" y="-41" width="6" height="5" rx="1.5" fill="#E6E0D6" ${tr(1.4)}/>
        <path d="M-19.4 -21 L-25.4 -27 M19.4 -21 L25.4 -27" ${linea(T, 6.4)}/><path d="M-19.4 -21 L-25.4 -27 M19.4 -21 L25.4 -27" ${linea(C.turquesa, 3.8)}/><path d="M-27.6 -29.2 L-23.2 -24.8 M27.6 -29.2 L23.2 -24.8" ${linea(T, 7.4)}/><path d="M-27.6 -29.2 L-23.2 -24.8 M27.6 -29.2 L23.2 -24.8" ${linea(C.lima, 5)}/>
        <path d="M-27 -9 L-34.5 -6 L-34.5 6 L-27 9 M27 -9 L34.5 -6 L34.5 6 L27 9" fill="${A.p}" ${tr(1.8)}/>
        <path d="${Array.from({ length: 32 }, (_, i) => { const a = (i * Math.PI) / 16; const r = i % 2 ? 26.8 : 29.6; return `${i ? 'L' : 'M'}${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`; }).join(' ')}Z" fill="${A.p}" ${tr(2)}/>
        <circle r="26" fill="none" stroke="${A.anillo}" stroke-width="1.4"/>
        <circle r="23.5" fill="${C.limaClaro}" ${tr(1.4)}/>
        ${Array.from({ length: 60 }, (_, i) => { const a = (i * Math.PI) / 30; const r1 = i % 5 ? 21.6 : 20.6; return `<path d="M${(Math.sin(a) * r1).toFixed(2)} ${(-Math.cos(a) * r1).toFixed(2)} L${(Math.sin(a) * 23).toFixed(2)} ${(-Math.cos(a) * 23).toFixed(2)}" stroke="${T}" stroke-width="${i % 5 ? .4 : .8}"/>`; }).join('')}
        <path d="M-11.5 -19.9 A23 23 0 0 1 11.5 -19.9" fill="none" stroke="#E2683A" stroke-width="1.4"/>
        <circle r="20" fill="#FFFFFF" ${tr(1.2)}/>
        ${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; const r1 = i % 3 ? 17.2 : 15.4; return `<path d="M${(Math.sin(a) * r1).toFixed(2)} ${(-Math.cos(a) * r1).toFixed(2)} L${(Math.sin(a) * 18.6).toFixed(2)} ${(-Math.cos(a) * 18.6).toFixed(2)}" ${linea(T, i % 3 ? 1 : 1.9)}/>`; }).join('')}
        <rect x="-14.6" y="-6.6" width="29.2" height="13.2" rx="2.8" fill="#2E2438" stroke="${C.lima}" stroke-width=".9"/>
        <text class="rj-digital" x="0" y="3.6" text-anchor="middle" font-size="10" font-weight="800" fill="${C.limaClaro}" letter-spacing=".2">--:--</text>
        <path class="rj-hora" d="M-2 1 L0 -11 L2 1Z" fill="${T}"/>
        <path class="rj-minuto" d="M-1.4 1 L0 -16.4 L1.4 1Z" fill="${T}"/>
        <path class="rj-segundo" d="M0 5 V-17.4 M-1.4 4.4 H1.4" ${linea('#E2683A', 0.9)}/>
        <circle r="2" fill="#E2683A" ${tr(0.8)}/>
        <path d="M-17 -12 A21 21 0 0 1 -6 -20.4" ${linea('#FFFFFF', 2.2)} opacity=".7"/>
      </g>
    </g></g>
  </svg>`;

/** Pone las manecillas y la pantallita en la hora de verdad. */
export function ponerHora(svg, ahora = new Date()) {
  const [h, m, s] = [ahora.getHours(), ahora.getMinutes(), ahora.getSeconds()];
  const gira = (sel, g) => svg.querySelector(sel)?.setAttribute('transform', `rotate(${g.toFixed(1)})`);
  gira('.rj-hora', (h % 12) * 30 + m * 0.5);
  gira('.rj-minuto', m * 6 + s * 0.1);
  gira('.rj-segundo', s * 6);
  const dig = svg.querySelector('.rj-digital');
  if (dig) dig.textContent = `${h % 12 || 12}:${String(m).padStart(2, '0')}`;
}

// ── Las niñas en clase: sus cosas (en cada cajón algo se mueve) ──
const COSAS_NINA = {
  // Sofi: su cinta (con la tela que se cae al piso), su botella y un pañito tirado sin cuidado
  ninaA: () => `
    <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
      <defs>${degradado('cjCinta', 0, 30, 0, 100)}
        <linearGradient id="cjPano" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD9E6"/><stop offset="1" stop-color="#F5ABC7"/></linearGradient>
        <linearGradient id="cjPanoCae" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E993B4"/><stop offset=".35" stop-color="#F4A6C4"/><stop offset="1" stop-color="#EE9CBC"/></linearGradient>
        <linearGradient id="cjPliegue" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9688E" stop-opacity="0"/><stop offset=".5" stop-color="#C9688E" stop-opacity=".45"/><stop offset="1" stop-color="#C9688E" stop-opacity="0"/></linearGradient>
        <pattern id="cjFelpa" width="2.2" height="2.2" patternUnits="userSpaceOnUse"><circle cx=".6" cy=".6" r=".42" fill="#FFFFFF" opacity=".4"/><circle cx="1.7" cy="1.7" r=".36" fill="#C96A90" opacity=".1"/></pattern>
        <linearGradient id="cjBotella" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${A.botella[0]}"/><stop offset=".3" stop-color="${A.botella[1]}"/><stop offset=".62" stop-color="${A.botella[2]}"/><stop offset="1" stop-color="${A.botella[3]}"/></linearGradient>
      </defs>
      <g transform="translate(100 0) scale(-1 1)" data-tiro="2"><g class="cj-cae" style="--d:2"><path d="M58 98 L79 27" ${linea(T, 4.6)}/><path d="M58 98 L79 27" ${linea('#FFFFFF', 2.8)}/>
      <path d="M58.6 96 L62.6 82" ${linea(T, 5.4)}/><path d="M58.6 96 L62.6 82" ${linea(A.p, 3.6)}/></g>
      ${cuerda('M79 27 C70 34 88 42 78 50 C68 58 86 64 76 72 C66 80 82 86 72 92 C62 98 50 92 56 88 C62 84 74 94 66 98 C58 102 44 99 48 95', 'cjCinta', 4.2, 'cj-tela')}</g>
      <g transform="translate(2 6)"><g class="cj-cae" style="--d:0" data-tiro="3"><g class="cj-tambalea"><g transform="translate(2 0)">
        <rect x="68.6" y="39.6" width="5" height="5" rx="1.5" fill="${C.limaClaro}" ${tr(1.2)}/>
        <rect x="65.6" y="43.6" width="11" height="8.4" rx="2" fill="${A.p}" ${tr(1.4)}/>
        <path d="M68 45 V50.6 M71.1 45 V50.6 M74.2 45 V50.6" stroke="#FFFFFF" stroke-width=".8" opacity=".35"/>
        <path d="M66 52 H76.2 Q80.4 54 80.4 59 V80 Q80.4 84 76.4 84 H65.8 Q61.8 84 61.8 80 V59 Q61.8 54 66 52Z" fill="url(#cjBotella)" ${tr(1.6)}/>
        <path d="M63.3 64 Q71 66.4 78.9 64 V80 Q78.9 82.6 76.2 82.6 H66 Q63.3 82.6 63.3 80Z" fill="#7FC8E4" opacity=".45"/>
        <rect x="62.6" y="68" width="17" height="8.4" fill="${C.menta}"/>
        ${corazon(71.1, 72.6, 0.65, '#FFFFFF')}
        <path d="M65 57 V80" ${linea('#FFFFFF', 1.7)} opacity=".65"/><path d="M77.6 59.6 V65.4" ${linea('#FFFFFF', 1)} opacity=".45"/>
      </g></g></g></g>
      <g transform="translate(6 0) translate(58 104) scale(.84) translate(-58 -104)"><g class="cj-cae" style="--d:1">
        <!-- el pañito: tirado en el piso del cajón, con la punta cayendo por la orilla -->
        <path d="M46 104.3 L76 104.1 Q78.2 109 77.2 115.2 Q74 113.6 71 116.2 Q67 114 63 116.6 Q59 114.4 55 116.4 Q51 114.2 48 115.6 Q46.2 110 46 104.3Z" fill="url(#cjPanoCae)"/>
        <path d="M46 104.3 L76 104.1 Q78.2 109 77.2 115.2 Q74 113.6 71 116.2 Q67 114 63 116.6 Q59 114.4 55 116.4 Q51 114.2 48 115.6 Q46.2 110 46 104.3Z" fill="url(#cjFelpa)"/>
        <path d="M51 104.3 Q53.4 110 51.6 115" stroke="url(#cjPliegue)" stroke-width="4" fill="none"/>
        <path d="M61.6 104.2 Q64 110.6 62.2 116" stroke="url(#cjPliegue)" stroke-width="4.6" fill="none"/>
        <path d="M71 104.1 Q73 109.4 71.6 115.4" stroke="url(#cjPliegue)" stroke-width="3.6" fill="none"/>
        <path d="M56.4 105 Q58 109.6 57 113.6 M67 105 Q68.4 109 67.4 113" ${linea('#FFFFFF', .9)} opacity=".45"/>
        <path d="M47.2 111.6 Q51 110.2 55 112 Q59 110 63 112.2 Q67 109.6 71 111.8 Q74 109.4 77.4 110.8" ${linea(C.lima, 1.4)}/>
        <path d="M47 113.4 Q51 112 55 113.8 Q59 111.8 63 114 Q67 111.4 71 113.6 Q74 111.2 77.4 112.6" ${linea(A.p, 1.3)}/>
        <path d="M46 104.3 L76 104.1 Q78.2 109 77.2 115.2 Q74 113.6 71 116.2 Q67 114 63 116.6 Q59 114.4 55 116.4 Q51 114.2 48 115.6 Q46.2 110 46 104.3Z" fill="none" ${tr(1.3)}/>
        <path d="M49 115.4 V117.4 M52.4 115.6 V117.8 M56 116.2 V118.4 M59.6 115.6 V117.6 M63 116.4 V118.6 M66.6 115.4 V117.4 M70 115.8 V118 M73.6 114.8 V116.8 M76.4 114.8 V116.6" ${linea('#E48AAD', .9)}/>
        <path d="M33 94.4 Q37.4 90.6 44.6 91.8 Q51.4 88.2 59.4 90.6 Q67.6 88.4 74.6 90.2 Q80.8 89.4 84 92.4 Q81.8 95.2 84.6 98.2 Q85.2 101.6 83.4 104 L37 104.4 Q34.8 101.2 36.4 98.8 Q32.4 97 33 94.4Z" fill="url(#cjPano)"/>
        <path d="M33 94.4 Q37.4 90.6 44.6 91.8 Q51.4 88.2 59.4 90.6 Q67.6 88.4 74.6 90.2 Q80.8 89.4 84 92.4 Q81.8 95.2 84.6 98.2 Q85.2 101.6 83.4 104 L37 104.4 Q34.8 101.2 36.4 98.8 Q32.4 97 33 94.4Z" fill="url(#cjFelpa)"/>
        <path d="M47 92.6 Q52 97.4 49 103.6 M62 91 Q66 96.6 61 103.8 M73.4 91 Q71.6 95.6 75.6 99.6" stroke="url(#cjPliegue)" stroke-width="3.4" fill="none"/>
        <path d="M44 96.6 Q52 99.4 58 97.6 Q65 95.8 72 98.8" ${linea('#E08AAB', 1)}/>
        <path d="M46 92.6 Q52 89.8 58 91.2 M63 90.4 Q70 89.4 77 90.8" ${linea('#FFFFFF', 1)} opacity=".75"/>
        <path d="M77.6 90.4 Q80.2 96.6 78.4 103.6 M80.6 90.8 Q83.2 96.8 81.4 103.4" ${linea(C.lila, 1.4)}/>
        <path d="M38 103.6 Q60 102.6 83.2 103.2" ${linea('#D57A9D', .8)} opacity=".7"/>
        <path d="M33 94.4 Q37.4 90.6 44.6 91.8 Q51.4 88.2 59.4 90.6 Q67.6 88.4 74.6 90.2 Q80.8 89.4 84 92.4 Q81.8 95.2 84.6 98.2 Q85.2 101.6 83.4 104 L37 104.4 Q34.8 101.2 36.4 98.8 Q32.4 97 33 94.4Z" fill="none" ${tr(1.3)}/>
        <path d="M33 94.4 Q37.4 90.6 44.6 91.8 Q41 94.6 42.4 98.4 Q37.6 97.4 33 94.4Z" fill="#FFE8F0" ${tr(1.1)}/>
        <path d="M36 94.4 Q39.4 95.6 41.4 97.2" ${linea('#F1B5CB', .8)}/>
        <path transform="translate(64.6 96.6) scale(.95)" d="M0 4 C-5 0 -6 -3 -4 -5 C-2.4 -6.4 -.6 -5.6 0 -4 C.6 -5.6 2.4 -6.4 4 -5 C6 -3 5 0 0 4Z" fill="#FF6FA5"/>
        <path transform="translate(64.6 96.6) scale(.95)" d="M0 2.6 C-3.6 0 -4.4 -2.4 -3 -3.8 C-1.8 -4.8 -.5 -4.2 0 -3 C.5 -4.2 1.8 -4.8 3 -3.8 C4.4 -2.4 3.6 0 0 2.6Z" fill="none" stroke="#FFFFFF" stroke-width=".45" stroke-dasharray=".7 .5"/>
        <path d="M46.8 104.2 L52.6 104.2 L52.2 109 L49.6 107.8 L47.2 109Z" fill="${C.lila}" ${tr(.8)}/>
        <path d="M68.6 92.6 L69.4 94.2 L71 95 L69.4 95.8 L68.6 97.4 L67.8 95.8 L66.2 95 L67.8 94.2Z" fill="#FFFFFF" opacity=".9"/>
      </g>
      </g>
    </svg>`,
  // Vale: sus zapatillas paradas contra el fondo y su pelota rosada, que rueda de un lado al otro sin parar
  ninaB: () => `
    <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
      <defs><radialGradient id="cjBola" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#FFE6F0"/><stop offset=".4" stop-color="#FF7EB0"/><stop offset="1" stop-color="#D62F74"/></radialGradient></defs>
      <ellipse cx="34" cy="90.6" rx="17" ry="1.8" fill="#0B3550" opacity=".25"/>
      <g class="cj-cae" style="--d:0" data-tiro="3"><g class="cj-brinco">
        <image href="assets/img/zapatilla-izq.webp" x="17" y="46.5" width="16.5" height="43.5" transform="rotate(-8 25 90)"/>
        <image href="assets/img/zapatilla-der.webp" x="33" y="47" width="18.1" height="43.5" transform="rotate(6 42 90)"/></g>
      </g>
      <g data-tiro="1"><ellipse class="cj-vaiven" cx="68" cy="97.6" rx="12" ry="2" fill="#0B3550" opacity=".25"/>
      <g class="cj-cae" style="--d:1"><g class="cj-vaiven">
        <circle cx="68" cy="82.4" r="15" fill="url(#cjBola)" ${tr(1.8)}/>
        <ellipse cx="63" cy="75.6" rx="3.6" ry="2.2" fill="#FFFFFF" opacity=".75" transform="rotate(-28 63 75.6)"/>
      </g></g></g>
    </svg>`,
};
export const cosasDeNina = (clave) => COSAS_NINA[clave]();
