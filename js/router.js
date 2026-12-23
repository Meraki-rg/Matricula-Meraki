import { getModalidad, getSede } from './services/grupos.js';
import { reducirMovimiento } from './ui/movimiento.js';
import { revelar } from './ui/revelar.js';
import { vistaCupos } from './views/cupos.js';
import { vistaEdad, vistaEdadOk, vistaNivel, vistaNiveles } from './views/edad-dia.js';
import { vistaElegida } from './views/elegida.js';
import { vistaHorarios } from './views/horarios.js';
import { vistaInicio } from './views/inicio.js';
import { vistaMatricula } from './views/matricula.js';
import { vistaModalidades } from './views/modalidades.js';
import { vistaSedeMenu } from './views/sede-menu.js';
import { vistaSedes } from './views/sedes.js';
import { vistaUbicacion } from './views/ubicacion.js';
import { guardarSede, sedeElegida } from './services/eleccion.js';
import { CONTENIDO } from './data/contenido.js';
import { caminoActual, guardarCamino } from './views/components.js';
import { icono } from './views/icons.js';
import { telon } from './ui/telon.js';

/*
 * Rutas (hash):
 *   #inicio (o vacío)            → inicio
 *   #sedes                        → escoger sede
 *   #sede/:id                     → menú de la sede
 *   #sede/:id/ubicacion           → ubicación
 *   #sede/:id/nivel              → Competitiva: ¿es nueva o ya entrena?
 *   #sede/:id/niveles            → ya entrena: escoger su nivel (y de ahí, su horario)
 *   #sede/:id/edad[?e=]          → escoger la edad (y con ?e= confirmarla)
 *   #sede/:id/dia                → (ya no existe: lleva a los horarios, por enlaces viejos)
 *   #sede/:id/horarios[?modalidad=]
 *   #sede/:id/modalidades
 *   #sede/:id/matricula[?modalidad=] → matrícula con sede (y modalidad) preescogidas
 *   #modalidades                  → modalidades sin sede
 *   #modalidad                    → escoger la modalidad (primer paso de quien ya es parte de Meraki)
 *   #modalidad/:id                → "¡Excelente elección!": guarda la modalidad escogida y guía al siguiente paso
 *   #matricula                    → matrícula desde cero
 *   #cupos                        → vista interna de cupos
 */
const SUB_SEDE = {
  ubicacion: vistaUbicacion,
  nivel: vistaNivel,
  niveles: vistaNiveles,
  edad: vistaEdad,
  dia: vistaHorarios,
  horarios: vistaHorarios,
  modalidades: vistaModalidades,
  matricula: vistaMatricula,
};

const app = document.getElementById('app');
const volver = document.getElementById('volver');
const ctaBar = document.getElementById('ctaBar');

let actual = null;
let desmontar = null;

/*
 * Historial dentro de la app: cada pantalla guarda en history.state su número de paso, y aquí se
 * recuerda el nombre de cada paso. Así el botón de volver lleva a la pantalla donde estaba la persona
 * (con history.back(), que también reabre la hoja de una modalidad si estaba abierta), y solo cuando
 * entró directo usa la pantalla "padre".
 */
let paso = 0;
const CLAVE_PASOS = 'meraki-pasos';
const pasos = (() => {
  try { return JSON.parse(sessionStorage.getItem(CLAVE_PASOS)) ?? []; } catch { return []; }
})();
function anotarPaso(ruta, primera) {
  const st = history.state;
  if (typeof st?.paso === 'number') paso = st.paso; // volvió o avanzó por el historial
  else {
    paso = primera ? 0 : paso + 1;
    history.replaceState({ ...(st ?? {}), paso }, '');
  }
  pasos[paso] = ruta.vista.titulo(ruta.params).split(' · ')[0];
  pasos.length = paso + 1;
  try { sessionStorage.setItem(CLAVE_PASOS, JSON.stringify(pasos)); } catch { /* sin almacenamiento */ }
}
volver.addEventListener('click', (e) => {
  if (!volver.dataset.atras) return;
  e.preventDefault();
  history.back();
});

function resolver(hash = location.hash) {
  const [ruta, qs = ''] = hash.replace(/^#\/?/, '').split('?');
  const [a, b, c] = ruta.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(qs));
  const r = (vista, sede = null, modalidad = null) => ({ vista, params: { sede, modalidad, query }, clave: `${vista.id}:${sede ?? ''}:${modalidad ?? ''}` });

  if (a === 'sedes') return r(vistaSedes);
  if (a === 'sede' && getSede(b)) {
    if (!c) return r(vistaSedeMenu, b);
    if (c === 'edad' && query.e && !Number.isNaN(Number(query.e))) return r(vistaEdadOk, b);
    if (SUB_SEDE[c]) return r(SUB_SEDE[c], b);
  }
  if (a === 'modalidades') return r(vistaModalidades);
  if (a === 'modalidad' && (!b || getModalidad(b))) return r(vistaElegida, null, b ?? null);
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
  if (vista.id !== 'inicio') document.documentElement.classList.remove('arranque'); // el velo del arranque es solo de la portada
  const padre = vista.padre?.(params);
  const antes = paso > 0 && vista.id !== 'inicio' ? pasos[paso - 1] : null;
  volver.hidden = !padre && !antes;
  if (antes) {
    // a la pantalla anterior, donde estaba
    volver.dataset.atras = '1';
    volver.href = '#';
    volver.innerHTML = `${icono('izquierda')}<span>Volver</span>`;
    volver.setAttribute('aria-label', `Volver a ${antes}`);
  } else if (padre) {
    delete volver.dataset.atras;
    volver.href = padre[0];
    volver.innerHTML = `${icono('izquierda')}<span>${padre[1]}</span>`;
    volver.setAttribute('aria-label', `Volver a ${padre[1]}`);
  }
  // el botón de arriba: Menú de la sede (la de esta pantalla o la última que visitó). No lleva a matricular:
  // la página va guiando para escoger modalidad, sede y horario antes de llegar a la matrícula.
  if (params.sede) guardarSede(params.sede);
  const sede = params.sede ?? sedeElegida();
  const B = CONTENIDO.barra;
  const ver = menuVisible(vista, sede);
  ctaBar.hidden = !ver;
  ctaBar.href = sede ? `#sede/${sede}` : '#sedes';
  ctaBar.innerHTML = `${icono('menu')}<span>${B.menu}</span>`;
  if (sede) ctaBar.setAttribute('aria-label', B.aria.replace('{sede}', getSede(sede).nombre));
  if (ver && !menuYaDesbloqueado()) {
    desbloquearMenu();
    festejarMenu();
  }
}

/*
 * El botón Menú se gana: quien entra por "Ya soy parte del equipo" lo desbloquea apenas escoge su sede;
 * quien entra por "Es mi primera vez" (o por cualquier otro lado), al llegar a los horarios. Antes de eso no se muestra. La primera
 * vez que se desbloquea (en cada camino) sale grandote al centro de la pantalla, se encoge hasta su
 * lugar arriba a la derecha y rebota.
 */
const claveMenu = () => `meraki-menu-${caminoActual() || 'ninguno'}`;
const menuYaDesbloqueado = () => {
  try { return sessionStorage.getItem(claveMenu()) === '1'; } catch { return true; }
};
const desbloquearMenu = () => {
  try { sessionStorage.setItem(claveMenu(), '1'); } catch { /* sin almacenamiento */ }
};

function menuVisible(vista, sede) {
  if (!sede || vista.id === 'sede' || vista.id === 'matricula') return false;
  if (vista.id === 'horarios') return true; // en Horarios se desbloquea siempre (Recreativa o Competitiva, venga por donde venga)
  const camino = caminoActual();
  if (camino === 'equipo') return true;
  return menuYaDesbloqueado();
}

let festejo = null;
function festejarMenu() {
  const B = CONTENIDO.barra;
  festejo?.remove();
  // dejamos que la pantalla nueva entre primero
  setTimeout(() => {
    if (ctaBar.hidden) return;
    if (reducirMovimiento()) {
      ctaBar.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 400 });
      return;
    }
    const r = ctaBar.getBoundingClientRect();
    const capa = document.createElement('div');
    capa.className = 'menu-festejo';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = `
      <div class="mf-fondo"></div>
      <div class="mf-texto"><b>${B.desbloqueo}</b><span>${B.desbloqueoTexto}</span><small>${B.desbloqueoSeguir}</small></div>
      <span class="btn btn-chico bar-menu mf-boton">${icono('menu')}<span>${B.menu}</span></span>`;
    const boton = capa.querySelector('.mf-boton');
    Object.assign(boton.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.append(capa);
    festejo = capa;
    ctaBar.style.visibility = 'hidden';

    const dx = innerWidth / 2 - (r.left + r.width / 2);
    const dy = innerHeight * 0.56 - (r.top + r.height / 2);
    const S = Math.min((innerWidth * 0.72) / r.width, 4.2);
    const centro = `translate(${dx}px, ${dy}px)`;
    // se queda grandote al centro casi 4 segundos para que dé tiempo de leer (tocar la pantalla lo adelanta)
    const total = 6000;
    const anims = [
      boton.animate([
        { transform: `${centro} scale(0)`, offset: 0 },
        { transform: `${centro} scale(${S * 1.12})`, offset: 0.07, easing: 'ease-in-out' },
        { transform: `${centro} scale(${S * 0.96})`, offset: 0.1 },
        { transform: `${centro} scale(${S})`, offset: 0.12 },
        { transform: `${centro} scale(${S})`, offset: 0.8, easing: 'cubic-bezier(.6, 0, .3, 1)' },
        { transform: 'translate(0, 0) scale(1)', offset: 1 },
      ], { duration: total, fill: 'forwards' }),
      capa.querySelector('.mf-fondo').animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
        { duration: total, fill: 'forwards' }),
      capa.querySelector('.mf-texto').animate(
        [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 0, offset: 0.06 }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, offset: 0.77 }, { opacity: 0, transform: 'translateY(-10px)', offset: 0.83 }, { opacity: 0 }],
        { duration: total, fill: 'forwards' }),
    ];
    // tocar en cualquier lado: pasa de una a cuando se encoge hacia su lugar
    capa.addEventListener('pointerdown', () => {
      for (const a of anims) if (a.currentTime < total * 0.77) a.currentTime = total * 0.77;
    }, { once: true });

    anims[0].finished.catch(() => {}).then(() => {
      ctaBar.style.visibility = '';
      capa.remove();
      if (festejo === capa) festejo = null;
      // al llegar a su lugar, rebota
      ctaBar.animate([
        { transform: 'translateY(0) scale(1)' },
        { transform: 'translateY(-14px) scale(1.06)', offset: 0.25 },
        { transform: 'translateY(0) scale(.96, 1.04)', offset: 0.5 },
        { transform: 'translateY(-6px) scale(1.02)', offset: 0.7 },
        { transform: 'translateY(0) scale(1)' },
      ], { duration: 700, easing: 'ease-out' });
    });
  }, 700);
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

/*
 * El telón de color no sale en cada cambio de pantalla: solo al llegar (hacia adelante) a estos
 * momentos, y nunca dos seguidos (tienen que pasar al menos 2 pantallas desde el último). Así sale
 * cada 2 o 3 pantallas: al escoger modalidad (→ Sedes), la edad (→ ¡Perfecto!), "ya entrena" (→ sus
 * niveles) y al llegar a la matrícula. En las demás, el deslizado suave de siempre.
 * Al llegar a la matrícula es distinto (modo 'hoja'): la pantalla se va para atrás, como una hoja, y la
 * jalan para arriba; debajo queda la matrícula.
 */
// a dónde → [desde dónde (null: desde cualquier pantalla), cuál]. Así no sale al devolverse.
const MOMENTOS = {
  sedes: [['elegida', 'modalidades'], 'telon'],
  'edad-ok': [['edad'], 'telon'],
  niveles: [['nivel'], 'telon'],
  matricula: [null, 'hoja'],
};
let desdeTelon = 99; // pantallas desde el último telón
function momentoTelon(antes, sig) {
  desdeTelon++;
  const m = MOMENTOS[sig.vista.id];
  if (!m || antes.vista.id === sig.vista.id || (m[0] && !m[0].includes(antes.vista.id)) || desdeTelon < 2) return false;
  desdeTelon = 0;
  return m[1];
}

/** Navegación por cambio de hash, con transición entre pantallas. */
async function navegar() {
  // lo que contestó en el inicio (?camino=nuevo|equipo): se guarda y se quita de la dirección
  const ruta0 = resolver();
  if (['nuevo', 'equipo'].includes(ruta0.params.query.camino)) {
    guardarCamino(ruta0.params.query.camino);
    const [h, qs = ''] = location.hash.split('?');
    const q = new URLSearchParams(qs);
    q.delete('camino');
    history.replaceState(history.state, '', `${h}${q.size ? `?${q}` : ''}`);
  }
  // la primera vez en Meraki no se pregunta si ya entrena en Competitiva: de la pantalla de nivel, a la edad
  if (ruta0.vista.id === 'nivel' && caminoActual() === 'nuevo') {
    history.replaceState(history.state, '', location.hash.replace('/nivel', '/edad'));
  }
  const sig = resolver();
  const primera = !actual;
  const antes = actual;
  const dir = nivel(sig) > nivel(actual) ? 'adelante' : nivel(sig) < nivel(actual) ? 'atras' : 'lado';
  const misma = actual?.clave === sig.clave;
  actual = sig;
  anotarPaso(sig, primera);

  const cambiar = () => {
    pintar(sig, { nueva: true });
    if (!misma) scrollTo({ top: 0, behavior: 'instant' });
  };

  // al volver a una modalidad abierta (?ver=) no hay transición: la hoja aparece de una
  if (primera || misma || sig.params.query.ver || reducirMovimiento()) {
    cambiar();
    if (!primera) enfocarTitulo();
    return;
  }
  const momento = momentoTelon(antes, sig);
  if (momento === 'telon') {
    // en los momentos que se lo merecen: el telón de color (ver MOMENTOS); siempre como ir hacia adelante
    await telon('adelante', cambiar);
  } else if (!document.startViewTransition) {
    cambiar();
  } else {
    document.documentElement.dataset.dir = momento === 'hoja' ? 'hoja' : dir;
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
