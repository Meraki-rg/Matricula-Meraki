/*
 * Los dibujitos del mapa de sedes: los símbolos de cada provincia, estilo ilustración de cuento.
 * Todos con la base en (0, 0) y hacia arriba en negativo, el mismo trazo sepia fino, una sombrita en
 * el suelo, un lado en sombra suave (S) y brillitos (L) para que se vean con volumen.
 * Las partes que se mueven llevan una clase (.mp-a-*) que anima css/components/mapa.css.
 */

const T = '#5A4030'; // la tinta (el trazo)
const tr = (w = 1) => `stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const linea = (color, w) => `fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const S = 'fill="#3A2A1E" opacity=".14"'; // sombra suave
const L = 'fill="#FFFFFF" opacity=".45"'; // brillito
const sombra = () => ""; // sin sombra en el suelo: el acabado de sticker (filtro mpSticker del mapa) ya los hace flotar
const p2 = (cx, cy, r, g) => `${(cx + r * Math.sin((g * Math.PI) / 180)).toFixed(2)} ${(cy - r * Math.cos((g * Math.PI) / 180)).toFixed(2)}`;

/** Una florcita de 4 pétalos (para la carreta). */
const florcita = (x, y, c = '#FFFBF2', centro = '#F2C14E', r = 1.1) => `
  <g transform="translate(${x} ${y})"><circle cx="${-r}" r="${r}" fill="${c}"/><circle cx="${r}" r="${r}" fill="${c}"/><circle cy="${-r}" r="${r}" fill="${c}"/><circle cy="${r}" r="${r}" fill="${c}"/><circle r="${(r * 0.8).toFixed(2)}" fill="${centro}"/></g>`;

/** La rueda de la carreta, pintada como en Sarchí. */
function rueda(cx, cy, R) {
  const colores = ['#D24A3C', '#3F7FBF', '#F2C14E', '#5E9A4A'];
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#6E4428" ${tr(1)}/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${R - 1.6}" fill="#F7E2A8"/>`;
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    g += `<path d="M${p2(cx, cy, 2.4, a)} L${p2(cx, cy, R - 2.2, a - 13)} A${R - 2.2} ${R - 2.2} 0 0 1 ${p2(cx, cy, R - 2.2, a + 13)} Z" fill="${colores[i % 4]}"/>`;
  }
  for (let i = 0; i < 8; i++) g += `<circle cx="${p2(cx, cy, R - 4.4, i * 45 + 22.5).split(' ')[0]}" cy="${p2(cx, cy, R - 4.4, i * 45 + 22.5).split(' ')[1]}" r=".8" fill="#FFFBF2"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${R - 1.6}" fill="none" stroke="#FFFBF2" stroke-width=".6" stroke-dasharray="1 1.5"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="3" fill="#FFFBF2" ${tr(.8)}/><circle cx="${cx}" cy="${cy}" r="1.1" fill="#D24A3C"/>`;
  return g;
}

export const DIBUJO = {
  // ── Guanacaste ──
  guanacaste: `${sombra(24)}
    <path d="M-3.4 1 C-3 -5 -2.6 -9 -2 -12 C-5 -14 -8 -16 -11 -19 L-9.2 -20.6 C-6.2 -18.2 -3.8 -16.6 -1.2 -15 L0 -19 L1.4 -15 C4 -16.6 6.4 -18.2 9.2 -20.6 L11 -19 C8 -16 5 -14 2 -12 C2.6 -9 3 -5 3.4 1Z" fill="#9A7350" ${tr(.9)}/>
    <path d="M.6 1 C.8 -5 1 -9 1.4 -12 L2 -12 C2.6 -9 3 -5 3.4 1Z" ${S}/>
    <path d="M-26 -19.4 C-29 -25 -23 -29.4 -18 -28.4 C-16 -34.4 -7 -36.4 -2 -32.8 C3 -37.2 12 -35.8 15 -30.2 C21 -32.4 28.4 -27.8 26 -21.2 C27 -19 25 -17.4 22 -18 C10 -15.6 -10 -15.6 -22 -17.6 C-25 -17.4 -27 -18 -26 -19.4Z" fill="#76984A" ${tr(.9)}/>
    <path d="M-20.5 -25.2 C-18.4 -30.4 -11 -32.4 -6 -29.8 C-2 -33.4 7 -33.4 10 -29 C15 -30.4 20.6 -28.2 21.4 -24.6 C10 -22.6 -8 -22.6 -20.5 -25.2Z" fill="#93B45F"/>
    <path d="M-22 -18 C-10 -15.8 10 -15.8 22 -18 C12 -20 -12 -20 -22 -18Z" ${S}/>
    <path d="M-13 -29.6 C-10 -31.6 -6.6 -31.6 -4.6 -30.4 M3 -31.6 C6 -32.8 9 -32 10.4 -30.6" ${linea('#FFFFFF', 1.2)} opacity=".55"/>
    <path d="M-17 -21.6 l1.2 -1.2 M-8 -20.8 l1.2 -1.2 M2 -21 l1.2 -1.2 M12 -21.4 l1.2 -1.2 M18 -22.6 l1.2 -1.2" ${linea('#5E7E36', .9)}/>`,

  marimba: `${sombra(20)}
    <path d="M-14 1 L-9 -9.6 M14 1 L9 -9.6 M-14 1 L-5 -5 M14 1 L5 -5" ${linea('#7A5232', 1.8)}/>
    ${[-12.6, -9.2, -5.8, -2.4, 1, 4.4, 7.8, 11.2].map((x, i) => `<rect x="${x}" y="-11.4" width="2.4" height="${(10.4 - i * 0.95).toFixed(1)}" rx="1.2" fill="#D3AE68" ${tr(.6)}/>`).join('')}
    ${[-12.6, -9.2, -5.8, -2.4, 1, 4.4, 7.8, 11.2].map((x, i) => `<rect x="${x + 1.5}" y="-11" width=".7" height="${(9.6 - i * 0.95).toFixed(1)}" rx=".35" ${L}/>`).join('')}
    <path d="M-19 -15.4 L19 -12.2 L18.2 -9.2 L-18.2 -12.4Z" fill="#8E5A35" ${tr(.9)}/>
    ${Array.from({ length: 9 }, (_, i) => {
      const x = -16.6 + i * 3.75;
      const base = -15.4 + ((x + 19) / 38) * 3.2;
      const h = 8.4 - i * 0.42;
      return `<rect x="${x.toFixed(2)}" y="${(base - h).toFixed(2)}" width="3.2" height="${(h + 0.8).toFixed(2)}" rx="1.1" fill="${i % 2 ? '#C98B52' : '#B47640'}" ${tr(.7)}/><path d="M${(x + 0.9).toFixed(2)} ${(base - h + 1.2).toFixed(2)} v${(h - 2.4).toFixed(2)}" ${linea('#FFFFFF', .7)} opacity=".45"/>`;
    }).join('')}
    <g class="mp-a-mazo"><path d="M-9 -30 L-4 -20" ${linea('#7A5232', 1.1)}/><circle cx="-9.6" cy="-31" r="2.2" fill="#E2483A" ${tr(.8)}/><circle cx="-10.3" cy="-31.7" r=".7" ${L}/></g>
    <g class="mp-a-mazo mp-a-mazo2"><path d="M9 -29 L5 -19.6" ${linea('#7A5232', 1.1)}/><circle cx="9.6" cy="-30" r="2.2" fill="#E2483A" ${tr(.8)}/><circle cx="8.9" cy="-30.7" r=".7" ${L}/></g>`,

  // ── Alajuela ──
  carreta: `${sombra(22)}
    <path d="M9 -9 L26 -5.6" ${linea('#7A5232', 2)}/>
    <rect x="24.6" y="-8.6" width="3" height="6" rx="1" fill="#8E5A35" ${tr(.7)}/>
    <path d="M-17 -29 V-25.6 M-8 -29 V-25.6 M2 -29 V-25.6 M11.6 -29 V-25.6" ${linea('#7A5232', 1.4)}/>
    <path d="M-18 -26 H13 L12 -12 H-17Z" fill="#D24A3C" ${tr(.9)}/>
    <path d="M-16.2 -24.2 H11.2 L10.5 -13.8 H-15.5Z" fill="none" stroke="#F2C14E" stroke-width=".9"/>
    ${florcita(-10.6, -19, '#FFFBF2', '#F2C14E', 1.15)}${florcita(-2.6, -19, '#F2C14E', '#3F7FBF', 1.15)}${florcita(5.4, -19, '#FFFBF2', '#F2C14E', 1.15)}
    <path d="M-14 -22.6 q1.4 -1.4 2.8 0 M-6 -22.6 q1.4 -1.4 2.8 0 M2 -22.6 q1.4 -1.4 2.8 0 M-14 -15.6 q1.4 1.4 2.8 0 M-6 -15.6 q1.4 1.4 2.8 0 M2 -15.6 q1.4 1.4 2.8 0" ${linea('#5E9A4A', .8)}/>
    <path d="M10.6 -26 H13 L12 -12 H9.8Z" ${S}/>
    <path d="M-19 -26.4 H14" ${linea('#7A5232', 2.2)}/>
    <g class="mp-a-rueda">${rueda(-2, -10, 11)}</g>
    <path d="M-10.6 -16.6 A11 11 0 0 1 -6 -20.2" ${linea('#FFFFFF', 1.1)} opacity=".5"/>`,

  // ── San José ──
  teatro: `${sombra(24)}
    <rect x="-22" y="-3" width="44" height="4" rx="1" fill="#E0CFAA" ${tr(.9)}/>
    <rect x="-18.6" y="-5.6" width="37.2" height="2.8" rx=".8" fill="#EBDDBE" ${tr(.8)}/>
    <path d="M-20.6 -18 L-19 -20.8 H-10.6 L-9 -18Z M9 -18 L10.6 -20.8 H19 L20.6 -18Z" fill="#93AFA4" ${tr(.8)}/>
    <rect x="-20" y="-18" width="11" height="12.4" fill="#F1E2BE" ${tr(.9)}/>
    <rect x="9" y="-18" width="11" height="12.4" fill="#F1E2BE" ${tr(.9)}/>
    ${[-17.6, -13.6, 11.4, 15.4].map((x) => `<path d="M${x} -7.6 V-12.6 Q${x + 1.3} -14.8 ${x + 2.6} -12.6 V-7.6Z" fill="#9DB7C4" ${tr(.6)}/>`).join('')}
    <rect x="-9.4" y="-22" width="18.8" height="16.4" fill="#F8EDD3" ${tr(.9)}/>
    ${[-7.8, -4.2, -.6, 3, 6.6].map((x) => `<rect x="${x}" y="-19.8" width="1.6" height="14" fill="#FFFDF6" ${tr(.55)}/><rect x="${x - 0.4}" y="-20.6" width="2.4" height="1" rx=".3" fill="#E9D7AE" ${tr(.4)}/>`).join('')}
    <path d="M-10.8 -22 L0 -29.4 L10.8 -22Z" fill="#EAD9AE" ${tr(.9)}/>
    <circle cy="-24.4" r="1.6" fill="none" ${tr(.6)}/>
    <path d="M-20 -18 H-9 M9 -18 H20" ${linea(T, 1.2)}/>
    <path d="M17 -18 H20 V-5.6 H17Z M6 -22 H9.4 V-5.6 H6Z" ${S}/>
    <g fill="#E0B04E" ${tr(.55)}>
      <circle cy="-32" r="1.8"/><path d="M-1.4 -30.4 L1.4 -30.4 L1 -29.4 L-1 -29.4Z"/><path d="M-1.8 -33 L-4.4 -34.6 M1.8 -33 L4.4 -34.6" fill="none"/>
      <circle cx="-14.8" cy="-21.6" r="1.1"/><circle cx="14.8" cy="-21.6" r="1.1"/>
    </g>`,

  chirripo: `${sombra(25)}
    <path d="M-25 1 L-14 -13 L-8 -8 L1 -20 L9 -11 L14 -15 L25 1Z" fill="#8FA070" ${tr(.9)}/>
    <path d="M-14 -13 L-10.4 -3.6 L-8 -8Z M1 -20 L4 -6 L9 -11Z M14 -15 L16 -5 L25 1Z" ${S}/>
    <path d="M-23 1 C-17 -3 -11 -2.4 -6 1 M5 1 C11 -3.4 18 -3 23 1" fill="#76904F"/>
    <path d="M-4.6 -17 L-4 -27 L-2 -31.6 L-.4 -27.4 L1.2 -33.4 L3.6 -28.6 L4.8 -30.4 L6.2 -24.4 L6.8 -16 Z" fill="#AEA399" ${tr(.9)}/>
    <path d="M-.4 -27.4 L.2 -17 L-4.6 -17 L-4 -27 Z M3.6 -28.6 L4.2 -16.4 L6.8 -16 L6.2 -24.4Z" ${S}/>
    <path d="M-3.4 -26.6 L-2.2 -30 M1.4 -31.6 L2.4 -29" ${linea('#FFFFFF', .9)} opacity=".6"/>
    <ellipse cx="-15" cy="-2" rx="5.4" ry="1.7" fill="#9CCAC8" ${tr(.6)}/>
    <path d="M-17.6 -2.2 h3" ${linea('#FFFFFF', .7)} opacity=".7"/>
    <path d="M7 -30 C8 -32 11 -32 12 -30.4 C13.6 -30.6 14.6 -29 13.6 -28 H7.4 C6 -28 5.8 -29.8 7 -30Z" fill="#FFFBF2" ${tr(.6)} opacity=".95"/>`,

  // ── Heredia ──
  // la mascarada del Diablo, la más famosa de los turnos: cabezota roja de papel maché con cachos, bigote y sonrisota,
  // sobre un cuerpito chiquito con su traje de cintas de colores
  mascarada: `${sombra(13)}
    <g class="mp-a-baila">
      <path d="M-3.6 -1.4 V.4 M3.6 -1.4 V.4" ${linea('#3A2A1E', 2.2)}/>
      <path d="M-5.4 .8 H-2.2 M2.2 .8 H5.4" ${linea('#2A1E16', 1.8)}/>
      <path d="M-8.6 -1.2 C-8 -6 -6.8 -10 -5.6 -13.2 H5.6 C6.8 -10 8 -6 8.6 -1.2 C3 .2 -3 .2 -8.6 -1.2Z" fill="#F2C14E" ${tr(.9)}/>
      <path d="M-4 -13 L-6.4 -1 M0 -13 V-.4 M4 -13 L6.4 -1" ${linea('#D24A3C', 1.5)}/>
      <path d="M-2 -13 L-3.4 -.7 M2 -13 L3.4 -.7" ${linea('#3F9A5A', 1.1)}/>
      <path d="M-8.8 -1.4 L-7.4 -3.4 L-5.8 -1 L-4.2 -3.2 L-2.6 -.8 L-1 -3 L.6 -.8 L2.2 -3 L3.8 -.8 L5.4 -3.2 L7 -1 L8.6 -3.2 L9 -1.2 C3 .4 -3 .4 -8.8 -1.4Z" fill="#3F7FBF" ${tr(.7)}/>
      <path d="M4.4 -13.2 C6 -10 7.4 -6 8 -1.6 L8.6 -1.2 C8 -6 6.8 -10 5.6 -13.2Z" ${S}/>
      <path d="M-5.4 -12 C-8.6 -11.4 -11 -9.6 -12.2 -7.4 M5.4 -12 C8.6 -11.4 11 -9.6 12.2 -7.4" ${linea('#F2C14E', 2.8)}/>
      <path d="M-5.4 -12 C-8.6 -11.4 -11 -9.6 -12.2 -7.4 M5.4 -12 C8.6 -11.4 11 -9.6 12.2 -7.4" ${linea('#D24A3C', .9)}/>
      <circle cx="-12.6" cy="-6.8" r="1.5" fill="#2A1E16"/><circle cx="12.6" cy="-6.8" r="1.5" fill="#2A1E16"/>
      <path d="M-10.6 -36.6 C-13.6 -40 -14.6 -44.6 -12.6 -48.2 C-12 -44.8 -9.6 -42.4 -6.6 -41.2Z" fill="#FFF3DC" ${tr(.9)}/>
      <path d="M10.6 -36.6 C13.6 -40 14.6 -44.6 12.6 -48.2 C12 -44.8 9.6 -42.4 6.6 -41.2Z" fill="#FFF3DC" ${tr(.9)}/>
      <path d="M-13 -27.4 C-17 -28.6 -18.4 -32.4 -17.4 -35 C-15.4 -33.4 -13.6 -32.8 -12 -32.6Z M13 -27.4 C17 -28.6 18.4 -32.4 17.4 -35 C15.4 -33.4 13.6 -32.8 12 -32.6Z" fill="#D8392E" ${tr(.8)}/>
      <path d="M-13.4 -27 C-14.4 -35 -9.6 -41.6 0 -41.6 C9.6 -41.6 14.4 -35 13.4 -27 C12.8 -20.4 8 -14 0 -14 C-8 -14 -12.8 -20.4 -13.4 -27Z" fill="#E2483A" ${tr(1)}/>
      <path d="M5 -40.6 C11 -38.6 14.4 -33 13.4 -27 C12.8 -20.4 8 -14 0 -14 C6 -16 10 -21 10.6 -27 C11 -32.6 8.8 -37.6 5 -40.6Z" ${S}/>
      <path d="M-9.6 -36.4 C-8 -38.8 -5.4 -40 -2.6 -40.2" ${linea('#FFFFFF', 1.2)} opacity=".4"/>
      <path d="M-9.6 -33.4 L-2 -31 M9.6 -33.4 L2 -31" ${linea('#2A1E16', 2)}/>
      <ellipse cx="-4.8" cy="-28.4" rx="3" ry="3.3" fill="#FFFFFF" ${tr(.7)}/><ellipse cx="4.8" cy="-28.4" rx="3" ry="3.3" fill="#FFFFFF" ${tr(.7)}/>
      <circle cx="-4.2" cy="-28" r="1.6" fill="${T}"/><circle cx="5.4" cy="-28" r="1.6" fill="${T}"/>
      <circle cx="-3.7" cy="-28.6" r=".55" fill="#FFFFFF"/><circle cx="5.9" cy="-28.6" r=".55" fill="#FFFFFF"/>
      <path d="M0 -26.4 C-1.8 -26.4 -2.4 -23.6 0 -23 C2.4 -23.6 1.8 -26.4 0 -26.4Z" fill="#B8302A" ${tr(.6)}/>
      <path d="M-8.6 -18.6 Q0 -12.4 8.6 -18.6 Q0 -16.4 -8.6 -18.6Z" fill="#7A1E1A" ${tr(.8)}/>
      <path d="M-6.8 -17.9 L-5.8 -16.2 L-4.6 -17.4 L-3.4 -15.6 L-2.2 -17 L-1 -15.3 L0 -16.8 L1 -15.3 L2.2 -17 L3.4 -15.6 L4.6 -17.4 L5.8 -16.2 L6.8 -17.9Z" fill="#FFFDF6"/>
      <path d="M0 -22 C-3 -23.4 -6.6 -22.6 -10.6 -19.4 C-7.4 -20.2 -4 -19.6 0 -20.4 C4 -19.6 7.4 -20.2 10.6 -19.4 C6.6 -22.6 3 -23.4 0 -22Z" fill="#2A1E16"/>
      <path d="M-1.4 -14.6 L0 -11 L1.4 -14.6Z" fill="#2A1E16"/>
      <circle cx="-9.6" cy="-22.8" r="2" fill="#F7A08A" opacity=".55"/><circle cx="9.6" cy="-22.8" r="2" fill="#F7A08A" opacity=".55"/>
    </g>`,

  // ── Cartago ──
  guaria: `${sombra(11)}
    <path d="M-3 0 C-5 -5 -4 -9 -2 -11 C0 -9 0 -4 -1 0Z" fill="#8FAE62" ${tr(.7)}/>
    <path d="M-1 0 C-6 -3 -13 -5 -15 -10 C-9 -10 -4 -6 0 -1Z M1 0 C5 -4 12 -7 14 -13 C8 -12 3 -7 0 -1Z" fill="#6F9C5C" ${tr(.7)}/>
    <path d="M-12 -8.6 C-8 -8 -4 -5 -1 -1.4" ${linea('#FFFFFF', .7)} opacity=".4"/>
    <path d="M-1.6 -10 C-1 -16 1 -21 4 -24 M1.6 -16 C5 -15 8 -14.6 10 -16" ${linea('#5E8A4E', 1.1)}/>
    <g class="mp-a-flor">
      ${[[4, -26, 1], [10.6, -17, 0.72]].map(([x, y, k]) => `
      <g transform="translate(${x} ${y}) scale(${k})">
        <path d="M0 0 C-5 -7 -12 -5 -12 -1 C-11 1.4 -5 1.6 0 0Z M0 0 C5 -7 12 -5 12 -1 C11 1.4 5 1.6 0 0Z" fill="#C67ACC" ${tr(.8)}/>
        <path d="M0 0 C-2.6 -7 -1.4 -11 0 -12 C1.4 -11 2.6 -7 0 0Z" fill="#D9A2DE" ${tr(.8)}/>
        <path d="M0 0 C-6 2 -9 6 -8.4 8.4 C-5 6.6 -2.4 4 0 0Z M0 0 C6 2 9 6 8.4 8.4 C5 6.6 2.4 4 0 0Z" fill="#C67ACC" ${tr(.8)}/>
        <path d="M-7 -2.6 C-5 -3.6 -3 -3.4 -1.6 -2.2 M7 -2.6 C5 -3.6 3 -3.4 1.6 -2.2" ${linea('#FFFFFF', .8)} opacity=".5"/>
        <path d="M0 -1.6 C-3.6 .6 -4 5.4 0 7.4 C4 5.4 3.6 .6 0 -1.6Z" fill="#7A2C82" ${tr(.8)}/>
        <path d="M0 0 C-1.2 1.6 -1.2 3.4 0 4.6 C1.2 3.4 1.2 1.6 0 0Z" fill="#FFFBF2"/><circle cy="1.6" r=".7" fill="#F2C14E"/>
      </g>`).join('')}
    </g>`,

  antorcha: `${sombra(8)}
    <path d="M-2.8 1 L-4.8 -15.4 H4.8 L2.8 1Z" fill="#E0B04E" ${tr(.9)}/>
    <path d="M0 -15.4 H4.8 L2.8 1 H0Z" ${S}/>
    <path d="M-4.2 -5.6 L4.4 -8.4 M-4.5 -9.6 L4.7 -12.4" ${linea('#2F5FAF', 2.4)}/>
    <path d="M-4.3 -7.6 L4.5 -10.4" ${linea('#FFFFFF', 1.4)}/>
    <path d="M-4.36 -7.6 L4.56 -10.4" ${linea('#D24A3C', .9)}/>
    <path d="M-2.4 -14 L-1.4 -2" ${linea('#FFFFFF', .8)} opacity=".45"/>
    <path d="M-6.4 -18.6 H6.4 L5.6 -15 H-5.6Z" fill="#C9963A" ${tr(.9)}/>
    <path d="M-6.4 -18.6 H6.4" ${linea('#FFFFFF', .8)} opacity=".5"/>
    <g class="mp-a-llama">
      <path d="M0 -39 C-3.4 -33 -8.6 -28.6 -7 -22.8 C-6 -19.4 -3 -18.6 0 -18.6 C3 -18.6 6 -19.4 7 -22.8 C8 -27.6 3.2 -30.6 0 -39Z" fill="#E8603A" ${tr(.8)}/>
      <path d="M0 -34 C-2 -30 -5.6 -27 -4.6 -23 C-4 -21 -2 -20.4 0 -20.4 C2 -20.4 4 -21 4.6 -23 C5.2 -26.6 2 -28.4 0 -34Z" fill="#F5A043"/>
      <path d="M0 -28.6 C-1.2 -26.4 -2.8 -24.6 -2.2 -22.6 C-1.8 -21.6 -1 -21.4 0 -21.4 C1 -21.4 1.8 -21.6 2.2 -22.6 C2.6 -24.6 1.2 -26 0 -28.6Z" fill="#FFE28A"/>
      <circle cx="-5" cy="-34" r=".7" fill="#F5A043"/><circle cx="4.6" cy="-36.4" r=".6" fill="#F5A043"/>
    </g>`,

  // ── Limón ──
  perezoso: `
    <path d="M-19 -29 Q0 -33.4 19 -28" ${linea('#86603F', 2.6)}/>
    <path d="M-12 -30.6 C-14.4 -35.4 -10 -37.6 -8 -35.2 C-8.6 -33 -10 -31.6 -12 -30.6Z M13 -29.2 C15.6 -34 20 -33.4 20.6 -31 C18.6 -29.6 16 -29 13 -29.2Z M4 -31.6 C4.6 -35 7.6 -36 9 -34.4 C8 -33 6.4 -32 4 -31.6Z" fill="#7E9F4A" ${tr(.7)}/>
    <g class="mp-a-cuelga">
      <path d="M-6.4 -29.4 C-8.4 -21 -5.4 -15.4 -2 -13.4 M6.4 -29.2 C8.4 -21 5.4 -15.4 2 -13.4" ${linea('#9C7B5B', 3)}/>
      <path d="M-8 -30.4 L-6.4 -28.4 L-5 -30.6 M5 -30.4 L6.4 -28.4 L8 -30.2" ${linea(T, .8)}/>
      <ellipse cy="-9.6" rx="8" ry="9" fill="#A68866" ${tr(.9)}/>
      <path d="M3 -17.6 C7 -15 8.4 -9 6.6 -4 C8 -6.6 8.4 -12 6 -15.6Z" ${S}/>
      <ellipse cy="-7.6" rx="5.8" ry="4.8" fill="#EEE0C6" ${tr(.6)}/>
      <path d="M-5 -8.6 C-3.6 -10.6 -1.8 -9.8 -1.2 -7.8 M1.2 -7.8 C1.8 -9.8 3.6 -10.6 5 -8.6" ${linea('#6E5038', 2)}/>
      <circle cx="-2.8" cy="-8.4" r=".75" fill="#FFFFFF"/><circle cx="2.8" cy="-8.4" r=".75" fill="#FFFFFF"/>
      <ellipse cy="-6.2" rx="1" ry=".7" fill="${T}"/>
      <path d="M-1.4 -4.8 Q0 -3.6 1.4 -4.8" ${linea(T, .8)}/>
      <path d="M-4 -15 C-2 -16.4 2 -16.4 4 -15" ${linea('#FFFFFF', 1)} opacity=".3"/>
    </g>`,

  esferas: `
    <ellipse cy="0" rx="22" ry="4.4" fill="#8FAE62" ${tr(.6)}/>
    <ellipse cy="-.8" rx="18" ry="2.4" fill="#A6C474"/>
    <path d="M-20 -1 l-.6 -2 M-18.6 -.8 l.4 -2.2 M18 -1 l-.4 -2 M19.4 -.6 l.6 -1.8" ${linea('#6F9C5C', .8)}/>
    ${[[-4, -10.4, 9.8], [11.6, -6.2, 6], [-16, -3.8, 3.6]].map(([x, y, r]) => `
      <circle cx="${x}" cy="${y}" r="${r}" fill="#B2A99F" ${tr(.9)}/>
      <path d="M${x - r * 0.15} ${y + r} A${r} ${r} 0 0 0 ${x + r} ${y + r * 0.15} A${r * 1.15} ${r * 1.15} 0 0 1 ${x - r * 0.15} ${y + r}Z" ${S}/>
      <ellipse cx="${(x - r * 0.38).toFixed(2)}" cy="${(y - r * 0.42).toFixed(2)}" rx="${(r * 0.32).toFixed(2)}" ry="${(r * 0.2).toFixed(2)}" ${L} transform="rotate(-35 ${(x - r * 0.38).toFixed(2)} ${(y - r * 0.42).toFixed(2)})"/>`).join('')}`,

  // ── Puntarenas ──
  colibri: `
    <path d="M-9 1 C-9 -6 -10 -13 -9 -20" ${linea('#5E8A4E', 1.4)}/>
    <path d="M-8 -6 C-13 -4 -15.6 -.6 -14.6 1.4 C-11.4 .4 -9 -2.6 -8 -6Z" fill="#6F9C5C" ${tr(.7)}/>
    ${[[-20, 'M-9 -20 L-15.6 -16.4 L-9.4 -16.8Z'], [-15, 'M-9 -15 L-14.6 -11.6 L-9.2 -11.8Z'], [-10, 'M-9 -10 L-13.4 -6.8 L-9 -7Z']].map(([, d]) => `<path d="${d}" fill="#E2483A" ${tr(.8)}/>`).join('')}
    <path d="M-14 -16.6 L-10.6 -16.8 M-13 -11.8 L-10 -11.8" ${linea('#F2C14E', .9)}/>
    <g class="mp-a-vuela">
      <path d="M-8.4 -21 L1.8 -22.6" ${linea(T, .9)}/>
      <path d="M1.8 -23.4 C3.8 -26.6 8.6 -26.4 10.4 -23.2 C12 -20.2 14.2 -15.8 17.8 -13.8 L15 -12.6 L16.4 -11 C12.2 -11.8 8.8 -13.4 5.8 -16.6 C3 -17.8 1.2 -20.6 1.8 -23.4Z" fill="#3FA27E" ${tr(.9)}/>
      <path d="M2.2 -21.8 C3.6 -19.6 5.8 -18.4 8.2 -18.2 C6.4 -20 4.6 -20.8 2.2 -21.8Z" fill="#FFFBF2"/>
      <path d="M3.2 -22 C4.4 -21 6 -20.4 7.2 -20.2" ${linea('#3BB0C9', 1.2)}/>
      <path d="M5.4 -25 C7 -25.6 8.6 -25.2 9.4 -24.2" ${linea('#FFFFFF', .8)} opacity=".55"/>
      <circle cx="4.6" cy="-23.8" r=".8" fill="${T}"/><circle cx="4.85" cy="-24.05" r=".25" fill="#FFFFFF"/>
      <ellipse class="mp-a-ala" cx="9" cy="-26.4" rx="3" ry="8" fill="#BDE6D8" ${tr(.6)} opacity=".9" transform="rotate(22 9 -26.4)"/>
    </g>`,

  morpho: `
    <g class="mp-a-mariposa">
      <path d="M0 -15 C-3 -25.6 -16 -29 -17.6 -20.4 C-18.4 -14.6 -9 -12.6 0 -15Z" fill="#2F76D6" ${tr(.9)}/>
      <path d="M0 -15 C3 -25.6 16 -29 17.6 -20.4 C18.4 -14.6 9 -12.6 0 -15Z" fill="#2F76D6" ${tr(.9)}/>
      <path d="M-1.6 -16 C-4 -22 -10.6 -24.6 -13.4 -21.6 C-12 -17.6 -6 -16 -1.6 -16Z M1.6 -16 C4 -22 10.6 -24.6 13.4 -21.6 C12 -17.6 6 -16 1.6 -16Z" fill="#5AB0F2"/>
      <path d="M0 -14 C-6.6 -13 -12.6 -8.6 -10.6 -4.4 C-8 -1.8 -2 -6.4 0 -14Z M0 -14 C6.6 -13 12.6 -8.6 10.6 -4.4 C8 -1.8 2 -6.4 0 -14Z" fill="#2A68C4" ${tr(.9)}/>
      <path d="M-1.4 -13 C-5 -11.6 -8.6 -8.6 -8 -6.2 C-6 -6.6 -3 -9.4 -1.4 -13Z M1.4 -13 C5 -11.6 8.6 -8.6 8 -6.2 C6 -6.6 3 -9.4 1.4 -13Z" fill="#5AB0F2" opacity=".7"/>
      <path d="M-17.4 -19.4 C-17 -23.4 -13.6 -26.4 -9.6 -26 M17.4 -19.4 C17 -23.4 13.6 -26.4 9.6 -26 M-10.8 -4.8 C-11.6 -7.4 -10.6 -10 -8.6 -11.4 M10.8 -4.8 C11.6 -7.4 10.6 -10 8.6 -11.4" ${linea('#1F2A44', 1.8)}/>
      <g fill="#FFFBF2"><circle cx="-15.6" cy="-21.6" r=".6"/><circle cx="-13.6" cy="-24.2" r=".6"/><circle cx="15.6" cy="-21.6" r=".6"/><circle cx="13.6" cy="-24.2" r=".6"/></g>
    </g>
    <path d="M0 -4.4 V-21" ${linea('#1F2A44', 1.8)}/>
    <path d="M0 -21 C-1 -24 -3 -26 -5 -26.4 M0 -21 C1 -24 3 -26 5 -26.4" ${linea('#1F2A44', .8)}/>
    <circle cx="-5.2" cy="-26.4" r=".8" fill="#1F2A44"/><circle cx="5.2" cy="-26.4" r=".8" fill="#1F2A44"/>
    <circle cy="-21.4" r="1.6" fill="#1F2A44"/>`,

  // ── agua que todo tico reconoce ──
  tarcoles: `
    <ellipse cy="1" rx="22" ry="3.4" fill="#9CCAC8" opacity=".7"/>
    <path d="M-18 -10 H18" ${linea(T, 2.6)}/><path d="M-18 -10 H18" ${linea('#E6DCCB', 1.3)}/>
    <path d="M-15 -10 V-16 H15 V-10 M-15 -13 H15 M-7.5 -16 V-10 M0 -16 V-10 M7.5 -16 V-10 M-15 -16 L-7.5 -10 M-7.5 -16 L0 -10 M0 -16 L7.5 -10 M7.5 -16 L15 -10" ${linea('#7D8A93', .8)}/>
    <path d="M-12 -10 V1 M12 -10 V1" ${linea(T, 1.6)}/>
    <g class="mp-a-flota">
      <path d="M-14 -.6 C-10 -3.6 -3 -4.4 4 -3.8 L13 -3.2 C16 -2.8 17.6 -1.6 17.2 -.6 C13.6 .2 6 .2 -1 -.2 C-6 -.4 -10.4 0 -14 -.6Z" fill="#6E8E50" ${tr(.8)}/>
      <path d="M-8 -3.6 l1 -1.6 l1 1.4 l1.2 -1.6 l1 1.4 l1.2 -1.6 l1 1.4 l1.2 -1.4" fill="#5A7740" ${tr(.6)}/>
      <circle cx="9.6" cy="-4.8" r="1.4" fill="#86A36A" ${tr(.6)}/><circle cx="9.9" cy="-5" r=".5" fill="${T}"/>
      <path d="M12 -1.2 l.8 .6 l.8 -.6 l.8 .6 l.8 -.6" ${linea('#FFFBF2', .6)}/>
    </g>`,

};

// ── Decoraciones: una que otra cosita para que el mapa se vea de cuento (no se tocan, solo adornan) ──

/** Una palmera: tronco curvito con sus anillos, hojas que caen y cocos. (x, y) es el pie; se inclina hacia un lado. */
function palma(x, y, alto, inclina, k = 1) {
  const [tx, ty] = [x + inclina, y - alto];
  let g = `<path d="M${x} ${y} Q${x + inclina * 0.15} ${y - alto * 0.55} ${tx} ${ty}" ${linea(T, 3.6 * k)}/>`;
  g += `<path d="M${x} ${y} Q${x + inclina * 0.15} ${y - alto * 0.55} ${tx} ${ty}" ${linea('#B08458', 2.2 * k)}/>`;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    const [px, py] = [x + (inclina * 0.3 * t + inclina * 0.7 * t * t) * 1, y - alto * t];
    g += `<path d="M${(px - 1.1 * k).toFixed(2)} ${(py + 0.3).toFixed(2)} L${(px + 1.1 * k).toFixed(2)} ${(py - 0.3).toFixed(2)}" ${linea('#7A5636', 0.6)}/>`;
  }
  const hojas = [[-112, 10], [-68, 11], [-24, 8.5], [24, 8.5], [68, 11], [112, 10]];
  g += `<g class="mp-a-hojas">`;
  for (const [ang, largo] of hojas) {
    const l = largo * k;
    const punta = p2(tx, ty + l * 0.18 * Math.abs(Math.sin((ang * Math.PI) / 180)), l, ang);
    const c1 = p2(tx, ty, l * 0.62, ang - 16);
    const c2 = p2(tx, ty, l * 0.62, ang + 16);
    g += `<path d="M${tx} ${ty} Q${c1} ${punta} Q${c2} ${tx} ${ty}Z" fill="${Math.abs(ang) > 60 ? '#5E8A3E' : '#76A04A'}" ${tr(0.7)}/>`;
    g += `<path d="M${tx} ${ty} L${punta}" ${linea('#3F6A2A', 0.5)} opacity=".6"/>`;
  }
  g += `<circle cx="${tx - 1.2 * k}" cy="${ty + 1.4 * k}" r="${1.3 * k}" fill="#7A5636" ${tr(0.5)}/><circle cx="${tx + 1.1 * k}" cy="${ty + 1.6 * k}" r="${1.2 * k}" fill="#8E6440" ${tr(0.5)}/>`;
  return g + '</g>';
}

/** Una estrella de mar de cinco puntas gorditas, con puntitos. */
function estrella(color, borde) {
  let d = '';
  for (let i = 0; i < 10; i++) d += (i ? 'L' : 'M') + p2(0, 0, i % 2 ? 2.8 : 7.2, i * 36);
  let g = `<path d="${d}Z" fill="${color}" stroke="${borde}" stroke-width="1.6" stroke-linejoin="round"/>`;
  g += `<path d="${d}Z" fill="none" stroke="${T}" stroke-width=".7" stroke-linejoin="round" opacity=".55"/>`;
  for (let i = 0; i < 5; i++) {
    const [a, b] = p2(0, 0, 3.6, i * 72).split(' ');
    g += `<circle cx="${a}" cy="${b}" r=".55" fill="#FFF3E0"/>`;
  }
  return g + `<circle r=".8" fill="#FFF3E0"/>`;
}

export const ADORNO = {
  // dos palmeritas sobre su montoncito de arena
  palmas: `
    <path d="M-13 1 Q-2 -4 13 1Z" fill="#F1D9A4" ${tr(0.8)}/>
    ${palma(-3, 0, 19, -5)}${palma(5, 0.4, 14, 4.5, 0.85)}`,
  // montañitas planas: una grande y una chiquita, con su cara en sombra y la cumbre clarita
  monte: `
    <path d="M-21 0 L-11 -11 L-7 -7 L1 -19 L21 0Z" fill="#8FB062" ${tr(0.9)}/>
    <path d="M1 -19 L5 -9 L3 -4 L8 0 L21 0Z M-11 -11 L-9.4 -5 L-7 -7Z" fill="#6E9446"/>
    <path d="M-21 0 L-11 -11 L-7 -7 L1 -19 L21 0Z" fill="none" ${tr(0.9)}/>
    <path d="M-2.6 -14 L1 -19 L3.2 -13.6 L1.4 -15.2 L-.4 -13.2Z" fill="#E7F0C8" ${tr(0.6)}/>
    <path d="M-13 -8.6 L-11 -11 L-9.8 -8.4" ${linea('#E7F0C8', 1)}/>
    <path d="M-17 -1.4 Q-14 -3 -11 -1.6 M6 -1.6 Q9 -3.2 12 -1.4" ${linea('#5E8A3E', 1)} opacity=".7"/>`,
  // en el mar
  estrella: `<g class="mp-a-estrella">${estrella('#F29A6A', '#FFF3E0')}</g>`,
  estrella2: `<g class="mp-a-estrella">${estrella('#F6C453', '#FFF3E0')}</g>`,
  concha: `
    <path d="M0 2 L-7.6 -5.4 Q-7 -10.6 0 -11.6 Q7 -10.6 7.6 -5.4Z" fill="#F7D3BC" stroke="#FFF3E0" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M0 2 L-7.6 -5.4 Q-7 -10.6 0 -11.6 Q7 -10.6 7.6 -5.4Z" fill="none" ${tr(0.7)} opacity=".6"/>
    <path d="M0 2 L-4.6 -9.6 M0 2 L-1.6 -11.2 M0 2 L1.6 -11.2 M0 2 L4.6 -9.6" ${linea('#E29A82', 0.8)}/>
    <path d="M-2.2 2.4 H2.2 L1.4 3.8 H-1.4Z" fill="#F2B49A" ${tr(0.6)}/>`,
};

/** Copa de nube: primero los círculos con borde de tinta, encima los mismos sin borde (así solo queda el contorno de afuera). */
const copa = (bolas, c, claro) =>
  bolas.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${T}" stroke-width="1.6"/>`).join('') +
  bolas.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('') +
  bolas.map(([x, y, r]) => `<circle cx="${(x - r * 0.18).toFixed(2)}" cy="${(y - r * 0.2).toFixed(2)}" r="${(r * 0.72).toFixed(2)}" fill="${claro}"/>`).join('');

const TRONCO = '#6B4530';
const ARBOL = {
  // copa de nube con el tronco que se abre en ramitas
  nube: (x = 0, k = 1) => `<g transform="translate(${x} 0) scale(${k})">
    <path d="M-2 0 L-1.4 -9 L-4.4 -13 L-3 -13.8 L-.6 -10.8 L-.2 -14.4 H1.2 L1.1 -10.6 L3.8 -13.2 L4.9 -12.2 L1.9 -8.8 L2.2 0Z" fill="${TRONCO}" ${tr(0.8)}/>
    ${copa([[-6, -17, 5.6], [0, -21, 6.6], [6.2, -17, 5.8], [-2.6, -14.4, 4.4], [3.6, -14, 4.4]], '#86B246', '#A2CB5C')}
  </g>`,
  // pino de juguete: tres pisos en zigzag, con su pino clarito por dentro
  pino: (x = 0, k = 1) => `<g transform="translate(${x} 0) scale(${k})">
    <rect x="-1.5" y="-5" width="3" height="5" fill="${TRONCO}" ${tr(0.8)}/>
    <path d="M0 -30 L-6 -21 H-3.6 L-9 -12.6 H-6.4 L-12 -4.4 H12 L6.4 -12.6 H9 L3.6 -21 H6Z" fill="#86B246" ${tr(1)}/>
    <path d="M0 -26.4 L-4 -20 H-2 L-6.2 -13.4 H-4.2 L-8.4 -6.8 H8.4 L4.2 -13.4 H6.2 L2 -20 H4Z" fill="#A2CB5C"/>
  </g>`,
  // árbol de ramitas: el tronco se asoma entre la copa
  ramas: (x = 0, k = 1) => `<g transform="translate(${x} 0) scale(${k})">
    ${copa([[-5, -18, 5.6], [1, -21.6, 6.2], [6, -16.4, 5.2], [-.6, -14.4, 5.6]], '#86B246', '#A2CB5C')}
    <path d="M-1.7 0 L-1 -13 H1 L1.7 0Z" fill="${TRONCO}" ${tr(0.8)}/>
    <path d="M0 -11 L-6 -18.4 M-.2 -13.6 L-1.8 -22 M.2 -12.6 L5.6 -19.4 M.4 -9.6 L5.2 -13.4 M-3.4 -15.4 L-5.8 -14.6" ${linea(TRONCO, 1.3)}/>
  </g>`,
};

/** Una matita de zacate como sticker: hojas puntiagudas, la de adelante más clarita, con sus puntitos. */
const zacate = (k = 1) => {
  const hojas = 'M-11 0 Q-12 -4 -15 -6.4 Q-9 -6 -6 -1.6 Q-8 -8 -11.4 -13 Q-5 -10.4 -3.2 -3 Q-3.6 -12 -1.4 -18.4 Q1 -11 .4 -3 Q2.4 -11 6 -15.4 Q5.2 -8 3.6 -1.6 Q7.6 -8 12.4 -10 Q9 -5 8.4 -1 Q11.4 -4.4 15 -5 Q12.6 -2.4 11.4 0Z';
  return `<g transform="scale(${k})">
    <path d="${hojas}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="${hojas}" fill="#3F7A3A" ${tr(0.8)}/>
    <path d="M-1.4 -18.4 Q-2.4 -10 -1.6 -4 M-11.4 -13 Q-7.6 -9 -6.4 -5.2 M6 -15.4 Q4.4 -9.4 3.6 -5 M12.4 -10 Q9.6 -7.4 8.6 -4" ${linea('#5FA052', 1.2)}/>
    <circle cx="-5" cy="-1.6" r=".7" fill="#2C5A2A"/><circle cx="2.6" cy="-1" r=".55" fill="#2C5A2A"/><circle cx="-1" cy="-2.6" r=".45" fill="#2C5A2A"/>
  </g>`;
};

Object.assign(ADORNO, {
  // el Arenal: cono gris alto con chorritos de lava y su nubota de humo (como la referencia)
  volcan: `
    <g class="mp-a-humo">
      ${[[-9, -33, 6], [-2, -37, 7.4], [7, -35, 6.6], [13, -30.4, 4.8], [-13.4, -29, 4.2], [-4, -29.4, 5.4], [5, -29, 5.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8A9A9E" stroke="${T}" stroke-width="1.5"/>`).join('')}
      ${[[-9, -33, 6], [-2, -37, 7.4], [7, -35, 6.6], [13, -30.4, 4.8], [-13.4, -29, 4.2], [-4, -29.4, 5.4], [5, -29, 5.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8A9A9E"/>`).join('')}
      <path d="M-12 -35.4 Q-9 -38.6 -5.4 -37 M-1.6 -40.6 Q3 -42.4 6.4 -39.4 M9.4 -33.4 Q12.4 -33 14 -31" ${linea('#A9B8BB', 1.6)}/>
    </g>
    <path d="M-17 0 Q-14.6 -5 -10.4 -7.4 Q-8 -14 -4.6 -16.6 Q-3 -21 -1.6 -24.6 H2 Q3.4 -19 5.4 -15.4 Q9.6 -9 12 -6 Q15.4 -3 17 0Z" fill="#747C7E" ${tr(1)}/>
    <path d="M2 -24.6 Q3.4 -19 5.4 -15.4 Q9.6 -9 12 -6 Q15.4 -3 17 0 H6 Q7 -6 4.6 -11 Q2.4 -16 2 -24.6Z" ${S}/>
    <path d="M-6.6 -4 Q-5.4 -9.4 -3 -12.4 M-12.4 -2 Q-10.6 -4.6 -8.6 -5.4 M3.4 -6 Q3.8 -9.4 2.6 -12" ${linea('#A3ABAD', 1.1)}/>
    <path d="M-1.4 -24 Q-2.2 -19 -4.4 -15.6 Q-6.6 -12.4 -7.4 -8.6 L-6.4 -8.8 Q-5 -12.6 -3.2 -15 Q-.8 -18.6 -.2 -24Z" fill="#E8683A" ${tr(0.5)}/>
    <path d="M.4 -24 Q.8 -20 0 -17 Q-.4 -14.6 .2 -12.6 L1 -12.8 Q.8 -15 1.4 -17.4 Q1.8 -20.6 1.4 -24Z" fill="#E8683A" ${tr(0.5)}/>
    <path d="M1.6 -23.4 Q3 -20.8 3.6 -18.4 L4.4 -18.8 Q3.8 -21.2 2.4 -23.6Z" fill="#F29A4A" ${tr(0.4)}/>`,
  // arbolitos de cuento: un pino con un árbol de nube, dos pinos, uno de ramitas con su nube chiquita
  bosque: `${ARBOL.pino(-6, 0.8)}${ARBOL.nube(6, 0.75)}`,
  pinos: `${ARBOL.pino(-5, 0.7)}${ARBOL.pino(5, 0.85)}`,
  arbol: `${ARBOL.ramas(-5, 0.8)}${ARBOL.nube(7, 0.6)}`,
  // matitas de zacate (como sticker)
  zacate: `<g class="mp-a-zacate">${zacate(0.55)}</g>`,
  // en el mar: la colita de una ballena saludando (como en Bahía Ballena)
  ballena: `
    <path d="M-13 1.4 Q-6.5 -1 0 1.4 Q6.5 3.8 13 1.4" ${linea('#FFFFFF', 1.3)} opacity=".85"/>
    <g class="mp-a-cola-ballena">
      <path d="M-1.8 1 Q-1.6 -4.6 -.9 -8 Q-6 -8.8 -10.8 -13.6 Q-5.2 -14 0 -10.6 Q5.2 -14 10.8 -13.6 Q6 -8.8 .9 -8 Q1.6 -4.6 1.8 1Z" fill="#5F819C" ${tr(0.9)}/>
      <path d="M.9 -8 Q1.6 -4.6 1.8 1 L.6 1 Q.6 -4 .2 -8.6Z M0 -10.6 Q5.2 -14 10.8 -13.6 Q6 -10.6 .9 -9.2Z" ${S}/>
      <path d="M-8.6 -12.6 Q-4.6 -12.4 -1.6 -10.4" ${linea('#FFFFFF', 0.9)} opacity=".45"/>
    </g>
    <circle cx="-12.6" cy="-13" r="1" fill="#FFFFFF"/><circle cx="12.8" cy="-14.6" r=".8" fill="#FFFFFF"/><circle cx="-14.4" cy="-9.6" r=".7" fill="#FFFFFF"/>`,
  // una tortuga nadando (vista desde arriba)
  tortuga: `
    <g class="mp-a-nada" transform="rotate(28)">
      <ellipse cx="-6" cy="-3.6" rx="4.2" ry="1.7" transform="rotate(-35 -6 -3.6)" fill="#8FB062" ${tr(0.7)}/>
      <ellipse cx="6" cy="-3.6" rx="4.2" ry="1.7" transform="rotate(35 6 -3.6)" fill="#8FB062" ${tr(0.7)}/>
      <ellipse cx="-4.2" cy="5.2" rx="2.6" ry="1.3" transform="rotate(30 -4.2 5.2)" fill="#8FB062" ${tr(0.7)}/>
      <ellipse cx="4.2" cy="5.2" rx="2.6" ry="1.3" transform="rotate(-30 4.2 5.2)" fill="#8FB062" ${tr(0.7)}/>
      <circle cy="-8.6" r="2.4" fill="#8FB062" ${tr(0.7)}/>
      <circle cx="-.9" cy="-9.4" r=".45" fill="${T}"/><circle cx=".9" cy="-9.4" r=".45" fill="${T}"/>
      <ellipse rx="5.6" ry="6.8" fill="#A0804E" ${tr(0.9)}/>
      <ellipse rx="3" ry="4" fill="#BC9A62" ${tr(0.6)}/>
      <path d="M0 -4 V-6.6 M0 4 V6.6 M-3 -1.6 L-5.2 -3 M3 -1.6 L5.2 -3 M-3 1.6 L-5.2 3 M3 1.6 L5.2 3" ${linea(T, 0.6)}/>
      <ellipse cx="-1.4" cy="-1.8" rx="1" ry="1.4" fill="#FFFFFF" opacity=".3"/>
    </g>`,
  // dos gaviotas volando
  gaviotas: `
    <g class="mp-a-vuelo"><path d="M-7 0 Q-3.6 -3.6 0 0 Q3.6 -3.6 7 0" ${linea(T, 1.3)}/></g>
    <g class="mp-a-vuelo mp-a-vuelo2"><path d="M4 -9 Q6.4 -11.4 8.8 -9 Q11.2 -11.4 13.6 -9" ${linea(T, 1.1)}/></g>`,
  // pececitos de colores
  peces: `
    <g class="mp-a-nada">
      <path d="M-9 -2 Q-4.6 -6.2 -.4 -2 Q-4.6 2.2 -9 -2Z M-.4 -2 L3 -4.6 V.6Z" fill="#F29A6A" ${tr(0.7)}/>
      <circle cx="-6.6" cy="-2.6" r=".5" fill="${T}"/>
      <path d="M2 5 Q5.6 1.8 9 5 Q5.6 8.2 2 5Z M9 5 L11.8 3 V7Z" fill="#6FA8C9" ${tr(0.7)}/>
      <circle cx="4" cy="4.6" r=".45" fill="${T}"/>
    </g>`,
});
