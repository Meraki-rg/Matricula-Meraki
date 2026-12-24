import { backendListo } from '../services/supabase.js';
import { CONTENIDO } from '../data/contenido.js';
import { modalidadElegida, sedeElegida, tipoAtleta } from '../services/eleccion.js';
import { promocion } from '../services/promocion.js';
import { pasoActual, pasosActivos, state } from '../state/store.js';
import { esc, palabras } from '../utils/format.js';
import { icono } from './icons.js';

/** Ruta de una imagen de assets/img. */
export const img = (nombre) => `assets/img/${nombre}.webp`;

/** Tamaño intrínseco de cada imagen (evita saltos de diseño al cargar). */
const TAM = {
  cinta: [335, 420], 'cinta-2': [417, 420], aro: [420, 420], mazas: [420, 309], pelota: [420, 419],
  'equipo-1': [560, 700], 'equipo-2': [560, 700], 'equipo-3': [560, 700],
};

export const imagen = (nombre, { alt = '', clase = '', lazy = true } = {}) => {
  const [w, h] = TAM[nombre] ?? [400, 400];
  return `<img class="${clase}" src="${img(nombre)}" alt="${esc(alt)}" width="${w}" height="${h}" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
};

/** Subrayado de cinta que se dibuja solo debajo de los títulos. */
export const subrayado = () => `
  <svg class="subrayado" viewBox="0 0 220 24" aria-hidden="true" preserveAspectRatio="none">
    <path d="M4 14 C 40 2, 60 24, 96 12 S 150 2, 170 12 S 205 20, 216 8" pathLength="1"/>
  </svg>`;

/** Encabezado de página interna: kicker, título animado por palabras, texto y extra (chips/botones). */
export const encabezado = ({ kicker = '', titulo, texto = '', extra = '' }) => `
  <header class="pagina-head">
    ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
    <h1 tabindex="-1">${palabras(titulo)}</h1>
    ${subrayado()}
    ${texto ? `<p class="lead">${esc(texto)}</p>` : ''}
    ${extra}
  </header>`;

/*
 * El recorrido: en el inicio se contesta si ya es parte de Meraki (equipo) o si es la primera vez (nuevo),
 * y arriba de cada pantalla se ve en qué paso va. Se guarda mientras dure la visita.
 */
const CLAVE_CAMINO = 'meraki-camino';
export function guardarCamino(c) {
  try { sessionStorage.setItem(CLAVE_CAMINO, c); } catch { /* sin almacenamiento */ }
}
export const caminoActual = () => { try { return sessionStorage.getItem(CLAVE_CAMINO); } catch { return null; } };

/** A dónde lleva cada paso ya hecho (con la modalidad escogida, si hay). */
function enlacePaso(id) {
  const m = modalidadElegida();
  if (id === 'modalidades') return '#modalidades';
  const equipo = caminoActual() === 'equipo';
  if (id === 'elegida') return m ? `#modalidad/${m}` : equipo ? '#modalidad' : '#modalidades';
  if (id === 'sedes') return m ? `#sedes?horarios=${m}` : '#sedes';
  const s = sedeElegida();
  const q = m ? `?modalidad=${m}` : '';
  if (s && id === 'nivel') return `#sede/${s}/nivel?modalidad=competitiva`;
  if (s && id === 'niveles') return `#sede/${s}/niveles?modalidad=competitiva`;
  if (s && id === 'edad') return `#sede/${s}/edad${q}`;
  if (s && id === 'horarios') return `#sede/${s}/horarios${q}${q ? '&solo=1' : ''}${m === 'competitiva' && tipoAtleta() ? `&tipo=${tipoAtleta()}` : ''}`;
  return null;
}

/** Los pasos del recorrido con el actual marcado (donde: modalidades, elegida, sedes, sede, horarios…). Vacío si no aplica. */
export function guia(donde) {
  const G = CONTENIDO.guia;
  // Nivel solo en Competitiva; a las que ya entrenan no se les pregunta la edad sino su nivel
  const comp = modalidadElegida() === 'competitiva';
  const porNivel = comp && tipoAtleta() === 'nivel';
  // (y la primera vez en Meraki tampoco el nivel: es nueva)
  const pasos = G[caminoActual()]
    ?.filter(([id]) => id !== 'nivel' || (comp && caminoActual() !== 'nuevo'))
    .map(([id, label]) => (id === 'edad' && porNivel ? ['niveles', 'Su nivel'] : [id, label]))
    .map(([id, label]) => [id, label, enlacePaso(id)]);
  const i = pasos?.findIndex(([id]) => id === donde) ?? -1;
  if (i < 0) return '';
  return `
    <nav class="guia" aria-label="${esc(G.nombre)}: paso ${i + 1} de ${pasos.length}">
      <ol>
        ${pasos.map(([, label, href], k) => {
          if (k < i && href) return `<li class="hecho"><a href="${href}"><b>${icono('check')}</b><span>${esc(label)}</span></a></li>`;
          if (k < i) return `<li class="hecho"><b>${icono('check')}</b><span>${esc(label)}</span></li>`;
          return `<li class="${k === i ? 'aqui' : ''}" ${k === i ? 'aria-current="step"' : ''}><b>${k + 1}</b><span>${esc(label)}</span></li>`;
        }).join('')}
      </ol>
    </nav>`;
}

/** Flecha de enlace dentro de tarjetas. */
export const flecha = () => `<span class="flecha">${icono('derecha')}</span>`;

/** El aviso de la promoción de hoy (nada si no hay). */
export const avisoPromocion = () => {
  const p = promocion();
  return p ? `
    <aside class="promo-aviso" aria-label="Promoción">
      <span class="promo-porc">${Number(p.porcentaje)}%</span>
      <span class="promo-texto"><b>${esc(p.nombre)}</b><span>${esc(p.mensaje)}</span>
      <small>Hasta el ${new Date(`${p.hasta}T12:00:00`).toLocaleDateString('es-CR', { day: 'numeric', month: 'long' })}</small></span>
    </aside>` : '';
};

// ── Asistente de matrícula ──

/*
 * La barra de pasos como un juego: Kiki va avanzando por una pista y cada paso es un banderín de
 * "partida guardada" (gris si falta, verde si ya lo pasó). Debajo, una bolita por paso con su dibujito:
 * gris si falta, verde si ya se cumplió y naranja la que está viendo. Las bolitas de los pasos a los
 * que ya llegó se pueden tocar para ir y volver por la matrícula.
 */
let kikiDesde = null; // dónde estaba Kiki en el pintado anterior (para que camine hasta el paso nuevo)

export const stepper = () => {
  const pasos = pasosActivos();
  const n = pasos.length;
  const x = (i) => (n > 1 ? Math.round((i / (n - 1)) * 1000) / 10 : 0);
  const ahora = x(state.paso);
  const desde = kikiDesde ?? ahora;
  kikiDesde = ahora;
  const alcanzado = Math.max(state.alcanzado, state.paso);
  const pct = Math.round((state.paso / n) * 100);
  return `
    <div class="juego" role="progressbar" aria-label="Avance de la matrícula" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"
      style="--x:${ahora / 100}; --desde:${desde / 100}">
      <div class="juego-pista">
        <i class="juego-avance"></i>
        ${pasos.map((p, i) => `<span class="juego-bandera ${i < alcanzado && i !== state.paso ? 'lista' : ''} ${i === state.paso ? 'aqui' : ''}" style="--bx:${x(i)}%">${icono('bandera')}</span>`).join('')}
        <img class="juego-kiki ${desde !== ahora ? 'camina' : ''} ${desde > ahora ? 'atras' : ''}" src="${img('kiki-saludo')}" alt="" width="240" height="599" decoding="async">
      </div>
    </div>
    <ol class="steps" aria-label="Pasos de la matrícula">
      ${pasos.map((p, i) => {
        const cls = i === state.paso ? 'on' : i < alcanzado ? 'done' : '';
        const estado = i === state.paso ? 'aquí está' : i < alcanzado ? 'listo' : 'falta';
        const puede = i !== state.paso && i <= alcanzado;
        return `<li class="${cls}" ${i === state.paso ? 'aria-current="step"' : ''}>
          <button type="button" class="paso-bolita" data-a="irA" data-ir="${i}" ${puede ? '' : 'disabled'}
            aria-label="Paso ${i + 1}: ${esc(p.label)} (${estado})" title="${esc(p.label)}">${icono(p.icono)}</button>
        </li>`;
      }).join('')}
    </ol>`;
};

/** Para que Kiki aparezca quieta en el primer paso de una matrícula nueva. */
export const reiniciarKiki = () => { kikiDesde = null; };

/** Con varias hermanas, a cuál se le están llenando los datos. */
export const avisoHermana = () => {
  if (state.cual === 0 || ['resumen', 'cuenta', 'pago', 'exito'].includes(pasoActual())) return '';
  const H = CONTENIDO.formulario.hermanas;
  return `<p class="hermana-aviso">${icono('usuarios')} <span><b>${esc(H.atleta.replace('{n}', state.cual + 1))}</b> · ${esc(H.sinRepetir)}</span></p>`;
};

/** Barra de acciones (Atrás / Continuar) con área de error. Sin accion (null) solo sale «Atrás». */
export const acciones = (accion, habilitado = true, etiqueta = 'Continuar') => {
  let atras = '<span></span>';
  if (state.paso > 0) atras = `<button class="btn ghost" data-a="back">${icono('izquierda')} Atrás</button>`;
  else if (state.cual > 0) atras = `<button class="btn ghost" type="button" data-a="quitarAtleta" data-i="${state.cual}">${esc(CONTENIDO.formulario.hermanas.cancelar)}</button>`;
  else if (state.fijos.sede) atras = `<a class="btn ghost" href="#sede/${state.sede}">${icono('izquierda')} Menú de la sede</a>`;
  return `
    <p class="err" id="err" role="alert"></p>
    <div class="acts">
      ${atras}
      ${accion ? `<button class="btn" data-a="${accion}" ${habilitado ? '' : 'disabled'}>${etiqueta} ${icono('derecha')}</button>` : ''}
    </div>`;
};

export const nota = () => `<p class="note">${esc(backendListo() ? CONTENIDO.matricula.nota : CONTENIDO.matricula.notaSinHoja)}</p>`;
