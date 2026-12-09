// Íconos de línea (24×24, heredan el color del texto).
const P = {
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.6"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path class="ic-aguja" d="M12 7.5V12l3 2"/>',
  aparatos: '<circle cx="8" cy="15" r="4.5"/><path d="M14 4c4 1 6 4 5 7s-5 3-5 7"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  derecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  izquierda: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  cambiar: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  sonrisa: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  meta: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  aplauso: '<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V10M10 9V5a1.5 1.5 0 0 1 3 0v5M13 9.5V7a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6 7-2.5 0-4-1.5-5.5-4L3 13a1.5 1.5 0 0 1 2.5-1.6L7 13.5"/><path d="M18 3.5l1-1.5M20.5 6l1.5-.5"/>',
  trofeo: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  mapa: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4ZM9 4v14M15 6v14"/>',
  auto: '<path d="M5 16V12l2-5h10l2 5v4M3.5 16h17M7 19.5a1.5 1.5 0 1 0 0-3M17 19.5a1.5 1.5 0 1 0 0-3"/><path d="M8 12h8"/>',
  whatsapp: '<path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.4 19L4 20Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.2-2.2l.8-1-1-2L9.5 8"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  facebook: '<path d="M14 21v-7.5h2.5l.5-3h-3V8.8c0-.9.4-1.5 1.6-1.5H17V4.6A16 16 0 0 0 14.8 4.5c-2.3 0-3.8 1.4-3.8 3.9v2.1H8.5v3H11V21"/>',
  menu: '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  pausa: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M8 5.5v13l10-6.5-10-6.5Z"/>',
  mano: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v3.5c0 3.5-2.5 6-6 6-2.6 0-4.2-1.4-5.6-3.8L4.5 14a1.6 1.6 0 0 1 2.7-1.7L9 14.5"/>',
  usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.5-3.5 3-5.5 6-5.5s5.5 2 6 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.7.7 2.8 2.5 3 5.2"/>',
  // los de los pasos de la matrícula
  correo: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
  libro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM4 20.5A2.5 2.5 0 0 0 6.5 23H19v-5M8 7.5h7M8 11h5"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4.2 3.7-6.5 7.5-6.5s6.7 2.3 7.5 6.5"/>',
  estrella: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>',
  casa: '<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
  camara: '<path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.5Z"/><circle cx="12" cy="13" r="3.5"/>',
  plata: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
  bandera: '<path d="M5 21V4M5 4.5c3-1.5 5 1.5 8 0s4.5-1 6 0v8.5c-1.5-1-3-1.5-6 0s-5-1.5-8 0"/>',
};

export const icono = (nombre, clase = '') =>
  `<svg class="ic ${clase}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[nombre] ?? ''}</svg>`;
