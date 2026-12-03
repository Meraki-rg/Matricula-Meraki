// Estado del asistente de matrícula.
const inicial = () => ({ paso: 0, sede: null, nac: '', grupo: null, datos: {} });

export const state = inicial();

export function resetState() {
  Object.assign(state, inicial());
}
