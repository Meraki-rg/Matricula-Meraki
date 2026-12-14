import { img } from '../views/components.js';
import { reducirMovimiento } from './movimiento.js';

/*
 * El telón entre pantallas (inspirado en un "liquid login": una ola que barre la pantalla).
 * Una ola de color de la academia cruza de lado a lado con las orillas onduladas; detrás va una
 * ola más clarita, como líquido. La pantalla cambia justo cuando la ola la tapa. En la orilla de
 * adelante viajan tres aparatos que se escogen al azar cada vez (pelota, aro, mazas, cinta, una
 * estrellita o Kiki), dando vueltas. Va por debajo de la barra de arriba y dura menos de un segundo.
 * Hacia adelante la ola va de derecha a izquierda; al volver, al revés.
 */

// [fuerte, clarito] de cada color; van rotando para que no se repita
const COLORES = [['#5E348B', '#C7B2E0'], ['#50BBB8', '#B5E3E0'], ['#8DB31F', '#D3E79A']];
const DURA = 720; // ms
// la ola mide 200 unidades de ancho (200vw) y 100 de alto (100vh): orillas onduladas de 35 de ancho
const OLA = 'M35 0C12 10 40 26 18 42C0 55 30 70 12 84C4 90 16 96 22 100H178C162 92 190 78 172 64C152 50 184 36 166 22C156 14 172 6 165 0Z';
const ELEMENTOS = {
  pelota: () => `<img src="${img('pelota')}" alt="" width="64" height="64">`,
  aro: () => `<img src="${img('aro')}" alt="" width="64" height="64">`,
  mazas: () => `<img src="${img('mazas')}" alt="" width="64" height="47">`,
  cinta: () => `<img src="${img('cinta')}" alt="" width="51" height="64">`,
  estrella: () => '<svg viewBox="0 0 24 24"><path d="M12 1.8 14.9 8.6 22.2 9.2 16.6 14 18.3 21.2 12 17.4 5.7 21.2 7.4 14 1.8 9.2 9.1 8.6Z" fill="#F2C14E" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  kiki: () => `<img src="${img('kiki-brazos')}" alt="" width="30" height="60">`,
};

let vuelta = 0;
let enCurso = null; // { anims, timer, cambiar, listo }

const azar = (lista, n) => [...lista].sort(() => Math.random() - 0.5).slice(0, n);

function capa() {
  let c = document.querySelector('.telon');
  if (!c) {
    c = document.createElement('div');
    c.className = 'telon';
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
  }
  return c;
}

/** Termina de una vez el telón que va (si se navega otra vez a la mitad). */
function cortar() {
  if (!enCurso) return;
  const { anims, timer, cambiar, listo, c } = enCurso;
  enCurso = null;
  clearTimeout(timer);
  for (const a of anims) a.cancel();
  if (cambiar) cambiar();
  c.innerHTML = '';
  listo();
}

/**
 * Cruza el telón y, cuando tapa la pantalla, llama a cambiar(). Devuelve una promesa que se cumple
 * cuando ya salió. dir: 'adelante' | 'atras' | 'lado'.
 */
export function telon(dir, cambiar) {
  cortar();
  if (reducirMovimiento()) {
    cambiar();
    return Promise.resolve();
  }
  const c = capa();
  const [fuerte, clarito] = COLORES[vuelta++ % COLORES.length];
  const cosas = azar(Object.keys(ELEMENTOS), 3);
  c.dataset.dir = dir === 'atras' ? 'atras' : 'adelante';
  c.innerHTML = `
    <div class="tl-ola tl-atras"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="${OLA}" fill="${clarito}"/></svg></div>
    <div class="tl-ola tl-frente">
      <svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="${OLA}" fill="${fuerte}"/></svg>
      ${cosas.map((k, i) => `<span class="tl-cosa tl-${k}" style="--i:${i}">${ELEMENTOS[k]()}</span>`).join('')}
    </div>`;
  const [atras, frente] = c.querySelectorAll('.tl-ola');
  const viaje = [{ translate: '100vw 0' }, { translate: '-200vw 0' }];
  const facil = 'cubic-bezier(.62, 0, .38, 1)';
  const anims = [
    // la clarita va un poquito adelante (sale antes y llega antes)
    atras.animate(viaje, { duration: DURA, easing: facil, delay: 0, fill: 'both' }),
    frente.animate(viaje, { duration: DURA, easing: facil, delay: 70, fill: 'both' }),
    // los aparatos dan vueltas (uno sí y otro no, al revés) y crecen al pasar por el centro
    ...[...c.querySelectorAll('.tl-cosa')].map((el, i) => {
      const s = i % 2 ? -1 : 1;
      return el.animate([
        { rotate: '0deg', scale: 0.6 },
        { rotate: `${s * 540}deg`, scale: 1.1, offset: 0.5 },
        { rotate: `${s * 900}deg`, scale: 0.7 },
      ], { duration: DURA, delay: 70, easing: 'ease-in-out', fill: 'both' });
    }),
  ];
  return new Promise((listo) => {
    // la pantalla cambia cuando la ola de adelante la tapa toda (a la mitad de su viaje)
    const timer = setTimeout(() => {
      if (!enCurso) return;
      enCurso.cambiar = null;
      cambiar();
    }, 70 + DURA / 2);
    enCurso = { anims, timer, cambiar, listo, c };
    anims[1].finished.then(() => {
      if (enCurso?.anims !== anims) return;
      enCurso = null;
      c.innerHTML = '';
      listo();
    }).catch(() => {});
  });
}
