import { CAPAS_CINTA, cintaDelTitulo, maza } from './ficha-modalidad.js';
import { reducirMovimiento } from './movimiento.js';

/*
 * Los aparatos que se mueven en «¿Ya entrena en competitiva?» de la matrícula:
 *   nueva      → dos mazas moradas que cada 3 segundos lanzan hacia arriba.
 *   ya entrena → la misma cinta de las hojas de Modalidades, con un recorrido más corto: entra, envuelve la card
 *                una vez, da una vueltita entre el texto y se va; al ratito vuelve a salir (cintaDelTitulo, en js/ui/ficha-modalidad.js).
 * Aquí está el dibujo de cada uno y animarAparatos(), que mueve los que haya en la pantalla. Con
 * movimiento reducido las mazas quedan quietas y la cinta no sale.
 */

// ── Ajustes fáciles ─────────────────────────────────────────────────────────
// Las mazas, en segundos: cada cuánto las lanzan, cuánto dura el vuelo y cuánto después sale la segunda; y las vueltas que dan
const MAZAS = { cada: 3, vuelo: 1, segunda: 0.16, vueltas: 1 };
// La cinta: cuántos segundos descansa antes de volver a salir
const DESCANSO_CINTA = 2;
// Su recorrido, más corto que el de las hojas: una vuelta a la card, una vueltita entre el texto y se va (sin el infinito)
const RUTINA_CINTA = { envolver: 1.5, texto: 1.5, infinito: 0, enlace: 0.5, vueltas: 1, ancho: 0.42, largo: 0.75 };

export const mazasCard = () => `
  <span class="opt-mazas" data-aparato="mazas" aria-hidden="true">${maza()}${maza()}</span>`;

/** Envuelve una card (un botón .opt) con la cinta; contenido(capas) la pinta con las capas que van por dentro. */
export const conCinta = (contenido) => `
  <div class="opt-con-cinta" data-aparato="cinta">${CAPAS_CINTA.atras}${contenido(CAPAS_CINTA.adelante + CAPAS_CINTA.encima)}</div>`;

function mazas(caja) {
  const lista = [...caja.querySelectorAll('.maza')];
  let t = MAZAS.cada - 0.7; // el primer tiro, apenas entra la pantalla
  return (dt) => {
    t += dt;
    const largo = lista[0].clientHeight;
    const abajo = caja.clientHeight - largo * 0.5 - 14;
    const sube = abajo - largo * 0.5 - 4; // en lo alto no se sale de la card
    lista.forEach((m, k) => {
      const lado = k ? 1 : -1;
      const s = (t % MAZAS.cada) - k * MAZAS.segunda;
      const q = Math.min(1, Math.max(0, s / MAZAS.vuelo)); // 0 y 1: en la mano
      const x = caja.clientWidth * (k ? 0.68 : 0.36);
      // al recibirla, la mano baja un poquito
      const mano = s > MAZAS.vuelo ? 7 * Math.sin(Math.PI * Math.min(1, (s - MAZAS.vuelo) / 0.3)) : 0;
      const y = abajo - sube * 4 * q * (1 - q) + mano;
      m.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(lado * 10 + 360 * MAZAS.vueltas * q).toFixed(1)}deg)`;
    });
  };
}

/** Mueve los aparatos que haya en la pantalla. Devuelve cómo detenerlos (o null si no hay ninguno). */
export function animarAparatos(raiz) {
  const quieto = reducirMovimiento();
  const pasos = [];
  raiz.querySelectorAll('[data-aparato=mazas]').forEach((el) => pasos.push(mazas(el)));
  raiz.querySelectorAll('[data-aparato=cinta]').forEach((el) => cintaDelTitulo(el, (_, paso) => pasos.push(paso), quieto, DESCANSO_CINTA, RUTINA_CINTA));
  if (!pasos.length) return null;
  if (quieto) {
    pasos.forEach((p) => p(-MAZAS.cada)); // en la mano
    return null;
  }
  let antes = performance.now();
  let raf = requestAnimationFrame(function cuadro(ahora) {
    const dt = Math.min(0.04, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    pasos.forEach((p) => p(dt));
    raf = requestAnimationFrame(cuadro);
  });
  return () => cancelAnimationFrame(raf);
}
