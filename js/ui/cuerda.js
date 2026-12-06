import { reducirMovimiento } from './movimiento.js';
import { curva } from './satin.js';

/*
 * Cuerda de gimnasia colgada de la "g" de "Elige tu camino", como de un gancho: se apoya sobre la
 * panza redonda de la g y cuelga derechita. La mitad izquierda va por detrás de las letras y la
 * derecha baja por delante, como una cuerda sobre un gancho. Las puntas son como la cuerda de los aparatos
 * de la marca: la de atrás termina enroscada en un ojito y la de adelante en una bolita.
 * Los colores de la academia se difuminan a lo largo de la cuerda y se mueven despacito.
 *
 * Es una cuerda "de verdad" (puntos unidos que caen con gravedad): se mece con un viento suave, se
 * puede empujar pasando el dedo o el mouse y sacudir() la hace brincar.
 * Es decorativa (aria-hidden). Con movimiento reducido se dibuja quieta, ya colgada.
 */

// ── Ajustes fáciles ──
const PUNTOS = 64; // más puntos = más suave (y más trabajo)
const GRAVEDAD = 1800; // px/s²
const ROCE = 0.972; // cuánto conserva la velocidad en cada cuadro (menos = se calma más rápido)
const VIENTO = 38; // qué tanto se mece de izquierda a derecha (px/s² en las puntas)
const GROSOR = 9;
const ALCANCE = 46; // px alrededor del dedo/mouse que empujan la cuerda
const EMPUJE = 0.1; // qué tanto la mueve el dedo/mouse (poquito: es una cuerda con peso)
const LETRA = 'o'; // la letra de la que cuelga
const CUELGA = [74, 100]; // px que cae cada punta (izquierda, derecha) desde arriba de la letra
const INCLINA = 0; // grados que se va de lado (la diagonal)

const NS = 'http://www.w3.org/2000/svg';
let cuenta = 0;

export function crearCuerda(cont, titulo) {
  const capa = (clase) => {
    const id = `gradCuerda${++cuenta}`;
    const el = document.createElementNS(NS, 'svg');
    el.setAttribute('class', clase);
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('focusable', 'false');
    el.innerHTML = `
    <defs>
      <linearGradient id="${id}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#C3D86F"/>
        <stop offset=".22" stop-color="#A9CC7E"/>
        <stop offset=".45" stop-color="#50BBB8"/>
        <stop offset=".68" stop-color="#7E62A8"/>
        <stop offset="1" stop-color="#5E348B"/>
      </linearGradient>
      <clipPath id="${id}-corte"><rect class="cuerda-corte" y="-2000" width="4000" height="4000"/></clipPath>
    </defs>
    <path class="cuerda-sombra"/>
    <path class="cuerda-base" stroke="url(#${id})"/>
    <path class="cuerda-torcido"/>
    <path class="cuerda-luz"/>
    <path class="cuerda-flecos" stroke="url(#${id})"/>
    <circle class="cuerda-nudo" r="7" fill="url(#${id})"/>
    <circle class="cuerda-nudo-luz" r="2.6"/>`;
    return el;
  };
  const svg = capa('cuerda');
  const frente = capa('cuerda cuerda-frente');
  // adelante se ve la misma cuerda entera, recortada desde lo alto de la vuelta hacia la derecha: así no
  // hay costuras (es el mismo trazo) y la otra mitad queda por detrás de las letras
  const corte = frente.querySelector('.cuerda-corte');
  for (const el of frente.querySelectorAll('path:not(.cuerda-flecos)')) el.setAttribute('clip-path', `url(#${frente.querySelector('clipPath').id})`);
  cont.prepend(svg, frente);
  const grads = [svg, frente].map((el) => el.querySelector('linearGradient'));
  const trazos = svg.querySelectorAll('path:not(.cuerda-flecos)');
  const trazosFrente = frente.querySelectorAll('path:not(.cuerda-flecos)');
  const [flecosAtras, flecosFrente] = [svg, frente].map((el) => el.querySelector('.cuerda-flecos'));
  const [nudoAtras, nudoFrente] = [svg, frente].map((el) => el.querySelector('.cuerda-nudo'));
  const [luzAtras, luzFrente] = [svg, frente].map((el) => el.querySelector('.cuerda-nudo-luz'));
  const gx = Math.sin((INCLINA * Math.PI) / 180);
  const gy = Math.cos((INCLINA * Math.PI) / 180);

  let pts = [];
  let gancho = null; // la panza de la letra: { cx, cy, r } y el punto de la cuerda apoyado arriba: { i, x, y }
  let tramo = 0;
  let raf = 0;
  let antes = 0;
  let reloj = 0;
  let enPantalla = true;
  let puntero = null;
  let ancho = 0;
  let acumulado = 0;
  const PASO = 1 / 120;
  const R = GROSOR / 2 + 0.5;

  /** Busca la letra en el título: su caja (de la línea) para ubicar la panza redonda. */
  function medirLetra() {
    const texto = [...titulo.childNodes].find((n) => n.nodeType === 3 && n.textContent.includes(LETRA));
    const rango = document.createRange();
    if (texto) {
      const i = texto.textContent.indexOf(LETRA);
      rango.setStart(texto, i);
      rango.setEnd(texto, i + 1);
    } else rango.selectNodeContents(titulo);
    return rango.getBoundingClientRect();
  }

  /** La panza redonda de la letra: dónde está su tinta de verdad (centro y radio, en px del contenedor). */
  function panza(rl, rc) {
    const est = getComputedStyle(titulo);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${est.fontStyle} ${est.fontWeight} ${est.fontSize} ${est.fontFamily}`;
    const m = ctx.measureText(LETRA);
    const alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    if (!alto || !m.actualBoundingBoxAscent) {
      // por si el navegador no da las medidas: la caja de la letra, a ojo
      const r0 = rl.width * 0.36;
      return { cx: rl.left - rc.left + rl.width * 0.5, cy: rl.top - rc.top + rl.height * 0.55, r: r0 };
    }
    const base = rl.top - rc.top + (rl.height - alto) / 2 + m.fontBoundingBoxAscent; // la línea donde se apoyan las letras
    const xAlto = m.actualBoundingBoxAscent; // de la línea hasta arriba de la panza
    const tintaIzq = rl.left - rc.left - m.actualBoundingBoxLeft;
    const tintaDer = rl.left - rc.left + m.actualBoundingBoxRight;
    // tan ancha como la g (las puntas caen por fuera de la letra) y apoyada en lo alto de su panza
    const r = (tintaDer - tintaIzq) / 2;
    return { cx: (tintaIzq + tintaDer) / 2, cy: base - xAlto + r, r };
  }

  /** Mide la letra y vuelve a colgar la cuerda (ya colgada, sin que se vea caer). */
  function colgar() {
    const rc = cont.getBoundingClientRect();
    const rl = medirLetra();
    if (!rl.width) return;
    for (const el of [svg, frente]) el.setAttribute('viewBox', `0 0 ${rc.width.toFixed(0)} ${rc.height.toFixed(0)}`);
    // si solo cambió el alto (por ejemplo, se abrió el quiz), la cuerda sigue donde está
    if (Math.round(rc.width) === ancho && pts.length) return;
    ancho = Math.round(rc.width);
    // la panza de la g, medida con la tinta de la letra (no con su caja): la cuerda se apoya justo
    // encima, como en un gancho, y baja por los lados sin taparla
    const { cx, cy, r } = panza(rl, rc);
    const arriba = cy - r - R;
    const izq = CUELGA[0] + r * 1.6;
    const der = CUELGA[1] + r * 1.6;
    tramo = (izq + der) / (PUNTOS - 1);
    const iPin = Math.round(izq / tramo);
    gancho = { cx, cy, r: r + R, i: iPin, x: cx, y: arriba };
    pts = Array.from({ length: PUNTOS }, (_, i) => {
      const x = cx + (i - iPin) * tramo;
      return { x, y: arriba, px: x, py: arriba };
    });
    // los colores van de arriba (lima, en la vuelta sobre la letra) hacia abajo (morado, en los nudos)
    for (const grad of grads) {
      for (const [a, v] of [['x1', cx], ['x2', cx], ['y1', arriba - R], ['y2', arriba + Math.max(...CUELGA)]]) grad.setAttribute(a, v.toFixed(0));
    }
    for (let i = 0; i < 600; i++) paso(PASO, false);
    dibujar();
  }

  function paso(dt, conViento = true) {
    reloj += dt;
    const g = GRAVEDAD * dt * dt;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const vx = (p.x - p.px) * ROCE;
      const vy = (p.y - p.py) * ROCE;
      p.px = p.x;
      p.py = p.y;
      // vaivén parejito de izquierda a derecha (toda la cuerda junta, como un péndulo con peso)
      const viento = conViento ? VIENTO * Math.sin(reloj * 1.15) * dt * dt : 0;
      // la gravedad va un poquito de lado: así cuelga en diagonal
      p.x += vx + viento + g * gx;
      p.y += vy * 0.94 + g * gy; // lo vertical se calma enseguida: nada de rebotes
    }
    // el dedo o el mouse la empuja de lado, poquito (pesa)
    if (puntero?.dx) {
      for (const p of pts) {
        const d = Math.hypot(p.x - puntero.x, p.y - puntero.y);
        if (d < ALCANCE) p.x += Math.max(-4, Math.min(4, puntero.dx)) * (1 - d / ALCANCE) * EMPUJE;
      }
      puntero.dx = 0;
      puntero.dy = 0;
    }
    for (let it = 0; it < 16; it++) {
      // cada pedacito mide lo mismo
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const k = ((d - tramo) / d) * 0.5;
        a.x += dx * k;
        a.y += dy * k;
        b.x -= dx * k;
        b.y -= dy * k;
      }
      // apoyada arriba de la letra
      pts[gancho.i].x = gancho.x;
      pts[gancho.i].y = gancho.y;
      // no atraviesa la panza de la letra: se apoya y resbala por los lados (con un poco de roce).
      for (let k = 0; k < pts.length; k++) {
        const p = pts[k];
        const dx = p.x - gancho.cx;
        const dy = p.y - gancho.cy;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d < gancho.r) {
          p.x = gancho.cx + (dx / d) * gancho.r;
          p.y = gancho.cy + (dy / d) * gancho.r;
          p.px += (p.x - p.px) * 0.15;
          p.py += (p.y - p.py) * 0.15;
        }
      }
    }
  }

  function dibujar() {
    if (pts.length < 3) return;
    const xy = pts.map((p) => [p.x, p.y]);
    const d = curva(xy, 'M');
    for (const el of trazos) el.setAttribute('d', d);
    // adelante: la mitad derecha (desde lo alto de la vuelta) pasa por delante de la g; la izquierda, por detrás
    for (const el of trazosFrente) el.setAttribute('d', d);
    corte.setAttribute('x', pts[gancho.i].x.toFixed(1));
    // las puntas, como la cuerda de los aparatos: atrás se enrosca en un ojito, adelante termina en una bolita
    const dir = (p, q) => {
      const l = Math.hypot(p.x - q.x, p.y - q.y) || 1;
      return [(p.x - q.x) / l, (p.y - q.y) / l];
    };
    {
      const p = pts[0];
      const [ux, uy] = dir(p, pts[3]);
      const [nx, ny] = [-uy, ux];
      const a = (u, n) => `${(p.x + ux * u + nx * n).toFixed(1)} ${(p.y + uy * u + ny * n).toFixed(1)}`;
      // sale de la punta, da la vuelta y regresa cruzando la cuerda: el ojito
      flecosAtras.setAttribute('d', `M${a(-2, 0)}C${a(26, 2)} ${a(36, 22)} ${a(22, 26)}S${a(6, 8)} ${a(-10, -6)}`);
      nudoAtras.setAttribute('r', '0');
      luzAtras.setAttribute('r', '0');
    }
    {
      const p = pts.at(-1);
      const [ux, uy] = dir(p, pts.at(-4));
      nudoFrente.setAttribute('cx', (p.x + ux * 2).toFixed(1));
      nudoFrente.setAttribute('cy', (p.y + uy * 2).toFixed(1));
      luzFrente.setAttribute('cx', (p.x + ux * 2 - 2).toFixed(1));
      luzFrente.setAttribute('cy', (p.y + uy * 2 - 2).toFixed(1));
      flecosFrente.setAttribute('d', '');
    }
    // los colores suben y bajan despacito
    if (!reducirMovimiento()) {
      for (const grad of grads) grad.setAttribute('gradientTransform', `translate(0 ${(Math.sin(reloj * 0.35) * 10).toFixed(1)})`);
    }
  }

  const activa = () => enPantalla && !document.hidden && !reducirMovimiento() && gancho;

  function cuadro(ahora) {
    raf = 0;
    acumulado += Math.min(1 / 15, Math.max(0, (ahora - antes) / 1000 || 1 / 60));
    antes = ahora;
    while (acumulado >= PASO) {
      paso(PASO);
      acumulado -= PASO;
    }
    dibujar();
    if (activa()) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (raf || !activa()) return;
    antes = performance.now();
    raf = requestAnimationFrame(cuadro);
  }

  const alMover = (e) => {
    const rc = cont.getBoundingClientRect();
    const x = e.clientX - rc.left;
    const y = e.clientY - rc.top;
    puntero = puntero ? { x, y, dx: puntero.dx + (x - puntero.x), dy: puntero.dy + (y - puntero.y) } : { x, y, dx: 0, dy: 0 };
  };
  const alSalir = () => { puntero = null; };
  cont.addEventListener('pointermove', alMover, { passive: true });
  cont.addEventListener('pointerleave', alSalir);

  const ro = new ResizeObserver(() => {
    colgar();
    arrancar();
  });
  ro.observe(cont);
  const io = new IntersectionObserver((e) => {
    enPantalla = e.some((x) => x.isIntersecting);
    arrancar();
  });
  io.observe(svg);
  const alVisibilidad = () => arrancar();
  document.addEventListener('visibilitychange', alVisibilidad);

  colgar();
  // el título cambia de tamaño cuando terminan de cargar las fuentes
  document.fonts?.ready.then(() => {
    if (!svg.isConnected) return;
    ancho = 0;
    colgar();
  });
  arrancar();

  return {
    /** Un empujoncito de lado (fuerza de 0 a 1), como cuando pasa la pelotita: se mece un poco más. */
    sacudir(fuerza = 1) {
      if (!gancho || reducirMovimiento()) return;
      pts.forEach((p, i) => {
        const lejos = Math.abs(i - gancho.i) / Math.max(gancho.i, PUNTOS - 1 - gancho.i); // las puntas se mecen más
        p.px += 1.2 * fuerza * lejos;
      });
      arrancar();
    },
    destruir() {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      cont.removeEventListener('pointermove', alMover);
      cont.removeEventListener('pointerleave', alSalir);
      document.removeEventListener('visibilitychange', alVisibilidad);
      svg.remove();
      frente.remove();
    },
  };
}
