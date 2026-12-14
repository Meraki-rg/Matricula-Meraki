import { CONTORNO, LIMITES } from '../data/mapa-bordes.js';
import { CAJA_ALAJUELA, CR, PROVINCIAS, proyectar } from '../data/mapa-cr.js';
import { SEDES } from '../data/sedes.js';
import { esc } from '../utils/format.js';
import { img } from '../views/components.js';
import { icono } from '../views/icons.js';
import { ADORNO, DIBUJO } from './mapa-dibujos.js';
import { reducirMovimiento } from './movimiento.js';

/*
 * El mapita de "Escoja su sede", como un mapa antiguo de cuento (tonos crema) e interactivo.
 *
 * Entrada: se dibuja Costa Rica, se marca Alajuela, se acerca y alrededor queda la tierra en café
 * (Alajuela resaltada en crema), caen las sedes: el logo de Meraki en 3D de su
 * color (San Ramón verde, Naranjo morado) con una flechita que señala el lugar.
 *
 * Por capas, según el zoom:
 * - Con el país entero (o casi): solo los límites de las provincias y los logos de las sedes.
 * - Al acercarse: los nombres de las sedes y, poco a poco, los dibujitos de cada provincia
 *   (cada uno se asoma desde su propio zoom; los lugares pequeños piden más zoom).
 * - Ya acercado, tocar una provincia la enfoca: el mapa se centra en ella, queda resaltada en crema
 *   con el resto en café, se ven todos sus dibujitos y la cinta de abajo dice su nombre.
 *
 * El carrito pasea: sale de otra ciudad (San José, Liberia, Puntarenas...), unas rayitas amarillas
 * sobre la calle gris le marcan el camino a una sede, lo recorre siempre derecho, se esfuma al llegar
 * y a los 2,5 s sale por otra calle.
 *
 * Interactivo, siempre con límites: la rueda del mouse solo acerca o aleja dentro del mapa (no mueve la
 * página); arrastrar mueve el mapa (con el dedo, solo fuera de la vista inicial); la brújula gira el
 * mapa (tocar O deja el oeste arriba, E el este, S el sur, N lo endereza); botones + / − / volver.
 * Arriba del mapa, las sedes también son botones, para quien prefiera no tocar el mapa.
 *
 * La forma de Costa Rica es real (ver data/mapa-cr.js). El lago y los dibujitos son aproximados; el carrito va de cada dibujito al encuentro de las sedes.
 */

// ── Ajustes fáciles (unidades del dibujo: 400 × 382) ────────────────────────
const ANCHO = CR.ancho;
const ALTO = CR.alto;
const CENTRO = [196, 190]; // dónde queda el centro de Alajuela ya de cerca
const MARGEN_ZOOM = 22; // aire alrededor de la provincia enfocada
const ZOOM_MAX = 3.2; // lo más que se puede acercar
const ZOOM_PAIS = 0.55; // por debajo de esto se ve el país entero: solo límites y logos
const ZOOM_FOCO_MIN = 0.56; // al enfocar una provincia grande (Puntarenas) no se aleja más que esto
const ZOOM_PUEBLOS = 1.35; // desde aquí se ven los nombres de los pueblos
const GIRO_PIN = 900; // ms de la vuelta del logo
const GIRO_FILTROS = 1800; // ms entre cada emoji que pasa por el carrusel chiquitito
const FIN_INTRO = 3300; // ms: ya terminó el acercamiento de la entrada
// el carrito: pausa entre viajes (ms), primera salida tras la entrada (ms), velocidad (unidades por segundo)
const PASEO = { espera: 2500, primera: 1500, velocidad: 42 };
// dónde va el nombre suavecito de cada provincia al enfocarla
const NOMBRE_EN = { guanacaste: [-85.42, 10.48], alajuela: [-84.42, 10.6], heredia: [-84.06, 10.38], sanjose: [-83.9, 9.55], cartago: [-83.72, 9.74], limon: [-83.42, 10.12], puntarenas: [-83.3, 8.86] };
const NOMBRE = { sanjose: 'San José', alajuela: 'Alajuela', cartago: 'Cartago', heredia: 'Heredia', guanacaste: 'Guanacaste', puntarenas: 'Puntarenas', limon: 'Limón' };
// cada sede (en este orden van los botones): dónde está [longitud, latitud], cuánto se corre su logo, su logo y colores
const SEDE = {
  'san-ramon': { en: [-84.470, 10.087], corre: [-40, -14], logo: 'logo-sede-verde', c: '#A2B81B', o: '#4F5C08' },
  naranjo: { en: [-84.378, 10.099], corre: [30, -20], logo: 'logo-sede-morado', c: '#7B4BB0', o: '#3B1D5A' },
};
// pueblos de Alajuela [longitud, latitud, nombre] (se ven bien de cerca)
const PUEBLOS = [
  [-84.429, 10.323, 'Ciudad Quesada'], [-84.643, 10.468, 'La Fortuna'], [-84.714, 11.033, 'Los Chiles'],
  [-85.017, 10.898, 'Upala'], [-84.312, 10.073, 'Grecia'], [-84.214, 10.016, 'Alajuela'],
  [-84.392, 10.186, 'Zarcero'], [-84.52, 9.91, 'Orotina'], [-84.38, 9.978, 'Atenas'],
];
// el punto de encuentro: ahí se unen los caminitos de las dos sedes y ahí llega el carrito
const ENCUENTRO = [-84.418, 10.018];
// los dibujitos de cada provincia: dónde, cuál, de qué provincia(s), su nombre y lo que Kiki cuenta al tocarlo.
// Solo se ven los de la provincia enfocada.
const COSAS = [
  { en: [-85.479, 10.62], d: 'guanacaste', tipo: 'simbolo', prov: ['guanacaste'], nombre: 'Árbol de Guanacaste', texto: 'Es el árbol nacional y le da nombre a la provincia. Su copa enorme y aplanada regala sombrita en los días de calor.' },
  { en: [-85.6, 10.16], d: 'marimba', tipo: 'simbolo', prov: ['guanacaste'], nombre: 'Marimba', texto: 'Es el instrumento nacional. Sus teclas de madera ponen a bailar las fiestas y los bailes típicos guanacastecos.' },
  { en: [-84.62, 10.64], d: 'carreta', tipo: 'simbolo', prov: ['alajuela'], nombre: 'Carreta típica', texto: 'Es símbolo nacional del trabajo. Las de Sarchí se pintan a mano y la tradición del boyeo es Patrimonio de la Humanidad.' },
  { en: [-84.203, 9.735], d: 'teatro', tipo: 'lugar', prov: ['sanjose'], nombre: 'Teatro Nacional', texto: 'Se inauguró en 1897 y es la joya de San José: por dentro parece un palacio, lleno de pinturas, mármol y dorado.' },
  { en: [-83.628, 9.317], d: 'chirripo', tipo: 'lugar', prov: ['sanjose'], nombre: 'Crestones del Chirripó', texto: 'Son las rocas gigantes del Chirripó, el cerro más alto del país (3821 m). ¡En días despejados se ven los dos mares!' },
  { en: [-83.996, 10.461], d: 'mascarada', prov: ['heredia'], nombre: 'Mascaradas', texto: 'Son los gigantes cabezones que bailan en los turnos al son de la cimarrona. Barva de Heredia es famosa por hacerlas.' },
  { en: [-83.625, 9.784], d: 'guaria', tipo: 'simbolo', prov: ['cartago'], nombre: 'Guaria morada', texto: 'Es la flor nacional: una orquídea morada que llena de color los meses secos, entre febrero y marzo.' },
  { en: [-83.868, 9.761], d: 'antorcha', tipo: 'simbolo', prov: ['cartago'], nombre: 'Antorcha de la Libertad', texto: 'Cada septiembre recorre Centroamérica de mano en mano y llega a Cartago el 14 para celebrar la independencia.' },
  { en: [-83.009, 9.608], d: 'perezoso', tipo: 'simbolo', prov: ['limon'], nombre: 'Perezoso', texto: 'Es símbolo nacional desde 2021. Pasa casi todo el día colgado de los árboles y baja al suelo apenas una vez por semana.' },
  { en: [-83.22, 9.74], d: 'esferas', tipo: 'simbolo', prov: ['limon'], nombre: 'Esferas de piedra', texto: 'Las hicieron los pueblos indígenas del Diquís hace más de mil años. Son símbolo nacional y Patrimonio de la Humanidad.' },
  { en: [-83.355, 9.135], d: 'colibri', prov: ['puntarenas'], nombre: 'Colibrí', texto: 'En Costa Rica hay unas 50 especies. Aletean tan rápido que parecen flotar, como en los bosques del Pacífico Sur.' },
  { en: [-83.40, 8.79], d: 'morpho', prov: ['puntarenas'], nombre: 'Mariposa morpho', texto: 'Sus alas brillan azul metálico al volar y por debajo son cafés para esconderse. Abunda en el Pacífico Sur.' },
  { en: [-84.8, 10.078], d: 'tarcoles', tipo: 'lugar', prov: ['puntarenas'], nombre: 'Cocodrilos del Tárcoles', texto: 'Desde el puente sobre el río Tárcoles se ven cocodrilos enormes tomando el sol. ¡Parada obligada camino a la playa!' },
];
// agua que todo tico reconoce: el lago Arenal y los ríos Tárcoles y Tempisque
const LAGO_ARENAL = [[-84.99, 10.585], [-84.95, 10.625], [-84.9, 10.6], [-84.86, 10.555], [-84.8, 10.52], [-84.76, 10.475], [-84.79, 10.455], [-84.85, 10.49], [-84.91, 10.53], [-84.97, 10.55]];
const BARCO = [-85.05, 9.93]; // en el golfo de Nicoya
// decoraciones (no se tocan): una que otra palmerita y montañita en tierra, estrellitas y una concha en el mar
const ADORNOS_TIERRA = [
  { en: [-85.67, 10.38], d: 'palmas' }, { en: [-83.586, 10.365], d: 'palmas' }, { en: [-83.484, 8.939], d: 'palmas' },
  { en: [-85.25, 10.85], d: 'monte' }, { en: [-83.09, 9.36], d: 'monte' }, { en: [-84.261, 9.52], d: 'monte' },
  { en: [-84.904, 10.639], d: 'volcan' },
  { en: [-84.3, 10.65], d: 'bosque' }, { en: [-83.75, 10.2], d: 'pinos' }, { en: [-83.2, 8.9], d: 'arbol' },
  { en: [-85.35, 10.15], d: 'arbol' }, { en: [-83.978, 10.328], d: 'pinos' }, { en: [-83.315, 9.015], d: 'bosque' }, { en: [-83.0, 8.65], d: 'pinos' },
  { en: [-85.55, 10.0], d: 'zacate' }, { en: [-83.455, 9.759], d: 'zacate' }, { en: [-84.905, 10.859], d: 'zacate' }, { en: [-85.1, 10.35], d: 'zacate' },
];
const ADORNOS_MAR = [{ en: [-85.95, 9.75], d: 'estrella' }, { en: [-82.75, 10.2], d: 'estrella2' }, { en: [-84.3, 9.25], d: 'concha' },
  { en: [-84.0, 9.05], d: 'ballena' }, { en: [-83.25, 10.75], d: 'tortuga' }, { en: [-85.45, 9.55], d: 'gaviotas' }, { en: [-82.6, 9.95], d: 'peces' },
];
// ────────────────────────────────────────────────────────────────────────────

// el acercamiento a Alajuela: escala y corrimiento (de las unidades del país a las de la pantalla)
const [x0, y0, x1, y1] = CAJA_ALAJUELA;
const K = Math.min((ANCHO - 2 * MARGEN_ZOOM) / (x1 - x0), (ALTO - 2 * MARGEN_ZOOM) / (y1 - y0));
const TX = CENTRO[0] - ((x0 + x1) / 2) * K;
const TY = CENTRO[1] - ((y0 + y1) / 2) * K;
const ZOOM_MIN = 1 / K; // alejado del todo: se ve Costa Rica completa
// los dibujitos nunca crecen (contra el mapa) más que de lejos, que es donde se acomodaron para no tocar ningún borde
const CEL = matchMedia('(max-width: 600px)');
const topeDibujos = () => (1 / ZOOM_MIN) ** 0.75 * (CEL.matches ? 0.52 : 0.62);
const PAIS = [TX, TY, TX + ANCHO * K, TY + ALTO * K]; // todo el país, ya de cerca
/** Un lugar [longitud, latitud], ya en la pantalla de cerca. */
const aqui = (ll) => {
  const [x, y] = proyectar(ll);
  return [x * K + TX, y * K + TY];
};
const f = (n) => n.toFixed(1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const polar = (r, g) => [r * Math.sin((g * Math.PI) / 180), -r * Math.cos((g * Math.PI) / 180)];

/** ¿Está en tierra firme? (en las unidades del dibujo) Dentro de alguna provincia y fuera del lago Arenal. */
const POLIGONOS = Object.values(PROVINCIAS).map((d) => {
  const p = d.replace(/Z/g, '').split(/[ML]/).filter(Boolean).map((x) => x.trim().split(/\s+/).map(Number));
  const xs = p.map((v) => v[0]);
  const ys = p.map((v) => v[1]);
  return { p, caja: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
});
const LAGO = LAGO_ARENAL.map(proyectar);
function adentro([x, y], poli) {
  let si = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [poli[i], poli[j]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si;
  }
  return si;
}
const seco = (v) => POLIGONOS.some(({ p, caja: [a, b, c, d] }) => v[0] >= a && v[0] <= c && v[1] >= b && v[1] <= d && adentro(v, p)) && !adentro(v, LAGO);
const enTierra = (ll) => seco(proyectar(ll));

/** El viaje del carrito desde un dibujito hasta el encuentro: una curvita (prueba varias) que no se mete al mar ni al lago. */
function viajeDe(ll) {
  const [a, b] = [proyectar(ll), proyectar(ENCUENTRO)];
  const ctrl = (k) => [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) * k];
  const mojado = (c) => {
    let n = 0;
    for (let s = 1; s < 24; s++) {
      const [t, m] = [s / 24, 1 - s / 24];
      if (!seco([m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]])) n++;
    }
    return n;
  };
  const k = [0.14, -0.14, 0.07, -0.07, 0.22, -0.22, 0.32, -0.32, 0.45, -0.45].reduce((m, x) => (mojado(ctrl(x)) < mojado(ctrl(m)) ? x : m));
  const pantalla = ([x, y]) => [x * K + TX, y * K + TY];
  return { p: pantalla(a), c: pantalla(ctrl(k)), q: pantalla(b) };
}
// los viajes: solo desde los dibujitos en tierra firme (el lago, el manatí y la morpho se quedan sin carrito)
const VIAJES = COSAS.map((c) => (enTierra(c.en) ? viajeDe(c.en) : null));
/** El caminito de rayitas de una sede hasta el punto de encuentro. */
const union = (id) => {
  const [p, q] = [aqui(SEDE[id].en), aqui(ENCUENTRO)];
  const lado = p[0] < q[0] ? -1 : 1;
  return `M${f(p[0])} ${f(p[1])}Q${f((p[0] + q[0]) / 2 + lado * (q[1] - p[1]) * 0.3)} ${f((p[1] + q[1]) / 2 + lado * (p[0] - q[0]) * 0.3)} ${f(q[0])} ${f(q[1])}`;
};

function curva(p, cerrada = false) {
  const n = p.length;
  const at = (i) => (cerrada ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (cerrada ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return cerrada ? `${d}Z` : d;
}

/** Algo que se queda derechito aunque el mapa gire: va en su lugar y adentro un grupo que se contragira. */
const derecho = ([x, y], interior, clase = '', extra = '') => `<g transform="translate(${f(x)} ${f(y)})"><g class="mp-recto ${clase}" ${extra}>${interior}</g></g>`;

const cosa = (c, i) => derecho(aqui(c.en), `
  <g class="mp-cosa mp-${c.d}" style="--i:${i}" data-cosa="${i}" role="button" tabindex="-1" aria-label="${esc(c.nombre)}: toque para que Kiki le cuente">
    <g class="mp-dib" filter="url(#mpSticker)">${DIBUJO[c.d]}</g><text class="mp-rotulo" y="11">${esc(c.nombre)}</text>
  </g>`, 'mp-crece', `data-prov="${c.prov.join(' ')}"`);


/** Una decoración en su lugar (crece con el zoom como los dibujitos, pero no se toca). */
const adorno = (a, i) => derecho(aqui(a.en), `<g class="mp-adorno mp-ad-${a.d}" style="--i:${i}">${ADORNO[a.d]}</g>`, 'mp-crece');

const nube = (x, y, k) => `
  <g transform="translate(${x} ${y}) scale(${k})"><g class="mp-nube">
    <path d="M-26 8 Q-30 -4 -18 -6 Q-14 -18 0 -14 Q10 -22 20 -10 Q32 -10 30 4 Q30 10 22 10 L-20 10 Q-26 10 -26 8Z" fill="#FFFBF2" stroke="#D9CBB0" stroke-width="2"/>
  </g></g>`;

const barco = () => derecho(aqui(BARCO), `
  <g class="mp-barco">
    <path d="M-12 -2 H12 L8 5 H-8Z" fill="#B0805A" stroke="#6E5038" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M0 -2 V-24" stroke="#6E5038" stroke-width="1.3"/>
    <path d="M1 -23 Q11 -14 9 -4 H1Z" fill="#FFFBF2" stroke="#6E5038" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-1 -20 Q-8 -12 -7 -5 H-1Z" fill="#F1D9A4" stroke="#6E5038" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M0 -24 L5 -22.5 L0 -21" fill="#F26B4E"/>
  </g>
`, 'mp-crece');

/** El relieve 3D del logo: capas corridas en el color oscuro de la sede, orillita clara y sombra. */
const relieve = (id, oscuro) => `
  <filter id="mp3d-${id}" x="-30%" y="-20%" width="160%" height="150%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius=".7" result="borde"/>
    <feFlood flood-color="#FFFBF2"/><feComposite in2="borde" operator="in" result="orilla"/>
    <feFlood flood-color="${oscuro}"/><feComposite in2="borde" operator="in" result="o"/>
    <feOffset in="o" dx=".35" dy=".8" result="a"/><feOffset in="o" dx=".7" dy="1.6" result="b"/>
    <feOffset in="o" dx="1.05" dy="2.4" result="c"/><feOffset in="o" dx="1.4" dy="3.2" result="d"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.8"/><feOffset dx="2.4" dy="5" result="s0"/>
    <feComponentTransfer in="s0" result="s"><feFuncA type="linear" slope=".28"/></feComponentTransfer>
    <feMerge><feMergeNode in="s"/><feMergeNode in="d"/><feMergeNode in="c"/><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="orilla"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;

/** El logo de una sede (en 3D, con una flechita que señala el lugar), su nombre arriba y la colita al punto exacto. */
function pin(s, i, href) {
  const d = SEDE[s.id];
  const [ax, ay] = aqui(d.en);
  const [ox, oy] = d.corre;
  const ancho = Math.round(s.nombre.length * 9 + 26);
  return `
  <a class="mp-sede" href="${href}" data-sede="${s.id}" style="--i:${i}; --c:${d.c}; --o:${d.o}" aria-label="Sede ${esc(s.nombre)}">
    <g transform="translate(${f(ax)} ${f(ay)})"><g class="mp-escala">
      <ellipse class="mp-onda" rx="16" ry="6" fill="none" stroke="${d.c}" stroke-width="3"/>
      <path class="mp-colita" d="M0 0 Q${f(ox * 0.5)} ${f(oy * 0.2)} ${ox} ${oy}" fill="none" stroke="${d.o}" stroke-width="2.2" stroke-dasharray="3 4" stroke-linecap="round"/>
      <!-- zona de toque invisible y grande alrededor del puntito: no hay que atinarle exacto -->
      <circle class="mp-toque" r="20" fill="transparent"/>
      <circle class="mp-punto" r="4.5" fill="${d.c}" stroke="#FFFBF2" stroke-width="2"/>
      <g transform="translate(${ox} ${oy}) scale(.8)"><g class="mp-blip">
        <!-- y otra alrededor del logo y su nombre (más ancha que ellos) -->
        <rect class="mp-toque" x="${-Math.max(ancho, 34) / 2 - 16}" y="-114" width="${Math.max(ancho, 34) + 32}" height="130" rx="20" fill="transparent"/>
        <g class="mp-pin">
          <rect x="-17" y="-74" width="34" height="74" fill="transparent"/>
          <image href="${img(d.logo)}" x="-15.5" y="-72" width="31" height="55.5" filter="url(#mp3d-${s.id})"/>
          <path d="M-6.5 -12 Q0 -10.5 6.5 -12 L1.4 -1.6 Q0 .6 -1.4 -1.6Z" fill="${d.c}" stroke="${d.o}" stroke-width="1.3" stroke-linejoin="round"/>
        </g>
        <g class="mp-nombre">
          <rect x="${-ancho / 2}" y="-100" width="${ancho}" height="22" rx="11" stroke-width="2.4"/>
          <text y="-84">${esc(s.nombre)}</text>
        </g>
      </g></g>
    </g></g>
  </a>`;
}

/** La brújula: una estrella de cuatro puntas redondeadas, de trazos finitos. Gira con el mapa; cada letra es un botón. */
// los filtros del mapa (arriba a la izquierda): un carrusel que da vueltas sin fin
const FILTROS = [
  { id: 'sedes', nombre: 'Sedes', emoji: '🤸‍♀️' },
  { id: 'simbolos', nombre: 'Símbolos', emoji: '🌺' },
  { id: 'todo', nombre: 'Todo', emoji: '🗺️' },
  { id: 'lugares', nombre: 'Icónico', emoji: '📸' },
];
const filtros = () => `
  <div class="mp-filtros" role="group" aria-label="Filtrar lo que se ve en el mapa (tocar para abrir; flechas arriba y abajo para cambiar)">
    ${FILTROS.map((x) => `<button type="button" class="mp-f" data-filtro="${x.id}" aria-pressed="${x.id === 'todo'}"><span class="mp-f-emoji" aria-hidden="true">${x.emoji}</span><span class="mp-f-nombre">${x.nombre}</span></button>`).join('')}
  </div>`;

function brujula() {
  // una punta mirando hacia arriba: dos mitades (luz y sombra) y el contorno, de lados curvitos y gorditos
  const mitadL = 'M0 0 L-12 -9 Q-4.6 -34 0 -46 Z';
  const mitadR = 'M0 0 L12 -9 Q4.6 -34 0 -46 Z';
  const borde = 'M0 -1 L-12 -9 Q-4.6 -34 0 -46 Q4.6 -34 12 -9 Z';
  const punta = (g, clase, k = 1) => `<g class="${clase}" transform="rotate(${g}) scale(${k})"><path class="mp-b-luz" d="${mitadL}"/><path class="mp-b-sombra" d="${mitadR}"/><path class="mp-b-borde" d="${borde}"/></g>`;
  const puntitos = Array.from({ length: 12 }, (_, k) => {
    const [x, y] = polar(22, k * 30 + 15);
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${k % 3 ? 0.9 : 1.4}"/>`;
  }).join('');
  const letras = [['n', 'N', 0], ['e', 'E', 90], ['s', 'S', 180], ['o', 'O', 270]];
  return `
  <div class="mp-brujula" role="group" aria-label="Brújula: gire el mapa">
    <div class="mp-dial">
      <svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
        <g class="mp-b-rosa">
          <circle class="mp-b-fondo" r="25"/>
          <g class="mp-b-puntitos">${puntitos}</g>
          ${[45, 135, 225, 315].map((g) => punta(g, 'mp-b-chica', 0.58)).join('')}
          ${[90, 180, 270].map((g) => punta(g, 'mp-b-grande')).join('')}
          ${punta(0, 'mp-b-grande mp-b-norte')}
          ${letras.map(([id, l, g]) => {
            const [x, y] = polar(27, g);
            return `<text class="mp-b-letra mp-b-${id}" x="${f(x)}" y="${f(y)}">${l}</text>`;
          }).join('')}
          <path class="mp-b-brillo" d="M10 -40 q.6 2.4 3 3 q-2.4 .6 -3 3 q-.6 -2.4 -3 -3 q2.4 -.6 3 -3Z"/>
          <circle class="mp-b-centro" r="10.5"/>
          <g class="mp-b-aguja">
            <path d="M0 -8.6 L2.9 0 L-2.9 0Z" fill="#E8603A" stroke="#6E5038" stroke-width=".8" stroke-linejoin="round"/>
            <path d="M0 8.6 L2.9 0 L-2.9 0Z" fill="#FFFBF2" stroke="#6E5038" stroke-width=".8" stroke-linejoin="round"/>
            <circle r="2" fill="#F2C14E" stroke="#6E5038" stroke-width=".8"/>
          </g>
        </g>
      </svg>
      ${letras.map(([id, , g]) => `<button type="button" class="mp-b-btn" data-ir="${id}" style="--g:${g}deg" aria-label="Girar el mapa: ${{ n: 'norte', e: 'este', s: 'sur', o: 'oeste' }[id]} arriba"></button>`).join('')}
    </div>
  </div>`;
}

/** HTML del mapa (con los botones de las sedes arriba). destino(s): a dónde lleva cada sede. */
export function mapaHTML(sedes, destino) {
  const P = PROVINCIAS;
  const zoom = `--tx:${f(TX)}px; --ty:${f(TY)}px; --k:${K.toFixed(3)}`;
  const orden = Object.keys(SEDE);
  const enOrden = [...sedes].sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  return `
  <figure class="mapa-sedes" data-mapa data-foco="alajuela" data-filtro="todo">
    <nav class="mp-botones" aria-label="Sedes">
      ${enOrden.map((s, n) => {
        const d = SEDE[s.id];
        return `<a class="mp-boton" href="${destino(s)}" data-boton="${s.id}" style="--c:${d.c}; --o:${d.o}; --n:${n}">
          <img src="${img(d.logo)}" alt="" width="20" height="36"><span><small>Sede</small>${esc(s.nombre)}</span>${icono('derecha')}
        </a>`;
      }).join('')}
    </nav>
    <div class="mp-marco">
      <svg class="mp" viewBox="0 0 ${ANCHO} ${ALTO}" role="group" aria-label="Mapa de Costa Rica con las sedes de Meraki en Alajuela">
        <defs>
          <pattern id="mpPuntos" width="14" height="12" patternUnits="userSpaceOnUse"><g fill="#7E9A4A" opacity=".55">${[[3, 4], [10, 10]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.22)" d="M-11 0 Q-12 -4 -15 -6.4 Q-9 -6 -6 -1.6 Q-8 -8 -11.4 -13 Q-5 -10.4 -3.2 -3 Q-3.6 -12 -1.4 -18.4 Q1 -11 .4 -3 Q2.4 -11 6 -15.4 Q5.2 -8 3.6 -1.6 Q7.6 -8 12.4 -10 Q9 -5 8.4 -1 Q11.4 -4.4 15 -5 Q12.6 -2.4 11.4 0Z"/>`).join('')}</g></pattern>
          ${sedes.map((s) => relieve(s.id, SEDE[s.id].o)).join('')}
          <filter id="mpSticker" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.8" result="g"/><feFlood flood-color="#FFFFFF"/><feComposite in2="g" operator="in" result="b"/><feDropShadow in="b" dx="0" dy="1.6" stdDeviation="1.2" flood-color="#5A4030" flood-opacity=".32" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <rect class="mp-agua" x="-3000" y="-3000" width="6000" height="6000"/>
        <g class="mp-giro">
          <g class="mp-mar">${barco()}</g>
          <g class="mp-adornos mp-adornos-mar">${ADORNOS_MAR.map(adorno).join('')}</g>
          <!-- Costa Rica: se dibuja, se pinta, se marca Alajuela y se acerca; alrededor queda la tierra en café -->
          <g class="mp-zoom" style="${zoom}">
            <!-- el grosor de la tierra: el país se ve como una plaquita en 3D sobre el mar -->
            <g class="mp-grosor">${Object.values(P).map((d) => `<path class="mp-grosor-sombra" d="${d}"/><path class="mp-grosor-lado" d="${d}"/>`).join('')}</g>
            <g class="mp-trazo">${Object.values(P).map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</g>
            <g class="mp-relleno">${Object.entries(P).map(([k, d]) => `<path class="mp-prov${k === 'alajuela' ? ' foco' : ''}" data-prov="${k}" d="${d}"/>`).join('')}</g>
            <path class="mp-foco-puntos" d="${P.alajuela}" fill="url(#mpPuntos)"/>
            <!-- el papel viejo arrugado encima de la tierra (una imagen hecha una sola vez) -->
            <image class="mp-papel" href="${img('mapa-papel')}" x="0" y="0" width="${ANCHO}" height="${ALTO}" preserveAspectRatio="none"/>
            <g class="mp-limites"><path d="${LIMITES}"/></g>
            <path class="mp-foco-borde" d="${P.alajuela}"/>
            <path class="mp-contorno" d="${CONTORNO}"/>
          </g>

          <g class="mp-nombre-prov" transform="translate(${f(aqui(NOMBRE_EN.alajuela)[0])} ${f(aqui(NOMBRE_EN.alajuela)[1])})"><g class="mp-recto mp-crece"><text>Alajuela</text></g></g>

          <!-- ya de cerca: el agua, el carrito, los dibujitos y los pueblos -->
          <g class="mp-detalles">
            <g class="mp-dulce">
              <path class="mp-lago" d="${curva(LAGO_ARENAL.map(aqui), true)}"/>
            </g>
            <g class="mp-pueblos">${PUEBLOS.map(([lon, lat, n]) => derecho(aqui([lon, lat]), `<circle r="2.6"/><text y="-5">${esc(n)}</text>`)).join('')}</g>
          </g>
          <g class="mp-union">
            ${sedes.map((x) => `<path class="mp-union-borde" d="${union(x.id)}"/><path class="mp-union-raya" d="${union(x.id)}" style="--c:${SEDE[x.id].c}"/>`).join('')}
            ${derecho(aqui(ENCUENTRO), `<g class="mp-encuentro"><circle r="7" class="mp-enc-halo"/><path d="M0 -6.2 L1.8 -2 L6.2 -1.9 L2.8 1 L3.9 5.4 L0 3 L-3.9 5.4 L-2.8 1 L-6.2 -1.9 L-1.8 -2Z" fill="#F7C548" stroke="#8A5A10" stroke-width="1.2" stroke-linejoin="round"/></g>`, 'mp-crece')}
          </g>
          <g class="mp-adornos">${ADORNOS_TIERRA.map(adorno).join('')}</g>
          <!-- el viaje del carrito: se ve de cerca y de lejos (el carrito se adapta al zoom) -->
          <g class="mp-viaje">
            <path class="mp-ruta-borde"/><path class="mp-ruta"/><path class="mp-estela"/>
            <g class="mp-carro" opacity="0">
              <g class="mp-carro-dibujo">
                <g transform="translate(0 -5) scale(.8)">
                  <rect x="-11" y="-6" width="22" height="10" rx="4" fill="#F2B544" stroke="#8A5A10" stroke-width="1.8"/>
                  <path d="M-6 -6 L-3 -12 H5 L8 -6Z" fill="#CFE6E4" stroke="#8A5A10" stroke-width="1.8" stroke-linejoin="round"/>
                  <circle cx="-6" cy="4" r="3.2" fill="#3A3230"/><circle cx="6" cy="4" r="3.2" fill="#3A3230"/>
                  <circle cx="10.5" cy="-2.5" r="1.3" fill="#FFF3C4"/>
                </g>
              </g>
            </g>
          </g>
          <g class="mp-cosas">${COSAS.map(cosa).join('')}</g>

          ${sedes.map((s, i) => pin(s, i, destino(s))).join('')}
        </g>
        <!-- el cielo: se queda quieto en el marco -->
        <g class="mp-cielo">${nube(150, 30, 0.9)}</g>
      </svg>

      <!-- la cinta: "Costa Rica" o la provincia que se está viendo -->
      <svg class="mp-titulo" viewBox="-80 -18 160 32" aria-hidden="true" focusable="false">
        <path d="M-78 -16 H78 L68 -2 L78 12 H-78 L-68 -2 Z" fill="#5E348B"/>
        <text y="4">Costa Rica</text>
      </svg>

      ${filtros()}
      <div class="mp-kiki" role="dialog" aria-labelledby="mpKikiTitulo" hidden>
        <img class="mp-kiki-cara" src="${img('kiki-cuenta')}" alt="" width="64" height="64">
        <div class="mp-kiki-globo">
          <small>Kiki le cuenta</small>
          <strong id="mpKikiTitulo"></strong>
          <p></p>
        </div>
        <button type="button" class="mp-kiki-cerrar" aria-label="Cerrar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg></button>
        <span class="mp-kiki-pico" aria-hidden="true"></span>
      </div>

      <!-- al tocar una sede en el mapa: una ventanita con «Seleccionar sede» y «Dirección de la sede» -->
      <div class="mp-pop" role="dialog" aria-labelledby="mpPopTitulo" hidden>
        <button type="button" class="mp-pop-cerrar" data-pop-cerrar aria-label="Cerrar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg></button>
        <small>Sede</small>
        <strong id="mpPopTitulo"></strong>
        <p class="mp-pop-dir"></p>
        <a class="mp-pop-op mp-pop-ir" data-pop-ir>${icono('check')}<span>Seleccionar sede</span></a>
        <a class="mp-pop-op mp-pop-ubic">${icono('pin')}<span>Dirección de la sede</span></a>
        <span class="mp-pop-pico" aria-hidden="true"></span>
      </div>

      ${brujula()}
      <div class="mp-zoom-btns" role="group" aria-label="Acercar o alejar el mapa">
        <button type="button" data-zoom="mas" aria-label="Acercar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg></button>
        <button type="button" data-zoom="menos" aria-label="Alejar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg></button>
        <button type="button" data-centrar aria-label="Volver a la vista inicial">${icono('cambiar')}</button>
      </div>
    </div>
    <figcaption class="mp-pista"><span class="mp-pista-raton">Toque su sede arriba o en el mapa · Acerque con la rueda o los botones y toque una provincia para conocerla · Gire el mapa con la brújula</span><span class="mp-pista-dedo">Toque su sede arriba o en el mapa · Pellizque con dos dedos o use + y − para acercar · Toque una provincia para conocerla</span></figcaption>
  </figure>`;
}

/**
 * Lo interactivo: la cámara (acercar, alejar, mover y girar, siempre dentro del país), las capas según
 * el zoom, enfocar provincias, la brújula, los botones de las sedes, el logo que gira y el paseo del
 * carrito. Devuelve una función para limpiar.
 */
export function montarMapa(root) {
  const fig = root.querySelector('[data-mapa]');
  if (!fig) return () => {};
  const svg = fig.querySelector('svg.mp');
  const giro = svg.querySelector('.mp-giro');
  const cielo = svg.querySelector('.mp-cielo');
  const dial = fig.querySelector('.mp-dial');
  const cinta = fig.querySelector('.mp-titulo');
  const cintaTxt = cinta.querySelector('text');
  const provs = [...svg.querySelectorAll('.mp-prov')];
  const focoPuntos = svg.querySelector('.mp-foco-puntos');
  const focoBorde = svg.querySelector('.mp-foco-borde');
  const quieto = reducirMovimiento();
  const escalas = [...svg.querySelectorAll('.mp-escala')];
  const rectos = [...svg.querySelectorAll('.mp-recto')];
  const cosas = [...svg.querySelectorAll('.mp-recto[data-prov]')].map((el) => ({ el, boton: el.querySelector('.mp-cosa'), provs: el.dataset.prov.split(' '), tipo: COSAS[+el.querySelector('.mp-cosa').dataset.cosa].tipo, ver: null }));
  let filtro = 'todo';
  const marco = fig.querySelector('.mp-marco');
  const kiki = fig.querySelector('.mp-kiki');
  const nombreProv = svg.querySelector('.mp-nombre-prov');
  let antesPais = false;
  const timers = new Set();
  const luego = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
  };

  const cam = { x: ANCHO / 2, y: ALTO / 2, z: 1, a: 0 }; // lo que se ve (a: grados que está girado el mapa)
  const meta = { ...cam }; // a dónde va (la cámara la sigue suavecito)
  let raf = 0;
  let libre = quieto; // ya terminó la entrada
  let foco = 'alajuela';
  let titulo = 'Costa Rica';

  const ponerTitulo = (t) => {
    if (t === titulo) return;
    titulo = t;
    cintaTxt.textContent = t;
    if (!quieto) cinta.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 450, easing: 'ease-out' });
  };

  /** Siempre dentro de Costa Rica. */
  function limitar(c) {
    c.z = clamp(c.z, ZOOM_MIN, ZOOM_MAX);
    const w = ANCHO / c.z / 2;
    const h = ALTO / c.z / 2;
    c.x = PAIS[2] - PAIS[0] > 2 * w ? clamp(c.x, PAIS[0] + w, PAIS[2] - w) : (PAIS[0] + PAIS[2]) / 2;
    c.y = PAIS[3] - PAIS[1] > 2 * h ? clamp(c.y, PAIS[1] + h, PAIS[3] - h) : (PAIS[1] + PAIS[3]) / 2;
  }
  function pintar() {
    const w = ANCHO / cam.z;
    const h = ALTO / cam.z;
    svg.setAttribute('viewBox', `${f(cam.x - w / 2)} ${f(cam.y - h / 2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
    // la nube se queda quieta en el marco
    cielo.setAttribute('transform', `translate(${f(cam.x - w / 2)} ${f(cam.y - h / 2)}) scale(${(1 / cam.z).toFixed(4)})`);
    giro.setAttribute('transform', `rotate(${cam.a.toFixed(2)} ${f(cam.x)} ${f(cam.y)})`);
    // los logos casi no crecen al acercar (como en los mapas de verdad) y, como los dibujitos, quedan derechitos
    const k = cam.z >= 1 ? (1 / cam.z) ** 0.8 : (1 / cam.z) ** 0.45;
    const kd = Math.min((1 / cam.z) ** (cam.z < 1 ? 0.75 : 0.45), topeDibujos()); // en las provincias grandes (poco zoom) los dibujitos no se achican tanto
    const giroTxt = `rotate(${(-cam.a).toFixed(2)})`;
    for (const e of escalas) e.setAttribute('transform', `${giroTxt} scale(${k.toFixed(3)})`);
    for (const e of rectos) e.setAttribute('transform', e.classList.contains('mp-crece') ? `${giroTxt} scale(${kd.toFixed(3)})` : giroTxt);
    dial.style.rotate = `${cam.a.toFixed(2)}deg`;
    dial.style.setProperty('--a', `${cam.a.toFixed(2)}deg`); // las letras se quedan derechitas
    // las capas: con el país entero solo límites y logos; acercando, los dibujitos (cada uno desde su zoom)
    const pais = libre && cam.z < ZOOM_PAIS;
    fig.classList.toggle('pais-entero', pais);
    fig.classList.toggle('cerca', cam.z > ZOOM_PUEBLOS);
    fig.classList.toggle('tocable', libre);
    // si se aleja todo el mapa, se reinicia: sin provincia enfocada y sin filtro
    if (libre && pais && !antesPais && (foco || filtro !== 'todo')) {
      antesPais = true;
      return reiniciar();
    }
    antesPais = pais;
    fig.classList.toggle('acercado', Math.abs(meta.z - 1) > 0.01 || Math.abs(meta.a) > 0.5 || Math.hypot(meta.x - ANCHO / 2, meta.y - ALTO / 2) > 1);
    for (const c of cosas) {
      // Todo: de lejos todos y de cerca los de la provincia enfocada; con un filtro, solo esos en todo el país
      const ver = filtro === 'todo' ? !foco || c.provs.includes(foco) : filtro === 'simbolos' ? c.tipo === 'simbolo' : filtro === 'lugares' ? c.tipo === 'lugar' : false;
      if (ver !== c.ver) {
        c.ver = ver;
        c.el.classList.toggle('ver', ver);
        c.boton.setAttribute('tabindex', ver ? '0' : '-1');
      }
    }
    if (libre) ponerTitulo(foco ? NOMBRE[foco] : 'Costa Rica');
  }
  function seguir() {
    raf = 0;
    const u = quieto ? 1 : 0.18;
    for (const k of ['x', 'y', 'z', 'a']) cam[k] += (meta[k] - cam[k]) * u;
    const listo = Math.abs(meta.x - cam.x) < 0.05 && Math.abs(meta.y - cam.y) < 0.05 && Math.abs(meta.z - cam.z) < 0.001 && Math.abs(meta.a - cam.a) < 0.05;
    if (listo) Object.assign(cam, meta);
    pintar();
    if (!listo) raf = requestAnimationFrame(seguir);
  }
  const mover = () => {
    limitar(meta);
    if (!raf) raf = requestAnimationFrame(seguir);
  };

  /** Enfoca una provincia: se resalta en crema (lo demás queda café) y el mapa se centra en ella. */
  function enfocar(id, centrar = true) {
    const el = provs.find((p) => p.dataset.prov === id);
    foco = el ? id : null;
    fig.dataset.foco = foco ?? '';
    cerrarKiki();
    for (const p of provs) p.classList.toggle('foco', p === el);
    if (!el) {
      for (const c of cosas) c.ver = null;
      return pintar();
    }
    // su nombre, suavecito, encima de la provincia
    const [nx, ny] = aqui(NOMBRE_EN[id]);
    nombreProv.setAttribute('transform', `translate(${f(nx)} ${f(ny)})`);
    nombreProv.querySelector('text').textContent = NOMBRE[id];
    if (!quieto) nombreProv.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 700, easing: 'ease-out' });
    for (const p of [focoPuntos, focoBorde]) {
      p.setAttribute('d', el.getAttribute('d'));
      if (!quieto) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    }
    if (centrar) {
      const b = el.getBBox();
      const [w, h] = [b.width * K, b.height * K];
      meta.z = clamp(Math.min(ANCHO / (w + 2 * MARGEN_ZOOM), ALTO / (h + 2 * MARGEN_ZOOM)), ZOOM_FOCO_MIN, ZOOM_MAX);
      meta.x = (b.x + b.width / 2) * K + TX;
      meta.y = (b.y + b.height / 2) * K + TY;
      mover();
    }
    for (const c of cosas) c.ver = null; // que se revise qué dibujitos se ven
    pintar();
  }

  /** Gira un vector de la pantalla al dibujo (el mapa puede estar girado). */
  const alDibujo = (dx, dy) => {
    const r = (-cam.a * Math.PI) / 180;
    return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)];
  };
  /** Punto del dibujo bajo el puntero (con lo que se ve ahora). */
  function punto(e) {
    const r = svg.getBoundingClientRect();
    const [dx, dy] = alDibujo(((e.clientX - r.left) / r.width - 0.5) * (ANCHO / cam.z), ((e.clientY - r.top) / r.height - 0.5) * (ALTO / cam.z));
    return { x: cam.x + dx, y: cam.y + dy };
  }
  /** Acerca o aleja dejando quieto el punto p. */
  function zoomEn(p, factor) {
    cerrarKiki();
    const z = clamp(meta.z * factor, ZOOM_MIN, ZOOM_MAX);
    meta.x = p.x + (meta.x - p.x) * (meta.z / z);
    meta.y = p.y + (meta.y - p.y) * (meta.z / z);
    meta.z = z;
    mover();
  }

  /*
   * Mientras la persona arrastra, pellizca o usa la rueda, los dibujitos del mapa (árboles, ballena,
   * nubes…) se quedan quietos: así el navegador solo vuelve a dibujar el mapa que se mueve y en
   * tablets y celulares no se traba. Siguen moviéndose un ratito después de soltar.
   */
  let tQuieto = 0;
  const moviendo = () => {
    fig.classList.add('moviendo');
    clearTimeout(tQuieto);
    tQuieto = setTimeout(() => fig.classList.remove('moviendo'), 450);
  };
  // y si el mapa no se ve (bajó en la página), también descansan
  const alaVista = new IntersectionObserver(([e]) => fig.classList.toggle('fuera', !e.isIntersecting), { threshold: 0.05 });
  alaVista.observe(fig);

  // la rueda dentro del mapa solo acerca o aleja (nunca mueve la página)
  const alRodar = (e) => {
    e.preventDefault();
    moviendo();
    zoomEn(punto(e), Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022));
  };
  svg.addEventListener('wheel', alRodar, { passive: false });

  // arrastrar para mover; con el dedo, en la vista inicial un dedo baja la página y dos dedos pellizcan el mapa
  const dedos = new Map();
  let arrastro = 0;
  let pellizco = 0;
  const alBajar = (e) => {
    if (e.button > 0) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    arrastro = 0;
    if (dedos.size === 2) {
      const [a, b] = [...dedos.values()];
      pellizco = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  const alMover = (e) => {
    const antes = dedos.get(e.pointerId);
    if (!antes) return;
    const r = svg.getBoundingClientRect();
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) {
      const [a, b] = [...dedos.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pellizco) zoomEn(punto({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }), d / pellizco);
      pellizco = d;
      moviendo();
      arrastro = 99;
      return;
    }
    if (e.pointerType !== 'mouse' && !fig.classList.contains('acercado')) return; // un solo dedo en la vista inicial: es scroll de la página
    const dx = e.clientX - antes.x;
    const dy = e.clientY - antes.y;
    arrastro += Math.abs(dx) + Math.abs(dy);
    if (arrastro > 4 && !svg.hasPointerCapture(e.pointerId)) {
      svg.setPointerCapture(e.pointerId);
      cerrarKiki();
    }
    if (arrastro > 4) moviendo();
    const [wx, wy] = alDibujo((dx / r.width) * (ANCHO / cam.z), (dy / r.height) * (ALTO / cam.z));
    meta.x -= wx;
    meta.y -= wy;
    limitar(meta);
    Object.assign(cam, { x: meta.x, y: meta.y });
    pintar();
  };
  const alSubir = (e) => {
    dedos.delete(e.pointerId);
    if (dedos.size < 2) pellizco = 0;
  };
  svg.addEventListener('pointerdown', alBajar);
  svg.addEventListener('pointermove', alMover);
  svg.addEventListener('pointerup', alSubir);
  svg.addEventListener('pointercancel', alSubir);

  // el logo da vueltas (como las bolitas) al pasar por encima; al tocarlo (o su botón) gira y lleva a la sede
  const pinDe = (id) => svg.querySelector(`.mp-sede[data-sede="${id}"]`);
  const girar = (sede) => {
    const p = sede?.querySelector('.mp-pin');
    if (!p || quieto || p.classList.contains('gira')) return;
    p.classList.add('gira');
    luego(() => p.classList.remove('gira'), GIRO_PIN);
  };
  const ir = (sede, href) => {
    if (quieto) {
      location.hash = href;
      return;
    }
    sede?.classList.add('elegida');
    // el botón de esa sede se pinta (en el cel no hay "pasar encima", así que se ve al tocarlo)
    fig.querySelector(`.mp-boton[data-boton="${sede?.dataset.sede ?? ''}"]`)?.classList.add('pinta');
    girar(sede);
    luego(() => { location.hash = href; }, GIRO_PIN - 100);
  };
  const alEntrar = (e) => {
    const sede = e.target.closest('.mp-sede');
    if (sede && !sede.contains(e.relatedTarget)) girar(sede);
    const boton = e.target.closest('.mp-boton');
    if (boton && !boton.contains(e.relatedTarget)) {
      const s = pinDe(boton.dataset.boton);
      s?.classList.add('resalta');
      girar(s);
    }
  };
  const alSalir = (e) => {
    const boton = e.target.closest('.mp-boton');
    if (boton && !boton.contains(e.relatedTarget)) pinDe(boton.dataset.boton)?.classList.remove('resalta');
  };
  const alClic = (e) => {
    // la ventanita de la sede: «Seleccionar sede» lleva (con la vuelta del logo); «Dirección» va a Ubicación
    if (e.target.closest('.mp-pop')) {
      if (e.target.closest('[data-pop-cerrar]')) cerrarPop(true);
      const irA = e.target.closest('[data-pop-ir]');
      if (irA) {
        e.preventDefault();
        const s = pinDe(pop.dataset.sede);
        cerrarPop();
        ir(s, irA.getAttribute('href'));
      }
      return;
    }
    const sede = e.target.closest('.mp-sede');
    const boton = e.target.closest('.mp-boton');
    // la sede en el mapa: abre su ventanita (los botones de arriba llevan directo)
    if (sede && !boton) {
      e.preventDefault();
      if (arrastro > 6) return; // estaba moviendo el mapa
      cerrarKiki();
      girar(sede);
      abrirPop(sede, e.detail === 0);
      return;
    }
    if (sede || boton) {
      e.preventDefault();
      boton?.classList.add('pinta', 'va');
      ir(sede ?? pinDe(boton.dataset.boton), (sede ?? boton).getAttribute('href'));
      return;
    }
    // tocar un dibujito: Kiki cuenta qué es
    const elCosa = e.target.closest('.mp-cosa');
    if (elCosa) {
      if (arrastro <= 6) abrirKiki(elCosa, e.detail === 0);
      return;
    }
    if (e.target.closest('.mp-kiki')) {
      if (e.target.closest('.mp-kiki-cerrar')) cerrarKiki(true);
      return;
    }
    if (e.target.closest('svg.mp')) { cerrarKiki(); cerrarPop(); }
    // tocar una provincia (ya con un poquito de zoom) la enfoca
    const prov = e.target.closest('.mp-prov');
    if (prov && arrastro <= 6 && fig.classList.contains('tocable')) enfocar(prov.dataset.prov);
  };
  fig.addEventListener('pointerover', alEntrar);
  fig.addEventListener('pointerout', alSalir);
  fig.addEventListener('click', alClic);

  // botones: acercar, alejar, volver a la vista inicial y la brújula (gira el mapa: esa dirección queda arriba)
  const RUMBO = { n: 0, e: 90, s: 180, o: 270 };
  const alBoton = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.zoom) zoomEn({ x: meta.x, y: meta.y }, b.dataset.zoom === 'mas' ? 1.5 : 1 / 1.5);
    if (b.dataset.centrar !== undefined) {
      enfocar('alajuela', false);
      Object.assign(meta, { x: ANCHO / 2, y: ALTO / 2, z: 1, a: Math.round(meta.a / 360) * 360 });
    }
    if (b.dataset.ir in RUMBO) {
      cerrarKiki();
      // un brinquito de la brujulita al tocarla
      dial.classList.remove('brinca');
      void dial.offsetWidth;
      dial.classList.add('brinca');
      // el oeste arriba = girar el mapa hacia la derecha (+90); el este arriba = hacia la izquierda (−90)
      const objetivo = -RUMBO[b.dataset.ir];
      meta.a += ((((objetivo - meta.a) % 360) + 540) % 360) - 180; // por el camino más corto
    }
    mover();
  };
  fig.addEventListener('click', alBoton);

  // los botones de las sedes: al tocarlos se pintan de una vez y, apenas terminan de caer, los dos pegan
  // juntos un saltito ("boop") para que se note que se tocan; luego lo repiten cada ratito
  const botonesSede = [...fig.querySelectorAll('.mp-boton')];
  const alTocarBoton = (e) => e.target.closest('.mp-boton')?.classList.add('pinta');
  const alSoltarBoton = (e) => {
    const b = e.target.closest('.mp-boton');
    if (b && !b.classList.contains('va')) luego(() => b.classList.remove('pinta'), 450);
  };
  fig.addEventListener('pointerdown', alTocarBoton);
  fig.addEventListener('pointercancel', alSoltarBoton);
  const boop = () => {
    for (const b of botonesSede) {
      if (b.matches(':hover') || b.classList.contains('pinta')) continue;
      b.classList.remove('boop');
      void b.offsetWidth;
      b.classList.add('boop');
    }
    luego(boop, 3400);
  };
  if (!quieto) luego(boop, 1850); // justo cuando el último termina de caer

  // el carrusel de filtros: chiquitito solo enseña los emojis y gira todo el tiempo (para que se note que hay algo que tocar);
  // se abre con los nombres al pasarle el mouse (compu) o al tocarlo (cel), y ahí queda marcado el filtro activo
  const carrusel = fig.querySelector('.mp-filtros');
  const chips = [...carrusel.querySelectorAll('.mp-f')];
  const conMouse = matchMedia('(hover: hover)').matches;
  let actual = FILTROS.findIndex((x) => x.id === 'todo');
  let vista = actual; // el que va pasando por el centro mientras está chiquitito
  let abierto = false;
  function colocar() {
    const n = chips.length;
    const centro = abierto ? actual : vista;
    chips.forEach((ch, i) => {
      const o = ((i - centro + n + 1) % n) - 1; // -1 arriba, 0 el del centro, 1 abajo, 2 escondido
      const antes = ch.dataset.o === undefined ? o : +ch.dataset.o;
      ch.classList.toggle('salta', Math.abs(o - antes) > 1); // el que da la vuelta no cruza por enfrente
      ch.dataset.o = o;
      ch.style.setProperty('--o', o);
      ch.setAttribute('aria-pressed', String(i === actual));
      ch.tabIndex = i === (abierto ? actual : vista) ? 0 : -1;
    });
  }
  function abrir() {
    if (abierto) return;
    abierto = true;
    carrusel.classList.add('abierto');
    colocar();
  }
  function cerrar() {
    if (!abierto) return;
    abierto = false;
    carrusel.classList.remove('abierto');
    vista = actual;
    colocar();
  }
  function filtrar(id, conFoco = false) {
    actual = FILTROS.findIndex((x) => x.id === id);
    vista = actual;
    filtro = id;
    fig.dataset.filtro = id;
    cerrarKiki();
    colocar();
    if (conFoco) chips[actual].focus();
    for (const c of cosas) c.ver = null;
    pintar();
  }
  const paso = (d, conFoco) => filtrar(FILTROS[(actual + d + FILTROS.length) % FILTROS.length].id, conFoco);
  function reiniciar() {
    filtrar('todo');
    enfocar(null);
  }
  carrusel.addEventListener('click', (e) => {
    // en el cel, el primer toque solo lo abre; ya abierto, tocar uno lo escoge (y se vuelve a cerrar)
    if (!abierto) return abrir();
    const ch = e.target.closest('.mp-f');
    if (!ch) return;
    filtrar(ch.dataset.filtro);
    if (!conMouse) luego(cerrar, 700);
  });
  if (conMouse) {
    carrusel.addEventListener('mouseenter', abrir);
    carrusel.addEventListener('mouseleave', () => { if (!carrusel.contains(document.activeElement)) cerrar(); });
  }
  carrusel.addEventListener('focusin', abrir);
  carrusel.addEventListener('focusout', (e) => { if (!carrusel.contains(e.relatedTarget) && !carrusel.matches(':hover')) cerrar(); });
  const fuera = (e) => { if (abierto && !carrusel.contains(e.target)) cerrar(); };
  document.addEventListener('pointerdown', fuera);
  let ruedaHasta = 0;
  carrusel.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (performance.now() < ruedaHasta || !e.deltaY) return;
    ruedaHasta = performance.now() + 280;
    if (!abierto) return abrir();
    paso(Math.sign(e.deltaY));
  }, { passive: false });
  carrusel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      abrir();
      paso(e.key === 'ArrowDown' ? 1 : -1, true);
    }
    if (e.key === 'Escape') cerrar();
  });
  colocar();
  // chiquitito, va pasando los emojis uno tras otro, todo el tiempo (solo de muestra: no cambia el filtro)
  function solito() {
    if (!abierto && !document.hidden) {
      vista = (vista + 1) % chips.length;
      colocar();
    }
    luego(solito, GIRO_FILTROS);
  }

    // Kiki cuenta qué es cada dibujito: una ventanita junto a él (se cierra con la X, con Esc o al mover el mapa)
  let abiertoDe = null;
  function abrirKiki(el, conTeclado) {
    const c = COSAS[+el.dataset.cosa];
    if (abiertoDe === el) {
      cerrarKiki();
      return;
    }
    abiertoDe = el;
    kiki.querySelector('strong').textContent = c.nombre;
    kiki.querySelector('p').textContent = c.texto;
    kiki.hidden = false;
    kiki.classList.remove('abierta', 'abajo');
    // junto al dibujito: arriba si cabe, si no abajo; siempre dentro del marco
    const m = marco.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const w = kiki.offsetWidth;
    const h = kiki.offsetHeight;
    const cx = r.left + r.width / 2 - m.left;
    const arriba = r.top - m.top - h - 12 > 6;
    const x = clamp(cx - w / 2, 8, m.width - w - 8);
    const y = arriba ? r.top - m.top - h - 12 : Math.min(r.bottom - m.top + 12, m.height - h - 8);
    kiki.classList.toggle('abajo', !arriba);
    kiki.style.left = `${x}px`;
    kiki.style.top = `${y}px`;
    kiki.style.setProperty('--pico', `${clamp(cx - x, 22, w - 22)}px`);
    requestAnimationFrame(() => kiki.classList.add('abierta'));
    if (conTeclado) kiki.querySelector('.mp-kiki-cerrar').focus();
  }
  // ── la ventanita de una sede (encima de su logo; si no cabe arriba, debajo) ──
  const pop = fig.querySelector('.mp-pop');
  let popDe = null;
  function abrirPop(sede, conTeclado = false) {
    const s = SEDES.find((x) => x.id === sede.dataset.sede);
    if (!s) return;
    popDe = sede;
    pop.dataset.sede = s.id;
    pop.querySelector('strong').textContent = s.nombre;
    pop.querySelector('.mp-pop-dir').textContent = s.dir;
    pop.querySelector('[data-pop-ir]').setAttribute('href', sede.getAttribute('href'));
    pop.querySelector('.mp-pop-ubic').setAttribute('href', `#sede/${s.id}/ubicacion`);
    pop.hidden = false;
    const m = marco.getBoundingClientRect();
    const p = (sede.querySelector('.mp-pin') ?? sede).getBoundingClientRect();
    const ancho = pop.offsetWidth;
    const alto = pop.offsetHeight;
    const cx = p.left + p.width / 2 - m.left;
    // arriba del logo si cabe; si no, abajo; y si tampoco, lo más cerca posible sin salirse del mapa (sin piquito)
    const arriba = p.top - m.top - 12 - alto;
    const abajoY = p.bottom - m.top + 12;
    const cabeArriba = arriba >= 8;
    const cabeAbajo = abajoY + alto <= m.height - 8;
    const top = cabeArriba ? arriba : cabeAbajo ? abajoY : Math.max(8, Math.min(m.height - alto - 8, arriba));
    pop.classList.toggle('abajo', !cabeArriba && cabeAbajo);
    pop.classList.toggle('sin-pico', !cabeArriba && !cabeAbajo);
    const x = Math.max(ancho / 2 + 8, Math.min(m.width - ancho / 2 - 8, cx));
    pop.style.left = `${x}px`;
    pop.style.top = `${top}px`;
    pop.style.setProperty('--pico', `${cx - x}px`);
    pop.classList.remove('abierta');
    void pop.offsetWidth;
    pop.classList.add('abierta');
    if (conTeclado) pop.querySelector('[data-pop-ir]').focus();
  }
  function cerrarPop(devolverFoco = false) {
    if (pop.hidden) return;
    const de = popDe;
    popDe = null;
    pop.classList.remove('abierta');
    pop.hidden = true;
    if (devolverFoco) de?.focus();
  }
  function cerrarKiki(devolverFoco = false) {
    if (kiki.hidden) return;
    const de = abiertoDe;
    abiertoDe = null;
    kiki.classList.remove('abierta');
    kiki.hidden = true;
    if (devolverFoco) de?.focus();
  }
  const alTecla = (e) => {
    if (e.key === 'Escape' && !kiki.hidden) cerrarKiki(true);
    if (e.key === 'Escape' && !pop.hidden) cerrarPop(true);
    const el = e.target.closest?.('.mp-cosa');
    if (el && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      abrirKiki(el, true);
    }
  };
  fig.addEventListener('keydown', alTecla);

  // el paseo del carrito: aparece en un dibujito que se esté viendo, se dibuja la calle gris hasta el encuentro de las sedes
  // y el carrito la recorre dejando una estela de rayitas amarillas; al llegar, todo se desaparece junto y sale otro
  const carro = svg.querySelector('.mp-carro');
  const dibujoCarro = carro.querySelector('.mp-carro-dibujo');
  const calle = [...svg.querySelectorAll('.mp-ruta, .mp-ruta-borde')];
  const estela = svg.querySelector('.mp-estela');
  const todo = [carro, ...calle, estela];
  let ultimo = -1;
  let rafCarro = 0;
  function paseo() {
    const vistos = VIAJES.map((v, i) => i).filter((i) => VIAJES[i] && svg.querySelector(`[data-cosa="${i}"]`)?.parentElement.classList.contains('ver'));
    const lista = (vistos.length ? vistos : VIAJES.map((v, i) => i).filter((i) => VIAJES[i])).filter((i) => i !== ultimo);
    if (!lista.length) return luego(paseo, PASEO.espera);
    const i = lista[Math.floor(Math.random() * lista.length)];
    ultimo = i;
    const { p, c, q } = VIAJES[i];
    const L = Math.hypot(c[0] - p[0], c[1] - p[1]) + Math.hypot(q[0] - c[0], q[1] - c[1]);
    for (const el of [dibujoCarro, ...todo]) el.getAnimations().forEach((a) => a.cancel());
    const dura = clamp((L / PASEO.velocidad) * 1000, 2200, 7000);
    // la curva desde el inicio hasta t (de Casteljau): así la calle y la estela crecen sin rayitas raras
    const hasta = (t) => {
      const a = [p[0] + (c[0] - p[0]) * t, p[1] + (c[1] - p[1]) * t];
      const b = [c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t];
      const e = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return { a, b, e, d: `M${f(p[0])} ${f(p[1])}Q${f(a[0])} ${f(a[1])} ${f(e[0])} ${f(e[1])}` };
    };
    const ponerCarro = (t) => {
      const { a, b, e, d } = hasta(t);
      estela.setAttribute('d', d);
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      // siempre bien parado: mira a la izquierda o a la derecha (según la pantalla) y solo se inclina un poquito en las subidas
      const s = ((((ang + cam.a) % 360) + 540) % 360) - 180;
      const lado = Math.abs(s) <= 90 ? 1 : -1;
      const inclina = clamp(lado === 1 ? s : s > 0 ? 180 - s : -180 - s, -18, 18);
      const k = (1 / cam.z) ** 0.5;
      carro.setAttribute('transform', `translate(${f(e[0])} ${f(e[1])}) rotate(${(-cam.a).toFixed(1)}) scale(${(lado * k).toFixed(3)} ${k.toFixed(3)}) rotate(${inclina.toFixed(1)})`);
    };
    // 1. aparece el carrito y se dibuja la calle gris
    estela.setAttribute('d', '');
    for (const el of calle) el.setAttribute('d', hasta(0.001).d);
    ponerCarro(0);
    for (const el of todo) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, fill: 'forwards' });
    const dibujo = clamp(L * 5, 600, 1200);
    const t1 = performance.now();
    const trazar = (now) => {
      const u = clamp((now - t1) / dibujo, 0, 1);
      const d = hasta(1 - (1 - u) ** 2).d;
      for (const el of calle) el.setAttribute('d', d);
      if (u < 1) {
        rafCarro = requestAnimationFrame(trazar);
        return;
      }
      // 2. el carrito sale y va pintando su estela
      luego(() => {
        const t0 = performance.now();
        const andar = (ahora) => {
          const v = clamp((ahora - t0) / dura, 0, 1);
          ponerCarro(v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2);
          if (v < 1) {
            rafCarro = requestAnimationFrame(andar);
            return;
          }
          // 3. llegó: el carrito, la calle y la estela se desaparecen juntos; la estrellita brinca y las sedes saludan
          for (const el of todo) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 550, easing: 'ease-out', fill: 'forwards' });
          dibujoCarro.animate([{ scale: 1 }, { scale: 1.5 }], { duration: 550, easing: 'ease-out', fill: 'forwards' });
          svg.querySelector('.mp-encuentro').animate([{ scale: 1 }, { scale: 1.7 }, { scale: 1 }], { duration: 600, easing: 'ease-out' });
          Object.keys(SEDE).forEach((id, n) => luego(() => girar(pinDe(id)), 250 + n * 350));
          luego(paseo, PASEO.espera + 500);
        };
        rafCarro = requestAnimationFrame(andar);
      }, 250);
    };
    rafCarro = requestAnimationFrame(trazar);
  }

  // la entrada: la cinta pasa de "Costa Rica" a "Alajuela" cuando se marca la provincia
  if (!quieto) luego(() => ponerTitulo('Alajuela'), 2300);
  // cuando termina la entrada, el mapa queda libre y el carrito sale a pasear
  luego(() => {
    libre = true;
    fig.classList.add('libre');
    pintar();
    if (!quieto) luego(paseo, PASEO.primera);
    if (!quieto) luego(solito, GIRO_FILTROS);
  }, quieto ? 0 : FIN_INTRO);

  pintar();
  return () => {
    alaVista.disconnect();
    clearTimeout(tQuieto);
    cancelAnimationFrame(raf);
    cancelAnimationFrame(rafCarro);
    for (const t of timers) clearTimeout(t);
    svg.removeEventListener('wheel', alRodar);
    document.removeEventListener('pointerdown', fuera);
  };
}
