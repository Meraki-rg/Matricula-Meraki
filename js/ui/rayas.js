import { easeInOut } from './satin.js';

/**
 * Las rayitas horizontales de la bolita: trocitos de franja pintados por la esfera (también por detrás),
 * cada uno en su latitud. Quieta se ven los de adelante; al girar, dan la vuelta con ella (ver girar()),
 * así se nota que gira. rayasD(giro) dibuja lo que se ve de frente, girado ese ángulo.
 */
const RAD = Math.PI / 180;
export const GROSOR_MINI = 2.4; // en las bolitas chiquitas (botones) las rayitas van más gruesas para que se vean
// franjas: latitud (grados), medio grosor (grados), dónde arranca la primera y los trocitos [largo, hueco] (grados)
const RAYAS = [
  { lat: 46, g: 1.4, ini: 20, tramos: [[80, 40], [70, 50], [60, 60]] },
  { lat: 22, g: 1.8, ini: -40, tramos: [[110, 35], [90, 45], [40, 40]] },
  { lat: -2, g: 2, ini: 60, tramos: [[95, 30], [75, 45], [80, 35]] },
  { lat: -26, g: 1.8, ini: -10, tramos: [[60, 40], [120, 40], [70, 30]] },
  { lat: -50, g: 1.4, ini: 40, tramos: [[100, 50], [90, 120]] },
];
// se ve un poquito desde arriba (el eje inclinado), así las rayitas se curvan como en una pelota
const INCLINA = 20 * RAD;
const enEsfera = (lat, lon) => {
  const X = Math.cos(lat) * Math.sin(lon), Y = Math.sin(lat), Z = Math.cos(lat) * Math.cos(lon);
  return { x: 50 * X, y: -50 * (Y * Math.cos(INCLINA) - Z * Math.sin(INCLINA)), z: Z * Math.cos(INCLINA) + Y * Math.sin(INCLINA) };
};
export function rayasD(giro = 0, grosor = 1) {
  const ds = [];
  const paso = 4 * RAD;
  for (const r of RAYAS) {
    let lon = r.ini * RAD + giro;
    for (const [largo, hueco] of r.tramos) {
      // el trocito, partido donde se esconde detrás de la bolita (solo se dibuja lo que mira hacia adelante)
      const n = Math.ceil((largo * RAD) / paso);
      let arriba = [], abajo = [];
      const cerrar = () => {
        if (arriba.length > 1) ds.push('M' + [...arriba, ...abajo.reverse()].map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L') + 'Z');
        arriba = []; abajo = [];
      };
      for (let k = 0; k <= n; k++) {
        const l = lon + (largo * RAD * k) / n;
        if (enEsfera(r.lat * RAD, l).z > -0.02) {
          // las puntas se afilan, como flechitas: el grosor crece desde cero en los primeros grados
          const g = grosor * r.g * Math.min(1, (Math.min(k, n - k) / n) * largo / PUNTA) ** 0.8;
          arriba.push(enEsfera((r.lat + g) * RAD, l));
          abajo.push(enEsfera((r.lat - g) * RAD, l));
        } else cerrar();
      }
      cerrar();
      lon += (largo + hueco) * RAD;
    }
  }
  return ds.join('');
}
const PUNTA = 22; // grados que tarda la punta en llegar a todo su grosor
export const RAYAS_QUIETAS = rayasD();

/** La bolita con sus rayitas, en HTML (grosor: más gruesas para las bolitas chiquitas). */
export const bolaHTML = (grosor = 1) =>
  `<span class="bola"><svg class="rayas" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><path d="${grosor === 1 ? RAYAS_QUIETAS : rayasD(0, grosor)}"/></svg></span>`;

/** Hace girar las rayitas de una bolita una vuelta completa (dura en ms). Avisa al terminar. */
export function girarRayas(bola, dura = 700, grosor = 1) {
  const path = bola.querySelector('.rayas path');
  return new Promise((listo) => {
    if (!path) { listo(); return; }
    const ini = performance.now();
    const cuadro = (ahora) => {
      const t = Math.min(1, (ahora - ini) / dura);
      path.setAttribute('d', rayasD(easeInOut(t) * 2 * Math.PI, grosor));
      if (t < 1) requestAnimationFrame(cuadro);
      else listo();
    };
    requestAnimationFrame(cuadro);
  });
}
