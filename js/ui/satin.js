/*
 * Banda de satín: la misma técnica de dibujo de la cinta del inicio (js/ui/cinta.js), para que
 * todas las cintas de la página sean de la misma familia. Una cinta es el rastro de su "cabeza":
 * se guarda el recorrido, se toman puntos equidistantes a lo largo de un largo fijo y se dibuja
 * una banda de ancho constante con un brillo que se desliza por la tela.
 */

/** Recorre puntos con curvas cuadráticas por los puntos medios. */
export function curva(p, inicio) {
  let d = `${inicio} ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2;
    const my = (p[i][1] + p[i + 1][1]) / 2;
    d += ` Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const u = p.at(-1);
  return `${d} L${u[0].toFixed(1)} ${u[1].toFixed(1)}`;
}

/** Recorta el rastro para que no guarde más de lo que mide la cinta (más un margen). */
export function recortar(rastro, largo) {
  let acum = 0;
  for (let i = rastro.length - 1; i > 0; i--) {
    acum += Math.hypot(rastro[i][0] - rastro[i - 1][0], rastro[i][1] - rastro[i - 1][1]);
    if (acum > largo * 1.05) return rastro.slice(i - 1);
  }
  return rastro;
}

/**
 * n puntos equidistantes a lo largo del rastro, desde la cabeza (el último) hacia la cola.
 * Si los puntos traen un tercer valor (por ejemplo, si van adelante o atrás), también se interpola.
 */
export function muestrear(rastro, largo, n) {
  const pts = [];
  if (rastro.length < 2) return pts;
  const paso = largo / (n - 1);
  let i = rastro.length - 1;
  let [px, py, pz] = rastro[i];
  pts.push([px, py, pz]);
  i--;
  let falta = paso;
  while (i >= 0 && pts.length < n) {
    const [bx, by, bz] = rastro[i];
    const d = Math.hypot(bx - px, by - py);
    if (d >= falta && d > 0) {
      const f = falta / d;
      px += (bx - px) * f;
      py += (by - py) * f;
      if (pz !== undefined) pz += (bz - pz) * f;
      pts.push([px, py, pz]);
      falta = paso;
    } else {
      falta -= d;
      px = bx;
      py = by;
      pz = bz;
      i--;
    }
  }
  return pts;
}

const normal = (p, k) => {
  const a = p[Math.max(0, k - 1)];
  const b = p[Math.min(p.length - 1, k + 1)];
  const tx = b[0] - a[0];
  const ty = b[1] - a[1];
  const l = Math.hypot(tx, ty) || 1;
  return [-ty / l, tx / l];
};

/**
 * Contornos de la banda (cuerpo y brillo) para los puntos c (de la cabeza a la cola).
 * Las puntas se afinan apenas, como la tela al final de la cinta.
 */
export function banda(c, grosor, reloj) {
  if (c.length < 4) return { cuerpo: '', brillo: '' };
  return tramo(bordes(c, grosor, reloj), 0, c.length - 1);
}

/**
 * Un pedazo de la banda (de k0 a k1) con exactamente el mismo contorno que la banda completa:
 * sirve para dibujar encima solo lo que pasa por delante de algo.
 */
export function tramo(b, k0, k1) {
  const corte = (arr) => arr.slice(k0, k1 + 1);
  const [izq, der, bi, bd] = [b.izq, b.der, b.bi, b.bd].map(corte);
  if (izq.length < 2) return { cuerpo: '', brillo: '' };
  return {
    cuerpo: `${curva(izq, 'M')} ${curva(der.reverse(), 'L')} Z`,
    brillo: `${curva(bi, 'M')} ${curva(bd.reverse(), 'L')} Z`,
  };
}

/** Los bordes de la banda (tela y brillo) punto por punto. */
export function bordes(c, grosor, reloj) {
  const n = c.length;
  const a = grosor / 2;
  const izq = [];
  const der = [];
  const bi = [];
  const bd = [];
  for (let k = 0; k < n; k++) {
    const [nx, ny] = normal(c, k);
    const ak = a * Math.min(1, 0.55 + (n - 1 - k) * 0.12, 0.55 + k * 0.2);
    izq.push([c[k][0] + nx * ak, c[k][1] + ny * ak]);
    der.push([c[k][0] - nx * ak, c[k][1] - ny * ak]);
    const centro = ak * 0.4 * Math.sin(k * 0.03 - reloj * 1.4);
    const ancho = ak * 0.22;
    bi.push([c[k][0] + nx * (centro + ancho), c[k][1] + ny * (centro + ancho)]);
    bd.push([c[k][0] + nx * (centro - ancho), c[k][1] + ny * (centro - ancho)]);
  }
  return { izq, der, bi, bd };
}

/** Curva cúbica de easing (como en CSS), para que JS y CSS se muevan igual. */
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const fx = (t) => ((ax * t + bx) * t + cx) * t;
  const fy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (fx(t) - x) / d;
    }
    return fy(Math.min(1, Math.max(0, t)));
  };
}

// las mismas curvas de css/base/variables.css
export const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)';
export const EASE_SPRING = 'cubic-bezier(.34, 1.56, .64, 1)';
export const easeOut = bezier(0.22, 1, 0.36, 1);
export const easeInOut = bezier(0.65, 0, 0.35, 1);
