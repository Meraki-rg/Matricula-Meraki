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

/** Una florcita de 4 pétalos (para la carreta y la mascarada). */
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

  venado: `${sombra(15)}
    <path d="M-8.4 -9.4 C-9 -5 -8.6 -2 -9 .4 M-4.6 -8.6 L-4.2 .4 M6 -9 L5.6 .4 M9.2 -9.8 C9.6 -5 9.8 -2 10.2 .4" ${linea('#9A6A40', 2)}/>
    <g fill="#4A3A2E"><circle cx="-9" cy=".6" r=".95"/><circle cx="-4.2" cy=".6" r=".95"/><circle cx="5.6" cy=".6" r=".95"/><circle cx="10.2" cy=".6" r=".95"/></g>
    <path d="M-12.5 -13.6 C-13 -19 -6 -21.4 2 -20.6 C8 -20 11.6 -17 11 -12.6 C10.4 -8.6 4 -7.6 -2 -7.8 C-8 -8 -12.2 -9.4 -12.5 -13.6Z" fill="#C08552" ${tr(.9)}/>
    <path d="M-9.6 -9.8 C-4 -8.2 4 -8.2 9 -10.2" ${linea('#F6EBDA', 2.4)}/>
    <path d="M-8 -18.8 C-3 -20.2 3 -20.2 6.6 -19.4" ${linea('#FFFFFF', 1.4)} opacity=".45"/>
    <path d="M6.4 -18.4 C8.4 -22 9.6 -25.6 10.6 -28 L15 -26.6 C13.8 -22.6 12 -18.4 10 -15Z" fill="#C08552" ${tr(.9)}/>
    <g class="mp-a-cabeza">
      <path d="M9.2 -27.6 C10.2 -31.8 16 -32.6 18.8 -29.4 C20.8 -27.4 20.4 -25.2 17.8 -25 C15 -24.8 11.6 -24.6 9.2 -27.6Z" fill="#C98E5A" ${tr(.9)}/>
      <ellipse cx="18" cy="-26.3" rx="2" ry="1.3" fill="#F6EBDA"/>
      <circle cx="19.7" cy="-27.4" r="1" fill="${T}"/>
      <circle cx="14.4" cy="-28.8" r="1.05" fill="${T}"/><circle cx="14.75" cy="-29.15" r=".35" fill="#FFFFFF"/>
      <path d="M11.4 -30.2 C9 -32 8.2 -34 9.6 -34.6 C11.4 -34.2 12.4 -32.4 12.6 -30.8Z" fill="#C98E5A" ${tr(.8)}/>
      <path d="M10.4 -32.6 C10 -33.2 10 -33.8 10.4 -33.9" ${linea('#E8B9A0', 1)}/>
      <path d="M12.8 -31.2 C12.4 -34.6 13.4 -37 15.6 -38.6 M13 -34.4 L10.6 -36.2 M14.4 -37.2 L16.8 -37.6 M14.8 -31.2 C16 -33.8 17.8 -35 19.6 -35.4 M17.4 -34.6 L17.6 -37" ${linea('#8A6440', 1.2)}/>
    </g>
    <g class="mp-a-cola"><path d="M-12 -17 C-15.4 -19.6 -17.4 -23.6 -15.6 -25.2 C-13.2 -26 -11 -21.6 -10.6 -18Z" fill="#FFFBF2" ${tr(.8)}/><path d="M-14.6 -24.8 C-15.8 -24.4 -16 -23 -15.4 -22.2" ${linea('#C08552', 1.4)}/></g>`,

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

  boyero: `${sombra(23)}
    <path d="M-18.4 -9 L-18.8 .4 M-14.4 -8.6 L-14.2 .4 M-4 -8.6 L-4.4 .4 M.4 -9 L.8 .4" ${linea('#9A9086', 2.2)}/>
    <g fill="#4A3A2E"><circle cx="-18.8" cy=".6" r="1"/><circle cx="-14.2" cy=".6" r="1"/><circle cx="-4.4" cy=".6" r="1"/><circle cx=".8" cy=".6" r="1"/></g>
    <path d="M-20.6 -12.4 C-21 -18.6 -12 -20.6 -3 -20 C2.6 -19.6 3.8 -15 2.4 -11.4 C1 -7.8 -19.6 -7.4 -20.6 -12.4Z" fill="#EFE7DA" ${tr(.9)}/>
    <path d="M-12 -17.4 C-9 -19.4 -5.6 -18.6 -4.6 -15.8 C-6.8 -14.2 -10 -14.4 -12 -17.4Z" fill="#CDBFAA"/>
    <path d="M-16 -9.6 C-10 -8.4 -3 -8.4 1.6 -10.2" ${linea('#3A2A1E', 2)} opacity=".08"/>
    <path d="M-20.4 -15.6 C-24 -17.6 -27 -16.6 -27.4 -13.4 C-27.8 -10.4 -25.2 -8.8 -22.6 -9.6 C-21 -10.2 -20 -12 -20.4 -15.6Z" fill="#EFE7DA" ${tr(.9)}/>
    <ellipse cx="-26.6" cy="-10.6" rx="1.6" ry="1.2" fill="#E8B0A4"/>
    <circle cx="-24.4" cy="-13.8" r=".85" fill="${T}"/><circle cx="-24.15" cy="-14.05" r=".3" fill="#FFFFFF"/>
    <path d="M-24 -16.6 C-26.6 -18 -27.4 -20.4 -25.8 -21.8 M-21.2 -16.8 C-20.4 -19.4 -18.2 -20.4 -16.4 -19.6" ${linea('#F4EAD2', 1.8)}/>
    <path d="M-24 -16.6 C-26.6 -18 -27.4 -20.4 -25.8 -21.8 M-21.2 -16.8 C-20.4 -19.4 -18.2 -20.4 -16.4 -19.6" ${linea(T, .5)}/>
    <rect x="-24" y="-18.8" width="5.4" height="2.4" rx="1" fill="#8E5A35" ${tr(.7)}/>
    <g class="mp-a-boyero">
      <path d="M9.8 -7 L9.4 .2 M13.4 -7 L13.8 .2" ${linea('#4A4A5A', 2.4)}/>
      <path d="M8.4 .6 H10.6 M12.8 .6 H15" ${linea('#3A2A1E', 1.6)}/>
      <path d="M8.2 -17 C7.8 -12 8.2 -8.6 8.8 -6.6 H14.4 C15 -8.6 15.2 -12 14.8 -17 C13.2 -18.4 9.8 -18.4 8.2 -17Z" fill="#FFFDF6" ${tr(.9)}/>
      <path d="M12.2 -17.6 C13.6 -16 14.4 -12 14.4 -6.8 H14.8 C15.2 -9 15.2 -12 14.8 -17Z" ${S}/>
      <path d="M9.4 -17.6 L11.5 -14.4 L13.6 -17.6Z" fill="#D24A3C" ${tr(.6)}/>
      <circle cx="11.5" cy="-20.6" r="3" fill="#D9A070" ${tr(.8)}/>
      <circle cx="12.6" cy="-20.8" r=".5" fill="${T}"/>
      <path d="M6.4 -22 H16.6 M8.6 -22.2 C8.8 -25.4 14.2 -25.4 14.4 -22.2" fill="#EAD9A6" ${tr(.9)}/>
      <path d="M8.8 -23 H14.2" ${linea('#B98A4A', 1)}/>
      <path d="M14.6 -14 L16.6 -11" ${linea('#FFFDF6', 2)}/>
      <path d="M5 -28 L21 -3" ${linea('#8E6A48', 1.2)}/>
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
  mascarada: `${sombra(13)}
    <g class="mp-a-baila">
      <path d="M-4 -1 V.6 M4 -1 V.6" ${linea('#3A2A1E', 2)}/>
      <path d="M-10.4 -1 C-9.4 -7 -7.4 -12 -5.8 -15 H5.8 C7.4 -12 9.4 -7 10.4 -1 C4 .4 -4 .4 -10.4 -1Z" fill="#3F7FBF" ${tr(.9)}/>
      <path d="M-10 -3.4 C-4 -1.8 4 -1.8 10 -3.4" ${linea('#F2C14E', 1.4)}/>
      <g fill="#F29AB4"><circle cx="-6" cy="-6.6" r=".9"/><circle cx="0" cy="-6" r=".9"/><circle cx="6" cy="-6.6" r=".9"/><circle cx="-3" cy="-10.4" r=".8"/><circle cx="3" cy="-10.4" r=".8"/></g>
      <path d="M4 -15 C6.6 -12 8.6 -7 9.6 -2.4 L10.4 -1 C9.4 -7 7.4 -12 5.8 -15Z" ${S}/>
      <path d="M-6 -13.6 C-10 -14 -12.6 -16.6 -13.6 -19.6 M6 -13.6 C10 -14 12.6 -16.6 13.6 -19.6" ${linea('#3F7FBF', 2.6)}/>
      <circle cx="-13.8" cy="-20.2" r="1.5" fill="#F7D5B5" ${tr(.7)}/><circle cx="13.8" cy="-20.2" r="1.5" fill="#F7D5B5" ${tr(.7)}/>
      <path d="M-6.6 -14.6 Q0 -11.4 6.6 -14.6 Q0 -16.6 -6.6 -14.6Z" fill="#FFFDF6" ${tr(.7)}/>
      <circle cy="-27" r="12.4" fill="#F7D5B5" ${tr(1)}/>
      <path d="M3 -38.6 C9 -37 12.8 -32 12.2 -25 C10.6 -30 7 -33.4 3 -34Z" ${S}/>
      <path d="M-12.2 -28 C-13 -37.6 -5 -41.4 0 -39.8 C6 -41.6 13.4 -37 12.2 -28 C10 -32.8 6 -34.8 0 -34.2 C-6 -34.8 -10 -32.8 -12.2 -28Z" fill="#4A3226" ${tr(.9)}/>
      ${florcita(-7, -36.6, '#E2483A', '#F2C14E', 1.4)}${florcita(-1.4, -39.2, '#F29AB4', '#F2C14E', 1.4)}${florcita(5, -38.2, '#F2C14E', '#E2483A', 1.4)}
      <ellipse cx="-4.6" cy="-27.6" rx="2.7" ry="3.2" fill="#FFFFFF" ${tr(.7)}/><ellipse cx="4.6" cy="-27.6" rx="2.7" ry="3.2" fill="#FFFFFF" ${tr(.7)}/>
      <circle cx="-4.2" cy="-27" r="1.5" fill="${T}"/><circle cx="5" cy="-27" r="1.5" fill="${T}"/>
      <circle cx="-3.7" cy="-27.6" r=".5" fill="#FFFFFF"/><circle cx="5.5" cy="-27.6" r=".5" fill="#FFFFFF"/>
      <path d="M-7.4 -32 Q-4.6 -33.6 -2 -32 M2 -32 Q4.6 -33.6 7.4 -32" ${linea(T, 1)}/>
      <ellipse cy="-23.2" rx="1.6" ry="1.4" fill="#E99A84" ${tr(.6)}/>
      <path d="M-5.4 -19.6 Q0 -14.6 5.4 -19.6 Q0 -17.8 -5.4 -19.6Z" fill="#B23A3A" ${tr(.7)}/>
      <path d="M-2 -17.6 Q0 -16.4 2 -17.6" fill="#F29A9A"/>
      <circle cx="-8.4" cy="-21.6" r="2.2" fill="#F29A7A" opacity=".5"/><circle cx="8.4" cy="-21.6" r="2.2" fill="#F29A7A" opacity=".5"/>
      <path d="M-9 -32.6 C-8 -35 -6 -36 -4 -36.2" ${linea('#FFFFFF', 1)} opacity=".3"/>
    </g>`,

  adobe: `${sombra(22)}
    <path d="M-16 -16 H16 V1 H-16Z" fill="#FBF6EA" ${tr(.9)}/>
    <path d="M-16 -5.4 H16 V1 H-16Z" fill="#4F86B8" ${tr(.9)}/>
    <path d="M12 -16 H16 V1 H12Z" ${S}/>
    <path d="M-21 -15 L-13.4 -27 H13.4 L21 -15Z" fill="#C8603A" ${tr(1)}/>
    <path d="M-19.6 -17.4 q1.4 1.4 2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 M-17 -21.4 q1.4 1.4 2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 M-14.6 -25 q1.4 1.4 2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0 t2.8 0" ${linea('#A94B2C', .7)}/>
    <path d="M-13.4 -27 H13.4" ${linea('#FFFFFF', .9)} opacity=".4"/>
    <path d="M-17.4 -15 V1 M17.4 -15 V1" ${linea('#7A5232', 1.4)}/>
    <rect x="-3.2" y="-12.4" width="6.4" height="13.4" rx=".6" fill="#3E7E7A" ${tr(.8)}/>
    <path d="M0 -12.4 V1" ${linea(T, .5)}/>
    <circle cx="1.6" cy="-5" r=".55" fill="#F2C14E"/>
    ${[-12.6, 6.6].map((x) => `<rect x="${x}" y="-12.6" width="6" height="5.4" fill="#E8D4AE" ${tr(.7)}/><path d="M${x + 3} -12.6 V-7.2" ${linea(T, .5)}/><path d="M${x - 0.6} -7.2 H${x + 6.6}" ${linea('#7A5232', 1)}/>`).join('')}
    <path d="M-22 1 Q-21 -3.4 -19 -3.4 Q-17 -3.4 -16.6 1Z" fill="#B0603A" ${tr(.6)}/>
    ${florcita(-20.4, -5, '#E2483A', '#F2C14E', 1)}${florcita(-18, -4, '#F29AB4', '#F2C14E', .9)}`,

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
  manati: `
    <ellipse cx="0" cy="1.4" rx="23" ry="3.6" fill="#A9C9BE" opacity=".6"/>
    <path d="M-20 1.4 q3 -2 6 0 t6 0 M8 1.6 q3 -2 6 0 t6 0" ${linea('#FFFFFF', .8)} opacity=".7"/>
    <g class="mp-a-flota">
      <path d="M-14.4 -5 C-20.4 -12.6 -26 -5.4 -22.2 -1 C-20 1.4 -16 .6 -14 -2.6Z" fill="#8C979D" ${tr(.9)}/>
      <path d="M-15.4 -4 C-15.4 -12.6 2.4 -15.2 10.6 -10.4 C15.2 -7.8 15.6 -2 11.4 -.4 C3.2 2 -11.4 1.4 -15.4 -4Z" fill="#A2ACB1" ${tr(1)}/>
      <path d="M-11 -2.2 C-4 -.2 4 -.4 10 -2" ${linea('#C8D0D3', 2.4)}/>
      <path d="M-9 -10.6 C-4 -12.6 2 -12.6 6 -11.6" ${linea('#FFFFFF', 1.2)} opacity=".4"/>
      <path d="M-6 -9 q1 1 0 2 M-2 -9.6 q1 1 0 2" ${linea('#8C979D', .7)}/>
      <ellipse cx="12.4" cy="-6.6" rx="4.6" ry="3.8" fill="#B5BEC2" ${tr(.8)}/>
      <path d="M8.8 -8.8 Q9.8 -9.8 10.8 -8.8" ${linea(T, .9)}/>
      <g fill="${T}"><circle cx="14.2" cy="-6.4" r=".4"/><circle cx="15.2" cy="-7.6" r=".4"/><circle cx="13.8" cy="-5" r=".4"/><circle cx="15.4" cy="-5.6" r=".4"/></g>
      <circle cx="9.6" cy="-6.4" r="1.2" fill="#F29A9A" opacity=".45"/>
      <path d="M1.6 -5.4 C2.8 -2 1.4 1 -1.2 1.6 C-1.6 -.6 -.6 -3.6 1.6 -5.4Z" fill="#8C979D" ${tr(.8)}/>
      <circle cx="18" cy="-12" r="1.1" ${linea('#FFFFFF', .7)}/><circle cx="20" cy="-15.6" r=".7" ${linea('#FFFFFF', .6)}/>
    </g>`,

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

  puente: `
    <ellipse cy="1" rx="24" ry="3.4" fill="#9CCAC8" opacity=".7"/>
    <path d="M-24 -6 H24" ${linea(T, 2.8)}/><path d="M-24 -6 H24" ${linea('#FBF6EA', 1.4)}/>
    <path d="M-4 -6 L-1.6 -30 H1.6 L4 -6" fill="#FBF6EA" ${tr(.9)}/>
    <path d="M0 -28 L-22 -6.6 M0 -24 L-16 -6.6 M0 -20 L-10 -6.6 M0 -16 L-5 -6.6 M0 -28 L22 -6.6 M0 -24 L16 -6.6 M0 -20 L10 -6.6 M0 -16 L5 -6.6" ${linea('#8A7A6A', .55)}/>
    <path d="M-1.2 -28.4 L-.2 -8" ${linea('#FFFFFF', .7)} opacity=".7"/>
    <path d="M-16 -6 V1 M16 -6 V1" ${linea(T, 1.4)}/>`,

  windsurf: `
    <ellipse cy="1" rx="13" ry="2.6" fill="#FFFFFF" opacity=".55"/>
    <g class="mp-a-flota">
      <path d="M-11 -.4 C-6 -2 6 -2 11 -.8 C6 .8 -6 .8 -11 -.4Z" fill="#FFFBF2" ${tr(.8)}/>
      <path d="M-1 -1.2 L1.6 -24" ${linea(T, 1)}/>
      <path d="M1.6 -24 C8 -18 10.4 -10 9.4 -2.6 L-.6 -2.8Z" fill="#F2C14E" ${tr(.8)}/>
      <path d="M2.4 -18 C6 -14.6 7.6 -10 7.8 -5" ${linea('#E2483A', 2)}/>
      <path d="M1.8 -11 C4 -9 5 -6 5.2 -3" ${linea('#3F7FBF', 1.6)}/>
    </g>`,
};
