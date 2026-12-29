/*
 * Las matrículas que se enviaron en esta visita, para la pantalla final. Quedan solo en la memoria de la
 * página: traen cédulas, salud y dirección de menores, así que nunca se guardan en el celular o la compu.
 */
const registros = [];

// las primeras versiones sí las guardaban en el navegador: si quedó alguna, se borra
try {
  Object.keys(localStorage).filter((k) => k.startsWith('meraki-matriculas')).forEach((k) => localStorage.removeItem(k));
} catch { /* sin almacenamiento */ }

export const getRegistros = () => registros;

/** Los de la última matrícula: uno, o uno por hermana si se matricularon juntas. */
export const ultimosRegistros = () => {
  const r = registros.at(-1);
  return r?.lote ? registros.filter((x) => x.lote === r.lote) : [r];
};

export function agregarRegistro(registro) {
  registros.push(registro);
}
