import { MATRICULA } from '../config/constants.js';
import { backendListo, rpc } from './supabase.js';

/*
 * Los descuentos de hoy: la promoción que la academia encendió en la administración (o null si no hay)
 * y la beca de hermanas ({ porcentaje, desde_la }; null si no se pudo consultar: ahí no se ofrece
 * matricular a otra atleta). Aquí se calcula lo que ve la familia; al enviar, la base de datos vuelve a
 * sacar la cuenta y no acepta un descuento que no exista.
 */
let vigente = null;
let hermanas = null;

export const promocion = () => vigente;
export const beca = () => hermanas;

/** Pregunta cuáles descuentos hay hoy. Devuelve true si cambió algo; sin internet, quedan los que había. */
export async function cargarPromocion() {
  if (!backendListo()) return false;
  const antes = JSON.stringify([vigente, hermanas]);
  await Promise.all([
    rpc('promocion_vigente').then((r) => { vigente = r?.[0] ?? null; }, () => {}),
    rpc('beca_vigente').then((r) => { hermanas = r?.[0] ?? null; }, () => {}),
  ]);
  return JSON.stringify([vigente, hermanas]) !== antes;
}

const parte = (monto, p, a) => (p && (p.aplica_a === a || p.aplica_a === 'ambas') ? Math.round((monto * p.porcentaje) / 100) : 0);

/** El descuento con a qué se le aplicó de verdad, o null si al final no rebajó nada. */
const usado = (p, matricula, mensualidad) => (matricula || mensualidad
  ? { ...p, aplica_a: matricula && mensualidad ? 'ambas' : matricula ? 'matricula' : 'mensualidad' } : null);

/**
 * Lo que se le rebaja a una atleta. pct: el porcentaje de la beca de hermanas (0 si no le toca); cod: el
 * código que canjeó, o null. Los descuentos no se suman: en la matrícula, y aparte en la primera
 * mensualidad, queda el que más rebaja (en un empate: promoción, beca, código). Es la misma cuenta que
 * saca la base de datos. promo y codigo son los que de verdad se usaron, o null.
 */
export function rebajas(mensual, pct = 0, cod = null, p = vigente) {
  let promoMat = parte(MATRICULA, p, 'matricula');
  let promoMens = parte(mensual, p, 'mensualidad');
  let becaMonto = Math.round((mensual * pct) / 100);
  let codMat = parte(MATRICULA, cod, 'matricula');
  let codMens = parte(mensual, cod, 'mensualidad');
  if (codMat > promoMat) promoMat = 0; else codMat = 0;
  if (becaMonto > promoMens) promoMens = 0; else becaMonto = 0;
  if (codMens > Math.max(promoMens, becaMonto)) { promoMens = 0; becaMonto = 0; } else codMens = 0;
  return {
    promo: usado(p, promoMat, promoMens), enPromo: promoMat + promoMens,
    beca: becaMonto,
    codigo: usado(cod, codMat, codMens), enCodigo: codMat + codMens,
  };
}

// ── becas y ofertas con código ──
/** Como se guarda: en mayúsculas, sin tildes y con guiones en vez de espacios («beca ana» → «BECA-ANA»). */
export const limpiarCodigo = (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().trim()
  .replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '');

/** Lo que da un código ({ codigo, nombre, porcentaje, aplica_a, quedan }), o null si no sirve. */
export const validarCodigo = async (codigo) => (await rpc('validar_codigo', { p_codigo: codigo }))?.[0] ?? null;

/** "en la matrícula", para decir a qué se le aplica. */
export const enQue = (p) => ({ matricula: 'en la matrícula', mensualidad: 'en la primera mensualidad', ambas: 'en la matrícula y en la primera mensualidad' })[p.aplica_a];
