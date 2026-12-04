import { getSede } from './services/grupos.js';
import { reducirMovimiento } from './ui/movimiento.js';
import { revelar } from './ui/revelar.js';
import { vistaCupos } from './views/cupos.js';
import { vistaHorarios } from './views/horarios.js';
import { vistaInicio } from './views/inicio.js';
import { vistaMatricula } from './views/matricula.js';
import { vistaModalidades } from './views/modalidades.js';
import { vistaSedeMenu } from './views/sede-menu.js';
import { vistaSedes } from './views/sedes.js';
import { vistaUbicacion } from './views/ubicacion.js';
import { icono } from './views/icons.js';

/*
 * Rutas (hash):
 *   #inicio (o vacío)            → inicio
 *   #sedes                        → escoger sede
 *   #sede/:id                     → menú de la sede
 *   #sede/:id/ubicacion           → ubicación
 *   #sede/:id/horarios[?modalidad=]
 *   #sede/:id/modalidades
 *   #sede/:id/matricula[?modalidad=] → matrícula con sede (y modalidad) preescogidas
 *   #modalidades                  → modalidades sin sede
 *   #matricula                    → matrícula desde cero
 *   #cupos                        → vista interna de cupos
 */
const SUB_SEDE = {
  ubicacion: vistaUbicacion,
  horarios: vistaHorarios,
  modalidades: vistaModalidades,
  matricula: vistaMatricula,
};

const app = document.getElementById('app');
const volver = document.getElementById('volver');
const ctaBar = document.getElementById('ctaBar');

let actual = null;
let desmontar = null;

function resolver(hash = location.hash) {
  const [ruta, qs = ''] = hash.replace(/^#\/?/, '').split('?');
  const [a, b, c] = ruta.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(qs));
  const r = (vista, sede = null) => ({ vista, params: { sede, query }, clave: `${vista.id}:${sede ?? ''}` });

  if (a === 'sedes') return r(vistaSedes);
  if (a === 'sede' && getSede(b)) {
    if (!c) return r(vistaSedeMenu, b);
    if (SUB_SEDE[c]) return r(SUB_SEDE[c], b);
  }
  if (a === 'modalidades') return r(vistaModalidades);
  if (a === 'matricula') return r(vistaMatricula);
  if (a === 'cupos') return r(vistaCupos);
  return r(vistaInicio);
}

const nivel = (ruta) => {
  if (!ruta) return 0;
  const n = ruta.vista.nivel;
  return typeof n === 'function' ? n(ruta.params) : n;
};

function actualizarBarra(ruta) {
  const { vista, params } = ruta;
  document.body.dataset.vista = vista.id;
  const padre = vista.padre?.(params);
  volver.hidden = !padre;
  if (padre) {
    volver.href = padre[0];
    volver.innerHTML = `${icono('izquierda')}<span>${padre[1]}</span>`;
    volver.setAttribute('aria-label', `Volver a ${padre[1]}`);
  }
  ctaBar.hidden = vista.id === 'matricula';
  ctaBar.href = params.sede ? `#sede/${params.sede}/matricula` : '#sedes';
}

/** Pinta una ruta en #app. */
function pintar(ruta, { nueva }) {
  desmontar?.();
  desmontar = null;
  if (nueva) ruta.vista.entrar?.(ruta.params);
  app.innerHTML = ruta.vista.html(ruta.params);
  document.title = ruta.vista.titulo(ruta.params);
  actualizarBarra(ruta);
  desmontar = ruta.vista.montar?.(app, ruta.params) ?? null;
  revelar(app);
}

/** Lleva el foco al título (para lectores de pantalla) sin mover el scroll. */
function enfocarTitulo() {
  app.querySelector('h1[tabindex], h2[tabindex]')?.focus({ preventScroll: true });
}

/** Navegación por cambio de hash, con transición entre pantallas. */
async function navegar() {
  const sig = resolver();
  const primera = !actual;
  const dir = nivel(sig) > nivel(actual) ? 'adelante' : nivel(sig) < nivel(actual) ? 'atras' : 'lado';
  const misma = actual?.clave === sig.clave;
  actual = sig;

  const cambiar = () => {
    pintar(sig, { nueva: true });
    if (!misma) scrollTo({ top: 0, behavior: 'instant' });
  };

  if (primera || misma || !document.startViewTransition || reducirMovimiento()) {
    cambiar();
  } else {
    document.documentElement.dataset.dir = dir;
    const vt = document.startViewTransition(cambiar);
    vt.ready.catch(() => {});
    vt.updateCallbackDone.catch(() => {});
    await vt.finished.catch(() => {});
  }
  if (!primera) enfocarTitulo();
}

/**
 * Vuelve a pintar la pantalla actual (usado por la matrícula y los cupos).
 * enfocar: selector del elemento que debe quedar con el foco; por defecto el título del paso,
 * y si es un cambio de paso, sube hasta la tarjeta cuando quedó arriba de la pantalla.
 */
export function render({ enfocar } = {}) {
  if (!actual) return navegar();
  pintar(actual, { nueva: false });
  if (enfocar) {
    app.querySelector(enfocar)?.focus({ preventScroll: true });
    return;
  }
  const card = app.querySelector('.card-matricula');
  if (card && card.getBoundingClientRect().top < 0) {
    card.scrollIntoView({ behavior: reducirMovimiento() ? 'auto' : 'smooth', block: 'start' });
  }
  app.querySelector('.paso h2[tabindex]')?.focus({ preventScroll: true });
}

export function initRouter() {
  addEventListener('hashchange', navegar);
  navegar();
}
