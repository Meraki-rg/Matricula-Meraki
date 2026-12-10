import { CONTENIDO } from '../data/contenido.js';
import { crearCinta } from '../ui/cinta.js';
import { conMouse, reducirMovimiento } from '../ui/movimiento.js';
import { crearPelotita } from '../ui/pelotita.js';
import { esc, palabras } from '../utils/format.js';
import { img } from './components.js';
import { icono } from './icons.js';

const C = CONTENIDO;
const CLAVE_PAUSA = 'meraki-animacion-pausada';

const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z"/></svg>';
// estrella grande de rayos largos y finos, con destello en cruz
const LUCERO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 0C24.8 17 31 23.2 48 24 31 24.8 24.8 31 24 48 23.2 31 17 24.8 0 24 17 23.2 23.2 17 24 0Z"/><path d="M24 14C24.4 21 27 23.6 34 24 27 24.4 24.4 27 24 34 23.6 27 21 24.4 14 24 21 23.6 23.6 21 24 14Z" transform="rotate(45 24 24)"/></svg>';

// noche estrellada: cada tipo con su tamaño y su ritmo, todas a destiempo
const CIELO = [
  { clase: 'punto', cuantas: 34, t: [4, 7], dur: [1.6, 3.4] },
  { clase: 'estrella', cuantas: 22, t: [14, 28], dur: [3, 6.5], svg: ESTRELLA },
  { clase: 'lucero', cuantas: 8, t: [32, 50], dur: [5, 9], svg: LUCERO },
];

const leer = (almacen, clave) => { try { return almacen.getItem(clave); } catch { return null; } };
const pausadoAntes = () => !!leer(localStorage, CLAVE_PAUSA);

/**
 * La intro (truco de magia) es la bienvenida: sale cada vez que se carga o recarga la página.
 * Solo no se repite al volver al inicio desde otra pantalla sin recargar, y se respeta
 * "reducir movimiento" del sistema (accesibilidad).
 */
let introHecha = false;
const tocaIntro = () => !introHecha && !reducirMovimiento();

/** Mientras dura la intro no se puede hacer nada más: sin clics, sin scroll, sin teclado. */
function bloquear(valor) {
  for (const el of document.querySelectorAll('.bar, .saltar, .hero-in, .hero-pausa')) el.inert = valor;
  document.documentElement.classList.toggle('en-intro', valor);
}

function hero(intro) {
  const i = C.inicio;
  return `
  <section class="hero ${intro ? 'intro con-intro' : ''}" data-hero aria-labelledby="hero-titulo">
    <div class="hero-fondo" aria-hidden="true"></div>
    <div class="hero-estrellas" aria-hidden="true"></div>
    <svg class="hero-cinta" aria-hidden="true" focusable="false">
      <linearGradient id="gradCinta" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#C3D86F"/>
        <stop offset=".5" stop-color="#50BBB8"/>
        <stop class="cinta-cola" offset="1"/>
      </linearGradient>
      <g class="varilla"><line class="varilla-palo"/><line class="varilla-mango"/></g>
      <path class="cinta" fill="url(#gradCinta)"/>
      <path class="cinta-brillo"/>
    </svg>

    <div class="hero-in">
      <img class="hero-logo" src="${img('logo-vertical-color')}" alt="Meraki, Academia de Gimnasia Rítmica" width="402" height="720" fetchpriority="high">
      <div class="hero-texto">
        <p class="hero-hola" aria-hidden="true">${esc(i.saludo)}</p>
        <h1 id="hero-titulo" tabindex="-1">${palabras(i.titulo)}</h1>
        <p class="hero-lead">${esc(i.texto)}</p>
        <p class="hero-pregunta" id="hero-pregunta">${esc(i.pregunta)}</p>
        <div class="hero-ctas" role="group" aria-labelledby="hero-pregunta">
          <a class="btn btn-grande" href="#modalidad?camino=equipo" data-magnet>${esc(i.ctaPrincipal)} ${icono('derecha')}</a>
          <a class="btn btn-verde" href="#modalidades?camino=nuevo">${esc(i.ctaSecundario)} ${icono('derecha')}</a>
        </div>
        ${conMouse() ? `<p class="hero-pista">${icono('mano')} <span>${esc(i.pistaMouse)}</span></p>` : ''}
      </div>
    </div>

    ${intro ? `
    <svg class="hero-velo" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="gradVelo" gradientUnits="userSpaceOnUse" cx="200" cy="380" r="640">
          <stop offset="0" stop-color="#6E43A0"/>
          <stop offset="1" stop-color="#341A52"/>
        </radialGradient>
      </defs>
      <!-- el velo: la cinta lo va recogiendo, con un margen de tul y un borde limpio color perla -->
      <path class="velo-tul" d="M-10 -10H10000V10000H-10Z" fill="url(#gradVelo)"/>
      <path class="velo-forma" d="M-10 -10H10000V10000H-10Z" fill="url(#gradVelo)"/>
      <path class="velo-halo" d=""/>
      <path class="velo-borde" d=""/>
    </svg>` : ''}

    ${conMouse() ? `
    <button class="hero-pausa" type="button" aria-pressed="false" data-pausa>
      ${icono('pausa', 'ic-pausa')}${icono('play', 'ic-play')}
      <span class="sr">Que la cinta deje de seguir el mouse</span>
    </button>` : ''}
  </section>`;
}

const entre = ([a, b]) => a + Math.random() * (b - a);

/** Noche estrellada: puntitos, estrellas y luceros que destellan a destiempo, cada vez en otro lugar. */
function sembrarEstrellas(capa) {
  const mover = (el) => {
    el.style.left = `${2 + Math.random() * 96}%`;
    el.style.top = `${2 + Math.random() * 96}%`;
  };
  for (const tipo of CIELO) {
    for (let n = 0; n < tipo.cuantas; n++) {
      const el = document.createElement('span');
      el.className = `astro ${tipo.clase}`;
      if (tipo.svg) el.innerHTML = tipo.svg;
      const dur = entre(tipo.dur);
      el.style.setProperty('--t', `${entre(tipo.t).toFixed(1)}px`);
      el.style.setProperty('--dur', `${dur.toFixed(2)}s`);
      el.style.setProperty('--del', `${(-Math.random() * dur).toFixed(2)}s`);
      el.style.setProperty('--giro', `${(Math.random() * 90 - 45).toFixed(0)}deg`);
      mover(el);
      capa.append(el);
    }
  }
  capa.addEventListener('animationiteration', (e) => {
    const el = e.target.closest('.astro');
    if (el) mover(el);
  });
}

/** De vez en cuando un brillito se enciende sobre la cinta, como escarcha. */
function escarcha(heroEl, cinta) {
  if (reducirMovimiento()) return () => {};
  const id = setInterval(() => {
    if (document.hidden) return;
    const p = cinta.puntoCinta();
    if (!p) return;
    const el = document.createElement('span');
    el.className = 'chispa en-cinta';
    el.innerHTML = Math.random() < 0.3 ? LUCERO : ESTRELLA;
    el.style.left = `${p.x * 100}%`;
    el.style.top = `${p.y * 100}%`;
    el.style.setProperty('--t', `${(10 + Math.random() * 14).toFixed(0)}px`);
    heroEl.append(el);
    el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1) rotate(45deg)', opacity: 1, offset: 0.4 },
        { transform: 'translate(-50%, -50%) scale(0) rotate(90deg)', opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'ease-in-out' },
    ).onfinish = () => el.remove();
  }, 420);
  return () => clearInterval(id);
}

/** ¡Tarán! Destello de estrellas: al terminar el truco sale de la tarjeta; durante la intro, de donde se toque. */
function estallido(heroEl, punto) {
  if (reducirMovimiento()) return;
  const r = heroEl.getBoundingClientRect();
  let x0;
  let y0;
  let radio;
  let total;
  if (punto) {
    x0 = punto.x - r.left;
    y0 = punto.y - r.top;
    radio = 70;
    total = 9;
  } else {
    const c = heroEl.querySelector('.hero-texto').getBoundingClientRect();
    x0 = c.left - r.left + c.width / 2;
    y0 = c.top - r.top + c.height / 2;
    radio = Math.max(c.width, c.height) * 0.6;
    total = 18;
  }
  for (let n = 0; n < total; n++) {
    const el = document.createElement('span');
    el.className = 'chispa';
    el.innerHTML = ESTRELLA;
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    el.style.setProperty('--t', `${(10 + Math.random() * 14).toFixed(0)}px`);
    heroEl.append(el);
    const ang = (n / total) * Math.PI * 2 + Math.random() * 0.3;
    const d = radio * (0.7 + Math.random() * 0.55);
    const dx = Math.cos(ang) * d;
    const dy = Math.sin(ang) * d * 0.85;
    el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(90deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy * 1.15}px)) scale(.2) rotate(180deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' },
    ).onfinish = () => el.remove();
  }
}

export const vistaInicio = {
  id: 'inicio',
  nivel: 0,
  titulo: () => 'Meraki · Academia de Gimnasia Rítmica',
  html: () => `<div class="inicio">${hero(tocaIntro())}</div>`,

  montar(root) {
    const heroEl = root.querySelector('[data-hero]');
    const limpiar = [];
    const intro = heroEl.classList.contains('intro');
    let enIntro = intro;
    if (intro) {
      introHecha = true;
      scrollTo(0, 0);
      bloquear(true);
      limpiar.push(() => bloquear(false));
      // tocar durante el truco no lo salta: suelta estrellitas donde se toca
      heroEl.addEventListener('pointerdown', (e) => {
        if (enIntro) estallido(heroEl, { x: e.clientX, y: e.clientY });
      });
    }

    sembrarEstrellas(heroEl.querySelector('.hero-estrellas'));

    // la pelotita que salta sobre los botones (entra cuando termina la bienvenida)
    const pelota = crearPelotita(heroEl.querySelector('.hero-ctas'));
    let tPelota = 0;
    limpiar.push(() => { clearTimeout(tPelota); pelota.destruir(); });

    // la intro espera a que carguen las fuentes y el logo (máximo 0,8 s): así no arranca a tirones
    const logo = heroEl.querySelector('.hero-logo');
    const listo = Promise.race([
      Promise.all([document.fonts?.ready, logo.decode?.().catch(() => {})]),
      new Promise((r) => { setTimeout(r, 800); }),
    ]);

    const cinta = crearCinta(heroEl, {
      intro,
      listo,
      alTerminarIntro() {
        enIntro = false;
        estallido(heroEl);
        heroEl.classList.add('fin-intro'); // el velo se desvanece
        setTimeout(() => {
          heroEl.classList.remove('intro', 'fin-intro');
          bloquear(false);
          if (pausadoAntes()) pausar(true); // la pausa guardada se aplica después de la bienvenida
          tPelota = setTimeout(() => pelota.iniciar(), 350);
        }, 520);
      },
    });
    limpiar.push(() => cinta.destruir());
    limpiar.push(escarcha(heroEl, cinta));

    // pausa (solo con mouse): la cinta deja de seguir al mouse, vuelve despacito a su marco y lo
    // sigue recorriendo; se recuerda entre visitas
    const btnPausa = heroEl.querySelector('[data-pausa]');
    const pausar = (valor) => {
      if (!btnPausa) return;
      heroEl.classList.toggle('pausado', valor);
      btnPausa.setAttribute('aria-pressed', String(valor));
      btnPausa.querySelector('.sr').textContent = valor ? 'Que la cinta vuelva a seguir el mouse' : 'Que la cinta deje de seguir el mouse';
      cinta.pausar(valor);
      try { localStorage.setItem(CLAVE_PAUSA, valor ? '1' : ''); } catch { /* sin storage */ }
    };
    if (pausadoAntes() && !intro) pausar(true); // con intro, la pausa espera a que termine la bienvenida
    if (!intro) tPelota = setTimeout(() => pelota.iniciar(), 1300); // después de que entran los botones
    btnPausa?.addEventListener('click', () => pausar(btnPausa.getAttribute('aria-pressed') !== 'true'));
    if (btnPausa && reducirMovimiento()) btnPausa.hidden = true;

    // la barra superior aparece cuando el hero sale de la pantalla
    document.body.classList.add('hero-visible');
    const io = new IntersectionObserver(([e]) => document.body.classList.toggle('hero-visible', e.isIntersecting), {
      rootMargin: '-35% 0px 0px 0px',
    });
    io.observe(heroEl);
    // ya está el velo de verdad: se quita el del arranque (el de index.html, que tapaba mientras cargaba)
    document.documentElement.classList.remove('arranque');
    limpiar.push(() => { io.disconnect(); document.body.classList.remove('hero-visible'); });

    return () => limpiar.forEach((f) => f());
  },
};
