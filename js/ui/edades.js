import { DIAS } from '../data/grupos.js';
import { esc } from '../utils/format.js';
import { img } from '../views/components.js';

/*
 * Piezas que comparten Horarios, Edad y Día: los rangos de edad de unos grupos, las columnas de colores
 * con Kiki creciendo (como el hero de persona-detstvo.ru, con los colores de la academia) y las fechas
 * de esta semana para el calendario.
 */

/** Los rangos de edad [min, max] de unos grupos, sin repetir y en orden. */
export const rangos = (grupos) =>
  [...new Map(grupos.filter((g) => g.min != null).map((g) => [`${g.min}-${g.max}`, [g.min, g.max]])).values()]
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

/** "5-8" o "12+". */
export const numRango = ([a, b]) => (b >= 99 ? `${a}+` : `${a}-${b}`);
/** "5–8 años" o "12 años o más". */
export const textoRango = ([a, b]) => (b >= 99 ? `${a} años o más` : `${a}–${b} años`);
/** El rango que contiene una edad (o null). */
export const rangoDe = (edad, r) => r.find(([a, b]) => edad >= a && edad <= b) ?? null;

const COLORES = ['#8DB31F', '#50BBB8', '#8A68B8', '#5E348B'];
// con menos columnas, colores bien distintos entre sí
const PALETA = { 1: [1], 2: [1, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3] };
const KIKIS = ['kiki-aro', 'kiki-saludo'];

/** Color de la columna k de r. */
export const colorEdad = (r, k) => COLORES[(PALETA[r.length] ?? [0, 1, 2, 3])[k % 4]];
/** Tamaño de Kiki en la columna k (va creciendo). */
export const tamKiki = (r, k) => (0.62 + (0.38 * k) / Math.max(1, r.length - 1)).toFixed(2);
/** La imagen de Kiki de la columna k. */
export const kikiHTML = (k, clase = 'ec-kiki') =>
  `<img class="${clase} ${k % 2 ? 'ec-espejo' : ''}" src="${img(KIKIS[k % 2])}" alt="" width="240" height="599" decoding="async">`;

/** Las columnas de edades (botones con data-edad). sel: la edad marcada, o null. */
export function columnasEdad(r, sel = null) {
  return `
      <div class="edades-cols">
        ${r.map(([a, b], k) => `
        <button class="edad-col" type="button" data-edad="${a}" aria-pressed="${sel === a}" aria-label="${esc(textoRango([a, b]))}"
          style="--c:${colorEdad(r, k)}; --k:${k}; --tam:${tamKiki(r, k)}">
          <span class="ec-num">${numRango([a, b])}</span>
          <span class="ec-anos">años</span>
          ${kikiHTML(k)}
        </button>`).join('')}
      </div>`;
}

/** Día de hoy en el formato de DIAS ('lun'…'sab'); null el domingo. */
export const HOY = [null, 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'][new Date().getDay()];

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Las fechas de esta semana (de lunes a sábado; el domingo ya muestra la semana que viene). */
export function semana() {
  const hoy = new Date();
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + (hoy.getDay() === 0 ? 1 : 1 - hoy.getDay()));
  return Object.fromEntries(Object.keys(DIAS).map((id, i) => {
    const f = new Date(lunes);
    f.setDate(lunes.getDate() + i);
    return [id, f];
  }));
}
