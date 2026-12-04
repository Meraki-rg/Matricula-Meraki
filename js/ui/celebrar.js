import { reducirMovimiento } from './movimiento.js';

// Celebración al terminar la matrícula: una lluvia de pelotas, aros y cintas con los colores de la marca.
const COLORES = ['#50BBB8', '#5E348B', '#A2B81B', '#9BD1C8', '#BC9BC7', '#C3D86F'];

function pieza(i) {
  const el = document.createElement('i');
  const color = COLORES[i % COLORES.length];
  const tipo = i % 3;
  const tam = 10 + Math.random() * 16;
  if (tipo === 0) {
    el.style.cssText = `width:${tam}px;height:${tam}px;border-radius:50%;background:${color}`;
  } else if (tipo === 1) {
    el.style.cssText = `width:${tam + 6}px;height:${tam + 6}px;border-radius:50%;border:4px solid ${color}`;
  } else {
    el.innerHTML = `<svg width="${tam * 2.4}" height="${tam}" viewBox="0 0 48 20"><path d="M2 10 C10 -2, 16 22, 24 10 S38 -2, 46 10" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/></svg>`;
  }
  return el;
}

export function celebrar() {
  if (reducirMovimiento()) return;
  const capa = document.createElement('div');
  capa.className = 'celebracion';
  capa.setAttribute('aria-hidden', 'true');
  document.body.append(capa);

  const ancho = innerWidth;
  const alto = innerHeight;
  const piezas = Array.from({ length: 42 }, (_, i) => pieza(i));
  const animaciones = piezas.map((el, i) => {
    capa.append(el);
    const desdeIzq = i % 2 === 0;
    const x0 = desdeIzq ? -20 : ancho + 20;
    const y0 = alto * (0.55 + Math.random() * 0.3);
    const dx = (desdeIzq ? 1 : -1) * ancho * (0.25 + Math.random() * 0.6);
    const pico = alto * (0.35 + Math.random() * 0.45);
    const giro = (Math.random() - 0.5) * 900;
    return el.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x0 + dx * 0.6}px, ${y0 - pico}px) rotate(${giro * 0.6}deg)`, opacity: 1, easing: 'cubic-bezier(.3,0,.7,1)' },
        { transform: `translate(${x0 + dx}px, ${alto + 60}px) rotate(${giro}deg)`, opacity: 0.9 },
      ],
      { duration: 1700 + Math.random() * 1100, delay: Math.random() * 250, easing: 'cubic-bezier(.15,.6,.35,1)', fill: 'both' },
    ).finished;
  });
  Promise.allSettled(animaciones).then(() => capa.remove());
}
