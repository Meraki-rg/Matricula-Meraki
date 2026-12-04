import { initEventos } from './events/handlers.js';
import { initRouter } from './router.js';
import { initMovimiento } from './ui/movimiento.js';
import { initStackTables } from './ui/stack-tables.js';
import { initToques } from './ui/toques.js';

initMovimiento();
initToques();
initStackTables();

// "Saltar al contenido" sin tocar el hash (el hash es la ruta)
document.querySelector('.saltar').addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('app').focus();
});

initEventos(document.getElementById('app'));
initRouter();
