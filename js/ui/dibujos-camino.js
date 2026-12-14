import { img } from '../views/components.js';

/*
 * Los dibujos de cada modalidad en "Elige tu camino" (y en chiquito en el botón "Ver …" de la hoja):
 *   Competitiva → un trofeo dorado con base morada.
 *   Recreativa  → Kiki con las dos manos arriba, de cabeza como el emoji 🤸, dando la vuelta de carreta
 *                  (kiki-brazos: la de kiki-saludo con el brazo levantado copiado al otro lado).
 * Van dentro de .bola (así la entrada, el brinquito y el toque siguen igual que con las bolitas).
 */

let n = 0; // los degradados del trofeo necesitan un id distinto cada vez que se pinta

export function trofeoSVG() {
  const id = `trofeoOro${++n}`;
  return `
    <svg class="trofeo" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#E9A91B"/><stop offset=".45" stop-color="#FFD95A"/><stop offset="1" stop-color="#D58E0C"/>
        </linearGradient>
      </defs>
      <path class="tr-asa" d="M30 24C13 24 13 50 35 52M70 24C87 24 87 50 65 52" stroke="url(#${id})"/>
      <path class="tr-copa" d="M27 14H73V32C73 50 63 60 50 60C37 60 27 50 27 32Z" fill="url(#${id})"/>
      <rect class="tr-borde" x="24" y="10" width="52" height="8" rx="4"/>
      <path class="tr-estrella" d="M50 24L53.2 31.1 61 31.9 55.2 37.1 56.8 44.8 50 40.9 43.2 44.8 44.8 37.1 39 31.9 46.8 31.1Z"/>
      <path class="tr-brillo" d="M33 21C33 36 35 46 41 53"/>
      <path class="tr-tallo" d="M45 59H55L58 72H42Z" fill="url(#${id})"/>
      <rect class="tr-base" x="31" y="71" width="38" height="9" rx="2.5"/>
      <rect class="tr-pie" x="25" y="79" width="50" height="11" rx="3.5"/>
    </svg>`;
}

export const kikiRueda = () =>
  `<span class="kiki-rueda"><img src="${img('kiki-brazos')}" alt="" width="296" height="600" decoding="async"></span>`;

/** El dibujo de una modalidad. */
export const dibujoCamino = (id) => (id === 'competitiva' ? trofeoSVG() : kikiRueda());
