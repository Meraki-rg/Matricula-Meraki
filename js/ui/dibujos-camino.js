import { img } from '../views/components.js';

/*
 * Los dibujos de cada modalidad en "Elige tu camino" (y en chiquito en el botón "Ver …" de la hoja):
 *   Competitiva → un trofeo dorado con base morada: flota, le pasa un brillo por la copa y lo
 *                  rodean chispitas.
 *   Recreativa  → la cinta de la academia (el ícono que mandaron, separado en dos capas: el palito y
 *                  el listón). El palito se mece y el listón ondea desde la punta; le pasa un brillo
 *                  como de satín y lo rodean chispitas de los tres colores.
 * Al tocarlos, el trofeo gira sobre sí mismo y la cinta da una vuelta (ver historia.css).
 * Van dentro de .bola (así la entrada, el brinquito y el toque siguen igual que con las bolitas).
 */

let n = 0; // los degradados del trofeo necesitan un id distinto cada vez que se pinta

/** Una chispita de cuatro puntas centrada en (x, y), de radio r. */
const chispa = (x, y, r, clase) =>
  `<path class="${clase}" d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z"/>`;

export function trofeoSVG() {
  const id = `trofeoOro${++n}`;
  const copa = 'M27 14H73V32C73 50 63 60 50 60C37 60 27 50 27 32Z';
  return `
    <svg class="trofeo" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#E9A91B"/><stop offset=".45" stop-color="#FFD95A"/><stop offset="1" stop-color="#D58E0C"/>
        </linearGradient>
        <linearGradient id="${id}l" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="${id}c"><path d="${copa}"/><path d="M45 59H55L58 72H42Z"/></clipPath>
      </defs>
      <g class="tr-cuerpo">
        <path class="tr-asa" d="M30 24C13 24 13 50 35 52M70 24C87 24 87 50 65 52" stroke="url(#${id})"/>
        <path class="tr-copa" d="${copa}" fill="url(#${id})"/>
        <rect class="tr-borde" x="24" y="10" width="52" height="8" rx="4"/>
        <path class="tr-estrella" d="M50 24L53.2 31.1 61 31.9 55.2 37.1 56.8 44.8 50 40.9 43.2 44.8 44.8 37.1 39 31.9 46.8 31.1Z"/>
        <path class="tr-brillo" d="M33 21C33 36 35 46 41 53"/>
        <path class="tr-tallo" d="M45 59H55L58 72H42Z" fill="url(#${id})"/>
        <g clip-path="url(#${id}c)"><rect class="tr-luz" x="-6" y="0" width="22" height="80" fill="url(#${id}l)" transform="skewX(-18)"/></g>
        <rect class="tr-base" x="31" y="71" width="38" height="9" rx="2.5"/>
        <rect class="tr-pie" x="25" y="79" width="50" height="11" rx="3.5"/>
      </g>
      ${chispa(12, 16, 6, 'tr-chispa tr-chispa-1')}
      ${chispa(89, 10, 4.5, 'tr-chispa tr-chispa-2')}
      ${chispa(91, 50, 5.5, 'tr-chispa tr-chispa-3')}
    </svg>`;
}

/** La cinta: el palito y el listón (dos capas del mismo tamaño), su brillo y las chispitas. */
export const cintaIcono = () => `
  <span class="cinta-ico">
    <span class="ci-todo">
      <img class="ci-palo" src="${img('cinta-palo')}" alt="" width="493" height="560" decoding="async">
      <img class="ci-liston" src="${img('cinta-liston')}" alt="" width="493" height="560" decoding="async">
      <span class="ci-luz" style="-webkit-mask-image:url(${img('cinta-liston')});mask-image:url(${img('cinta-liston')})"></span>
    </span>
    <svg class="ci-chispas" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      ${chispa(88, 8, 6, 'ci-chispa ci-chispa-1')}
      ${chispa(6, 40, 4.5, 'ci-chispa ci-chispa-2')}
      ${chispa(94, 70, 5, 'ci-chispa ci-chispa-3')}
    </svg>
  </span>`;

/** El dibujo de una modalidad. */
export const dibujoCamino = (id) => (id === 'competitiva' ? trofeoSVG() : cintaIcono());
