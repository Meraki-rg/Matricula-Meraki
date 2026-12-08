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

/*
 * La varita de medir estatura: a la par de cada Kiki hay una regla con una barra que sube hasta su
 * cabeza (con la tablita que se apoya encima). La de la primera edad sube desde el piso; cada una de
 * las siguientes arranca donde quedó la anterior y sube hasta su Kiki, así se ve cómo va creciendo.
 * --tam-antes es el tamaño de la Kiki anterior (0 en la primera). La animación la arranca
 * medirEstaturas() cuando la columna se ve.
 */
const regla = () => `<span class="ec-regla" aria-hidden="true"><i class="ec-barra"><i class="ec-tope"></i></i></span>`;

/** Las columnas de edades (botones con data-edad). sel: la edad marcada, o null. */
export function columnasEdad(r, sel = null) {
  return `
      <div class="edades-cols">
        ${r.map(([a, b], k) => `
        <button class="edad-col" type="button" data-edad="${a}" aria-pressed="${sel === a}" aria-label="${esc(textoRango([a, b]))}"
          style="--c:${colorEdad(r, k)}; --k:${k}; --tam:${tamKiki(r, k)}; --tam-antes:${k ? tamKiki(r, k - 1) : 0}">
          <span class="ec-num">${numRango([a, b])}</span>
          <span class="ec-anos">años</span>
          ${kikiHTML(k)}
          ${regla()}
        </button>`).join('')}
      </div>`;
}

/** Los puntitos debajo de las columnas (en el cel, para saber cuál se ve al deslizar). */
export const puntosEdad = (r) => `
      <div class="edades-puntos" aria-hidden="true">${r.map((_, k) => `<i style="--c:${colorEdad(r, k)}" data-punto="${k}"></i>`).join('')}</div>`;

/**
 * Arranca la varita de cada columna cuando se ve: en compu todas se ven de una y van una tras otra
 * (cada barra sale de donde quedó la anterior); en el cel, al deslizar, mide la que va llegando. Si
 * una columna sale de la vista y vuelve, la medida se repite. También marca el puntito de la que más
 * se ve. Devuelve destruir().
 */
export function medirEstaturas(cont, { espera = 650, entre = 900 } = {}) {
  const cols = [...cont.querySelectorAll('.edad-col')];
  const puntos = [...cont.querySelectorAll('[data-punto]')];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pendientes = new Map();
  const vistos = new Map();
  let libre = 0; // cuándo puede arrancar la siguiente barra
  let primera = true;

  const marcarPunto = () => {
    let mejor = -1;
    let k = 0;
    cols.forEach((c, i) => { const v = vistos.get(c) ?? 0; if (v > mejor) { mejor = v; k = i; } });
    puntos.forEach((p, i) => p.classList.toggle('on', i === k));
  };

  const io = new IntersectionObserver((entradas) => {
    const ahora = performance.now();
    const base = primera ? espera : 120;
    primera = false;
    const nuevas = [];
    for (const e of entradas) {
      const col = e.target;
      vistos.set(col, e.intersectionRatio);
      if (e.intersectionRatio >= 0.55) {
        if (!col.classList.contains('mide') && !pendientes.has(col)) nuevas.push(col);
      } else if (e.intersectionRatio < 0.1) {
        clearTimeout(pendientes.get(col));
        pendientes.delete(col);
        col.classList.remove('mide');
      }
    }
    nuevas.sort((a, b) => cols.indexOf(a) - cols.indexOf(b));
    for (const col of nuevas) {
      const inicio = Math.max(ahora + base, libre);
      libre = inicio + entre;
      pendientes.set(col, setTimeout(() => {
        pendientes.delete(col);
        col.classList.add('mide');
      }, inicio - ahora));
    }
    marcarPunto();
  }, { threshold: [0, 0.1, 0.3, 0.55, 0.8, 1] });

  if (quieto) cols.forEach((c) => c.classList.add('mide'));
  cols.forEach((c) => io.observe(c));
  return () => {
    io.disconnect();
    pendientes.forEach(clearTimeout);
  };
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
