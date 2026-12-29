import { initEventos } from './events/handlers.js';
import { initRouter, render } from './router.js';
import { initBorrador } from './services/borrador.js';
import { cargarOcupacion } from './services/grupos.js';
import { cargarPromocion } from './services/promocion.js';
import { backendListo } from './services/supabase.js';
import { initMovimiento } from './ui/movimiento.js';
import { initTipografia } from './ui/tipografia.js';
import { initTelon } from './ui/telon.js';
import { initToques } from './ui/toques.js';

initMovimiento();
initToques();
initTelon(); // anota dónde se toca: el telón entre pantallas sale de ahí
initTipografia(); // ¿ ¡ y tildes fuera de las letras de títulos (son DEMO y no las traen)

// "Saltar al contenido" sin tocar el hash (el hash es la ruta)
document.querySelector('.saltar').addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('app').focus();
});

initEventos(document.getElementById('app'));
initBorrador(); // antes de pintar: si quedó una matrícula a medias, sigue donde iba
initRouter();

// los cupos reales (cuántas van y el máximo de cada grupo) y la promoción de hoy; llegan después y se vuelve a pintar
if (backendListo()) {
  Promise.all([
    cargarOcupacion(),
    cargarPromocion(),
  ]).then((cambios) => {
    if (!cambios.includes(true)) return;
    // la portada no muestra cupos ni promociones: si se vuelve a pintar, se corta la bienvenida (el truco de magia)
    if (document.querySelector('#app [data-hero]')) return;
    if (!document.querySelector('#app :is(input, select, textarea):focus')) render();
  });
}
