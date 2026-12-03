/** Calcula la edad en años a partir de una fecha 'YYYY-MM-DD'. Devuelve null si no hay fecha. */
export function edadDe(fecha) {
  if (!fecha) return null;
  const [y, m, d] = fecha.split('-').map(Number);
  const t = new Date();
  let edad = t.getFullYear() - y;
  const mes = t.getMonth() + 1;
  if (mes < m || (mes === m && t.getDate() < d)) edad--;
  return edad;
}

/** Fecha de hoy en formato 'YYYY-MM-DD' (hora local). */
export function hoy() {
  const t = new Date();
  const mm = String(t.getMonth() + 1).padStart(2, '0');
  const dd = String(t.getDate()).padStart(2, '0');
  return `${t.getFullYear()}-${mm}-${dd}`;
}
