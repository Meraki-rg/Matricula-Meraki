import { HOJA_URL } from '../config/constants.js';
import { CONTENIDO } from '../data/contenido.js';
import { modalidadElegida, sedeElegida } from '../services/eleccion.js';
import { pasosActivos, state } from '../state/store.js';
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
  if (s && id === 'edad') return `#sede/${s}/edad${q}`;
  if (s && id === 'dia') return `#sede/${s}/dia${q}`;
  if (s && id === 'horarios') return `#sede/${s}/horarios${q}`;
  return null;
}

/** Los pasos del recorrido con el actual marcado (donde: modalidades, elegida, sedes, sede, horarios…). Vacío si no aplica. */
export function guia(donde) {
  const G = CONTENIDO.guia;
  const pasos = G[caminoActual()]?.map(([id, label]) => [id, label, enlacePaso(id)]);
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

// ── Asistente de matrícula ──

export const stepper = () => {
  const pasos = pasosActivos();
  const pct = Math.round((state.paso / pasos.length) * 100);
  return `
    <div class="progreso" role="progressbar" aria-label="Avance de la matrícula" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
      <i style="--p:${pct}%"></i>
    </div>
    <ol class="steps">
      ${pasos.map((p, i) => {
        const cls = i === state.paso ? 'on' : i < state.paso ? 'done' : '';
        return `<li class="${cls}" ${i === state.paso ? 'aria-current="step"' : ''}><b>${i < state.paso ? icono('check') : i + 1}</b><span>${p.label}</span></li>`;
      }).join('')}
    </ol>`;
};

/** Barra de acciones (Atrás / Continuar) con área de error. */
export const acciones = (accion, habilitado = true, etiqueta = 'Continuar') => {
  let atras = '<span></span>';
  if (state.paso > 0) atras = `<button class="btn ghost" data-a="back">${icono('izquierda')} Atrás</button>`;
  else if (state.fijos.sede) atras = `<a class="btn ghost" href="#sede/${state.sede}">${icono('izquierda')} Menú de la sede</a>`;
  return `
    <p class="err" id="err" role="alert"></p>
    <div class="acts">
      ${atras}
      <button class="btn" data-a="${accion}" ${habilitado ? '' : 'disabled'}>${etiqueta} ${icono('derecha')}</button>
    </div>`;
};

export const nota = () => `<p class="note">${esc(HOJA_URL ? CONTENIDO.matricula.nota : CONTENIDO.matricula.notaSinHoja)}</p>`;
