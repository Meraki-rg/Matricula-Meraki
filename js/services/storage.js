import { STORAGE_KEY } from '../config/constants.js';

// Persistencia de matrículas en localStorage (solo para la demo).
let registros = [];
try {
  registros = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
} catch { /* almacenamiento no disponible o corrupto */ }

const guardar = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
  } catch { /* sin espacio o modo privado */ }
};

export const getRegistros = () => registros;
export const ultimoRegistro = () => registros[registros.length - 1];

/** Los de la última matrícula: uno, o uno por hermana si se matricularon juntas. */
export const ultimosRegistros = () => {
  const r = ultimoRegistro();
  return r?.lote ? registros.filter((x) => x.lote === r.lote) : [r];
};

export function agregarRegistro(registro) {
  registros.push(registro);
  guardar();
}

export function borrarRegistros() {
  registros = [];
  guardar();
}
