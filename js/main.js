import { initEventos } from './events/handlers.js';
import { render } from './router.js';
import { initStackTables } from './ui/stack-tables.js';

initStackTables();
initEventos(document.getElementById('app'));
render();
