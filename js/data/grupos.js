// Grupos reales por sede y modalidad (tomados de los horarios del Canva "INFO MERAKI 2026").
// Precios en colones, SIN I.V.A.
//
// Campos:
//   min / max   edades (max: 99 = "en adelante"; null = según nivel)
//   dias        días en que hay clase: 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab'
//   hora        hora de la clase (si todos los días tienen la misma)
//   tramos      [{ dias, hora }] cuando cada día tiene una hora distinta
//   o: true     se escoge uno o ambos días ("martes y/o jueves")
//   precio      mensualidad (si hay varias, la más baja)
//   precios     [[etiqueta, monto]] cuando la mensualidad depende de los días
//   cod         código del grupo para el detalle del SINPE (BG, R1…R4, N1A, N1B, N23, N4…; AD: TODO confirmar el de Adultos)
//   ingreso     false = no se matricula directo: todas inician en Nivel 1 y la entrenadora asigna el nivel
//   cupo / ocup TODO: cupos reales de cada grupo (hoy son de ejemplo)
export const GRUPOS = [
  // ── Naranjo · Recreativa ────────────────────────────────────────────────
  { id: 'nar-bg-a', cod: 'BG', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Baby gimnasia A', min: 3,  max: 5,  dias: ['lun'], hora: '4:30 – 5:30 pm',   precio: 20000, cupo: 12, ocup: 0 },
  { id: 'nar-bg-b', cod: 'BG', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Baby gimnasia B', min: 3,  max: 5,  dias: ['sab'], hora: '8:00 – 9:00 am',   precio: 20000, cupo: 12, ocup: 0 },
  { id: 'nar-r1-a', cod: 'R1', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Recreativo 1-A',  min: 6,  max: 8,  dias: ['lun'], hora: '5:30 – 6:30 pm',   precio: 16000, cupo: 12, ocup: 0 },
  { id: 'nar-r1-b', cod: 'R1', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Recreativo 1-B',  min: 6,  max: 8,  dias: ['sab'], hora: '9:00 – 10:00 am',  precio: 16000, cupo: 12, ocup: 0 },
  { id: 'nar-r2-a', cod: 'R2', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Recreativo 2-A',  min: 9,  max: 11, dias: ['lun'], hora: '6:30 – 7:30 pm',   precio: 16000, cupo: 12, ocup: 0 },
  { id: 'nar-r2-b', cod: 'R2', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Recreativo 2-B',  min: 9,  max: 11, dias: ['sab'], hora: '10:00 – 11:00 am', precio: 16000, cupo: 12, ocup: 0 },
  { id: 'nar-r3-a', cod: 'R3', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Recreativo 3-A',  min: 12, max: 99, dias: ['lun'], hora: '7:30 – 8:20 pm',   precio: 16000, cupo: 12, ocup: 0 },
  { id: 'nar-r3-b', cod: 'R3', sede: 'naranjo', modalidad: 'recreativa', nombre: 'Recreativo 3-B',  min: 12, max: 99, dias: ['sab'], hora: '11:00 am – 12:00 md', precio: 16000, cupo: 12, ocup: 0 },

  // ── Naranjo · Competitiva ───────────────────────────────────────────────
  { id: 'nar-n1-a', cod: 'N1A', sede: 'naranjo', modalidad: 'competitiva', nombre: 'Nivel 1-A', min: 5,  max: 9,  dias: ['mar', 'jue'], o: true, hora: '5:30 – 7:00 pm', precio: 22000, precios: [['1 día', 22000], ['2 días', 28000]], cupo: 12, ocup: 0 },
  { id: 'nar-n1-b', cod: 'N1B', sede: 'naranjo', modalidad: 'competitiva', nombre: 'Nivel 1-B', min: 10, max: 99, dias: ['mar', 'jue'], o: true, hora: '7:00 – 8:20 pm', precio: 22000, precios: [['1 día', 22000], ['2 días', 28000]], cupo: 12, ocup: 0 },
  { id: 'nar-n2-3', cod: 'N23', sede: 'naranjo', modalidad: 'competitiva', nombre: 'Nivel 2-3', min: null, max: null, dias: ['mie', 'vie'], hora: '6:30 – 8:20 pm', precio: 32000, ingreso: false, cupo: 12, ocup: 0 },
  { id: 'nar-n4-6', cod: 'N4', sede: 'naranjo', modalidad: 'competitiva', nombre: 'Nivel 4, 5 y 6', min: null, max: null, dias: ['mar', 'mie', 'jue', 'vie'],
    tramos: [{ dias: ['mar', 'jue'], hora: '2:30 – 5:30 pm' }, { dias: ['mie', 'vie'], hora: '2:30 – 6:30 pm' }], precio: 40000, ingreso: false, cupo: 12, ocup: 0 },

  // ── San Ramón · Recreativa ──────────────────────────────────────────────
  { id: 'sr-bg-1', cod: 'BG', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Baby gimnasia 1', min: 3,  max: 4,  dias: ['lun'], hora: '4:30 – 5:30 pm',   precio: 18000, cupo: 12, ocup: 0 },
  { id: 'sr-bg-2', cod: 'BG', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Baby gimnasia 2', min: 3,  max: 4,  dias: ['sab'], hora: '8:00 – 9:00 am',   precio: 18000, cupo: 12, ocup: 0 },
  { id: 'sr-r1',   cod: 'R1', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Recreativo 1',    min: 5,  max: 8,  dias: ['lun'], hora: '5:30 – 6:30 pm',   precio: 15000, cupo: 12, ocup: 0 },
  { id: 'sr-r2',   cod: 'R2', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Recreativo 2',    min: 9,  max: 15, dias: ['lun'], hora: '6:30 – 7:30 pm',   precio: 15000, cupo: 12, ocup: 0 },
  { id: 'sr-r3',   cod: 'R3', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Recreativo 3',    min: 5,  max: 8,  dias: ['sab'], hora: '9:00 – 10:00 am',  precio: 15000, cupo: 12, ocup: 0 },
  { id: 'sr-r4',   cod: 'R4', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Recreativo 4',    min: 9,  max: 15, dias: ['sab'], hora: '10:00 – 11:00 am', precio: 15000, cupo: 12, ocup: 0 },
  { id: 'sr-ad-1', cod: 'AD', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Adultos 1',       min: 16, max: 99, dias: ['lun'], hora: '7:30 – 8:30 pm',   precio: 18000, cupo: 12, ocup: 0 },
  { id: 'sr-ad-2', cod: 'AD', sede: 'san-ramon', modalidad: 'recreativa', nombre: 'Adultos 2',       min: 16, max: 99, dias: ['sab'], hora: '7:00 – 8:00 am',   precio: 18000, cupo: 12, ocup: 0 },

  // ── San Ramón · Competitiva ─────────────────────────────────────────────
  { id: 'sr-n1-a', cod: 'N1A', sede: 'san-ramon', modalidad: 'competitiva', nombre: 'Nivel 1-A', min: 5, max: 8,  dias: ['mar', 'sab'], o: true,
    tramos: [{ dias: ['mar'], hora: '5:30 – 7:00 pm' }, { dias: ['sab'], hora: '11:00 am – 12:30 pm' }], precio: 20000, precios: [['1 día', 20000], ['2 días', 24000]], cupo: 12, ocup: 0 },
  { id: 'sr-n1-b', cod: 'N1B', sede: 'san-ramon', modalidad: 'competitiva', nombre: 'Nivel 1-B', min: 9, max: 99, dias: ['jue', 'sab'], o: true,
    tramos: [{ dias: ['jue'], hora: '5:30 – 7:00 pm' }, { dias: ['sab'], hora: '11:00 am – 12:30 pm' }], precio: 20000, precios: [['1 día', 20000], ['2 días', 24000]], cupo: 12, ocup: 0 },
  { id: 'sr-n2-3', cod: 'N23', sede: 'san-ramon', modalidad: 'competitiva', nombre: 'Nivel 2-3', min: null, max: null, dias: ['mie', 'vie'], hora: '5:30 – 7:00 pm', precio: 28000, ingreso: false, cupo: 12, ocup: 0 },
  { id: 'sr-n4',   cod: 'N4', sede: 'san-ramon', modalidad: 'competitiva', nombre: 'Nivel 4',   min: null, max: null, dias: ['mie', 'jue', 'vie'], hora: '3:30 – 5:30 pm', precio: 32000, ingreso: false, cupo: 12, ocup: 0 },
];

/** Etiquetas de los días: [inicial, abreviatura, nombre completo]. */
export const DIAS = {
  lun: ['L', 'Lun', 'Lunes'],
  mar: ['K', 'Mar', 'Martes'],
  mie: ['M', 'Mié', 'Miércoles'],
  jue: ['J', 'Jue', 'Jueves'],
  vie: ['V', 'Vie', 'Viernes'],
  sab: ['S', 'Sáb', 'Sábado'],
};
