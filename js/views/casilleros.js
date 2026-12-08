/* Los cajones del menú de la sede (madera pintada de celeste): el fondo en 3D de cada cajón y lo que
   hay adentro: el folleto-mapa tríptico (Ubicación), la medalla y la cinta (Modalidades), el reloj
   deportivo con la hora de verdad y su mecate (Horarios) y las cosas de las niñas en clase. */
import { CONTORNO, LIMITES } from '../data/mapa-bordes.js';
import { LUGARES, PROVINCIAS } from '../data/mapa-cr.js';

const T = '#2A2627'; // la tinta
const tr = (w = 2) => `stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const linea = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const BRILLO = 'fill="#FFFFFF" opacity=".45"';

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
    <path d="M14 11 H86 V28 H14Z" fill="#0B3550" opacity=".08"/>
    <path d="M14 11 V86 M86 11 V86 M14 86 H86" ${linea('#0B3550', 0.6)} opacity=".16" vector-effect="non-scaling-stroke"/>
  </svg>`;

// ── Ubicación: un folleto tríptico (una hoja horizontal doblada en tres) con el mapa ──
const tierra = Object.values(PROVINCIAS).join('');
const pin = (x, y, color, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 C-5 -7 -7 -10 -7 -13.5 A7 7 0 0 1 7 -13.5 C7 -10 5 -7 0 0Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.8"/><circle cy="-13.5" r="2.8" fill="#FFFFFF"/></g>`;
const corazon = (x, y, k, c = '#F28DB2') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 4 C-5 0 -6 -3 -4 -5 C-2.4 -6.4 -.6 -5.6 0 -4 C.6 -5.6 2.4 -6.4 4 -5 C6 -3 5 0 0 4Z" fill="${c}"/>`;
const estrellita = (x, y, k, c = C.oro) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z" fill="${c}"/>`;

/** La portada (afuera del panel izquierdo): Costa Rica en papel viejo, con su pin y un corazoncito. */
const portada = (sede) => `
  <svg viewBox="0 0 72 100" aria-hidden="true">
    <rect width="72" height="100" fill="#FFFBF2"/>
    <rect x="4" y="4" width="64" height="92" rx="5" fill="#D3E9EF"/>
    <path d="M4 70 Q20 64 36 70 T68 70 V91 A5 5 0 0 1 63 96 H9 A5 5 0 0 1 4 91Z" fill="#BFE0EA"/>
    <g transform="translate(5 16) scale(.155)">
      <path d="${tierra}" fill="#F3E7C8"/>
      <path d="${PROVINCIAS.alajuela}" fill="#C4C47F"/>
      <path d="${LIMITES}" fill="none" stroke="#7A5636" stroke-width="2.4" stroke-dasharray="6 4" opacity=".7"/>
      <path d="${CONTORNO}" fill="none" stroke="#6B4A2E" stroke-width="4.6" stroke-linejoin="round"/>
      ${pin(LUGARES[sede][0], LUGARES[sede][1], C.morado, 2.6)}
    </g>
    ${corazon(58, 15, 1.3)}${estrellita(13, 13, 0.9)}${estrellita(60, 62, 0.6, '#FFFFFF')}
    <rect x="13" y="80" width="46" height="11" rx="5.5" fill="${C.morado}"/>
    <text x="36" y="87.8" text-anchor="middle" font-size="5.2" font-weight="800" fill="${C.limaClaro}" letter-spacing=".2">¿CÓMO LLEGAR?</text>
  </svg>`;

/** La contraportada (afuera del panel derecho): papelito con rayitas y la marca. */
const contraportada = () => `
  <svg viewBox="0 0 72 100" aria-hidden="true">
    <rect width="72" height="100" fill="#FCF6E8"/>
    <path d="M14 26 H58 M14 34 H52 M14 42 H56" ${linea('#E0D2B4', 2.4)}/>
    <circle cx="36" cy="68" r="12" fill="${C.menta}"/>${corazon(36, 69, 1.6, '#FFFFFF')}
    <text x="36" y="91" text-anchor="middle" font-size="6" font-weight="800" fill="${C.morado}" letter-spacing="1">MERAKI</text>
  </svg>`;

/** Adentro, abierto del todo: un mapita tierno de donde están las sedes, repartido en los tres paneles. */
const VENTANA = [130, 104, 85, 39.35]; // en unidades del mapa: x, y, ancho, alto (3 paneles de 72 × 100)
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
    <g transform="translate(150 113)"><path d="M-5 3 L-1.4 -3 H1.4 L5 3Z" fill="#8C9496"/><path d="M-1.4 -3 Q0 -2 1.4 -3 L.6 -1 L-.6 -1Z" fill="#E8683A"/><circle cx="1.2" cy="-5" r="1.4" fill="#C9D2D4"/><circle cx="2.6" cy="-6.8" r="1.1" fill="#C9D2D4"/></g>
    <g fill="#6E9A48"><circle cx="196" cy="117" r="2"/><circle cx="198.6" cy="118" r="1.6"/><circle cx="141" cy="128" r="1.8"/><circle cx="164" cy="121" r="1.6"/><circle cx="208" cy="131" r="1.8"/></g>
    <path d="M${sr[0]} ${sr[1]} Q${sr[0] + 2} ${sr[1] + 7} ${(sr[0] + na[0]) / 2} ${sr[1] + 7.5} Q${na[0] - 1} ${na[1] + 7} ${na[0]} ${na[1]}" fill="none" stroke="${C.morado}" stroke-width=".55" stroke-dasharray="1.3 1"/>
    ${pin(sr[0], sr[1], C.lima, 0.32)}${pin(na[0], na[1], C.morado, 0.32)}
    <circle cx="${yo[0]}" cy="${yo[1] - 4.3}" r="3.6" fill="none" stroke="${C.oro}" stroke-width=".6"/>
    ${corazon(181.4, 147.4, 0.32)}${estrellita(137, 109, 0.36)}${estrellita(207, 110, 0.3, '#FFFFFF')}
    <g transform="translate(206 140)"><circle r="3" fill="#FFFBF2" stroke="#6B4A2E" stroke-width=".3"/><path d="M0 -2.4 L.7 0 H-.7Z" fill="#E8683A"/><path d="M0 2.4 L.7 0 H-.7Z" fill="#6B4A2E"/></g>
  </svg>`;
};

/** El folleto: el panel del centro fijo, el derecho doblado debajo y el izquierdo (la portada) encima. */
export const folleto = (sede) => `
  <span class="mf-escena" aria-hidden="true">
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

// ── Modalidades: la medalla (lo competitivo) colgada y la cinta, con la tela que se cae al piso ──
export const medallaYCinta = () => `
  <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
    <defs>${degradado('cjCinta', 0, 30, 0, 100)}</defs>
    <circle cx="33" cy="16" r="2.4" fill="#9A8F86" ${tr(1)}/>
    <g class="cj-cae" style="--d:0"><g class="cj-medalla">
      <path d="M33 16 L25 42 H31 L36 24Z" fill="${C.morado}" ${tr(1.4)}/>
      <path d="M33 16 L41 42 H35 L30 24Z" fill="${C.limaClaro}" ${tr(1.4)}/>
      <circle cx="33" cy="52" r="12" fill="${C.oro}" ${tr(1.8)}/>
      <circle cx="33" cy="52" r="8.6" fill="#FBD873" stroke="#D9A21F" stroke-width="1.2"/>
      <path d="M33 45.6 L34.9 49.6 L39.2 50 L35.9 52.8 L36.9 57 L33 54.8 L29.1 57 L30.1 52.8 L26.8 50 L31.1 49.6Z" fill="#E9AE22"/>
      <path d="M25.6 46 A9 9 0 0 1 31 42.4" ${linea('#FFFFFF', 1.6)} opacity=".7"/>
    </g></g>
    <g class="cj-cae" style="--d:1"><path d="M58 98 L79 27" ${linea(T, 4.6)}/><path d="M58 98 L79 27" ${linea('#FFFFFF', 2.8)}/>
    <path d="M58.6 96 L62.6 82" ${linea(T, 5.4)}/><path d="M58.6 96 L62.6 82" ${linea(C.morado, 3.6)}/></g>
    ${cuerda('M79 27 C70 34 88 42 78 50 C68 58 86 64 76 72 C66 80 82 86 72 92 C62 98 50 92 56 88 C62 84 74 94 66 98 C58 102 44 99 48 95', 'cjCinta', 4.2, 'cj-tela')}
  </svg>`;

// ── Horarios: el reloj deportivo (con la hora de verdad) colgado de un clavito, y su mecate ──
export const relojYMecate = () => `
  <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
    <defs>${degradado('cjMecate', 20, 50, 80, 100)}</defs>
    ${cuerda('M37 50 C30 60 27 70 28 80 C29 88 32 92 40 93 C52 95 70 96 74 93 C79 89 66 86 54 87 C42 88 40 92 50 95 C60 98 76 98 80 95 C84 92 76 89 70 90', 'cjMecate', 4, 'cj-mecate')}
    <circle class="cj-mecate-punta" cx="70" cy="90" r="3.6" fill="${C.morado}" ${tr(1.2)}/>
    <circle cx="50" cy="13" r="2.6" fill="#9A8F86" ${tr(1)}/>
    <g class="cj-cae" style="--d:0"><g class="rj-cuelga">
      <path d="M50 13 L38.6 36 M50 13 L61.4 36" ${linea('#3B3540', 1.4)}/>
      <g class="rj-cuerpo" transform="translate(50 52) scale(.78)">
        <rect x="-6" y="-37" width="12" height="8" rx="2" fill="${C.limaClaro}" ${tr(1.6)}/>
        <rect x="-3" y="-41" width="6" height="5" rx="1.5" fill="#E6E0D6" ${tr(1.4)}/>
        <path d="M-19.4 -20.2 L-23.8 -24.6 M19.4 -20.2 L23.8 -24.6" ${linea(T, 5)}/><path d="M-19.4 -20.2 L-23.8 -24.6 M19.4 -20.2 L23.8 -24.6" ${linea(C.turquesa, 2.6)}/>
        <circle r="28" fill="${C.morado}" ${tr(2)}/>
        <circle r="23.5" fill="${C.limaClaro}" ${tr(1.4)}/>
        <circle r="20" fill="#FFFFFF" ${tr(1.2)}/>
        ${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; const r1 = i % 3 ? 17.2 : 15.4; return `<path d="M${(Math.sin(a) * r1).toFixed(2)} ${(-Math.cos(a) * r1).toFixed(2)} L${(Math.sin(a) * 18.6).toFixed(2)} ${(-Math.cos(a) * 18.6).toFixed(2)}" ${linea(T, i % 3 ? 1 : 1.9)}/>`; }).join('')}
        <rect x="-8.6" y="5" width="17.2" height="6.6" rx="1.6" fill="#2E2438"/>
        <text class="rj-digital" x="0" y="10.2" text-anchor="middle" font-size="5" font-weight="800" fill="${C.limaClaro}" letter-spacing=".2">--:--</text>
        <path class="rj-hora" d="M0 0 V-10" ${linea(T, 2.6)}/>
        <path class="rj-minuto" d="M0 0 V-15.6" ${linea(T, 1.7)}/>
        <path class="rj-segundo" d="M0 3.4 V-17" ${linea('#E2683A', 0.9)}/>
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

// ── Las niñas en clase: sus cosas ──
const COSAS_NINA = {
  // Sofi: mochila, botellita y su moñito
  ninaA: `
    <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
      <g class="cj-cae" style="--d:0">
        <path d="M30 64 Q30 52 41 52 Q52 52 52 64" ${linea(T, 3.2)}/>
        <rect x="20" y="62" width="42" height="32" rx="11" fill="${C.turquesa}" ${tr(2)}/>
        <rect x="27" y="75" width="28" height="13" rx="5" fill="${C.menta}" ${tr(1.6)}/>
        <path d="M35 67 L37 70 L41 65" ${linea('#FFFFFF', 1.6)}/>
        <ellipse cx="29" cy="67" rx="4" ry="2.2" ${BRILLO}/>
      </g>
      <g class="cj-cae" style="--d:1">
        <rect x="66" y="62" width="14" height="32" rx="5" fill="${C.lila}" ${tr(1.8)}/>
        <rect x="68" y="56" width="10" height="7" rx="2" fill="${C.morado}" ${tr(1.6)}/>
        <rect x="68.5" y="68" width="4" height="16" rx="2" fill="#FFFFFF" opacity=".45"/>
      </g>
      <g class="cj-cae" style="--d:2">
        <path d="M38 50 Q30 44 34 38 Q40 36 46 46 Q52 36 58 38 Q62 44 54 50 Q46 54 38 50Z" fill="${C.rosa}" ${tr(1.6)}/>
        <circle cx="46" cy="47" r="3.2" fill="#F7C2D6" ${tr(1.4)}/>
      </g>
    </svg>`,
  // Vale: su aro y sus zapatillas
  ninaB: `
    <svg class="cj-dibujo" viewBox="0 0 100 105" aria-hidden="true">
      <g class="cj-cae" style="--d:0">
        <circle cx="58" cy="62" r="26" fill="none" stroke="${T}" stroke-width="7"/>
        <circle cx="58" cy="62" r="26" fill="none" stroke="${C.turquesa}" stroke-width="4.4"/>
        <circle cx="58" cy="62" r="26" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-dasharray="5 12" opacity=".75"/>
      </g>
      <g class="cj-cae" style="--d:1">
        <path d="M20 94 Q18 82 28 80 Q36 80 42 86 Q46 90 44 94Z" fill="${C.lila}" ${tr(1.8)}/>
        <path d="M38 94 Q36 84 45 82 Q52 82 57 87 Q60 91 59 94Z" fill="${C.lila}" ${tr(1.8)}/>
        <path d="M26 84 Q32 86 36 83" ${linea('#FFFFFF', 1.4)} opacity=".8"/>
      </g>
    </svg>`,
};
export const cosasDeNina = (clave) => COSAS_NINA[clave];
