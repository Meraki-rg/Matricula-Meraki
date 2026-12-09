// Sedes de la academia.
// Waze y direcciones: los que mandó la academia. Si tienen el enlace exacto de Google Maps, va en "maps"
// (si queda vacío, Google Maps busca con el texto de "mapa").
export const SEDES = [
  {
    id: 'naranjo',
    nombre: 'Naranjo',
    cod: 'N', // código para el detalle del SINPE (en el ejemplo de la academia: «NN23» = Naranjo + Nivel 2-3). TODO: confirmar
    lugar: 'Naranjo, Alajuela',
    dir: 'Academia de Gimnasia Rítmica Meraki, Naranjo, Alajuela.',
    mapa: 'Academia de Gimnasia Rítmica Meraki, Naranjo, Alajuela, Costa Rica',
    maps: '',
    waze: 'https://waze.com/ul/hd1u12j2h1',
    color: 'turquesa',
    aparato: 'pelota',
  },
  {
    id: 'san-ramon',
    nombre: 'San Ramón',
    cod: 'SR', // código para el detalle del SINPE
    lugar: 'San Ramón, Alajuela',
    dir: 'Academia de Gimnasia Rítmica Meraki, 100 m norte, San Ramón, Alajuela.',
    mapa: 'Academia de Gimnasia Rítmica MERAKI San Ramón, Alajuela, Costa Rica',
    maps: '',
    waze: 'https://waze.com/ul/hd1gcmttcb',
    color: 'morado',
    aparato: 'aro',
  },
];
