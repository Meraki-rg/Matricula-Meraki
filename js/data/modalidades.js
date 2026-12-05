// Las dos modalidades de la academia (textos del Canva "GR RECREATIVA" y "GR COMPETITIVA").
// Los "puntos" van en el mismo orden en ambas (perfil, tiempo, objetivos, actividades, inversión).
// "historia": título de la escena de "Elige tu camino" y el tiempo en grande de su ficha (js/ui/historia-modalidad.js).
export const MODALIDADES = [
  {
    id: 'recreativa',
    nombre: 'Recreativa',
    horarios: 'Recreativo',
    color: 'turquesa',
    aparato: 'pelota',
    lema: 'Para disfrutar y aprender',
    resumen: 'Gimnasia rítmica en un ambiente relajado y sin exigencia competitiva: coordinación, flexibilidad y postura mientras se divierten.',
    puntos: [
      { icono: 'usuarios', titulo: 'Perfil ideal', texto: 'Niñas y jóvenes que buscan una actividad extracurricular divertida y saludable. Ideal para principiantes y familias con tiempo limitado.' },
      { icono: 'reloj', titulo: 'Tiempo', texto: '1 hora por semana.' },
      { icono: 'meta', titulo: 'Objetivos', texto: 'Disfrutar del deporte, mejorar coordinación, flexibilidad y postura, y ganar seguridad, confianza y trabajo en equipo.' },
      { icono: 'aplauso', titulo: 'Actividades', texto: 'Festival de fin de año (obligatorio). Fiestas, talleres y charlas (opcionales).' },
      { icono: 'check', titulo: 'Inversión', texto: 'Cuota mensual más accesible. Uniforme de la academia y vestuario de gala para el festival de fin de año.' },
    ],
    nota: '',
    historia: {
      titulo: 'Aprender jugando',
      tiempo: { cifra: '1 hora', detalle: 'por semana' },
    },
  },
  {
    id: 'competitiva',
    nombre: 'Competitiva',
    horarios: 'Competitivo',
    color: 'morado',
    aparato: 'cinta',
    lema: 'Para entrenar y competir',
    resumen: 'Entrenamiento para competir a nivel interno, regional, nacional e internacional, según las habilidades de cada atleta.',
    puntos: [
      { icono: 'usuarios', titulo: 'Perfil ideal', texto: 'Atletas comprometidas y disciplinadas, con habilidades básicas, que quieren subir su nivel técnico y competir. Familias con tiempo para acompañar el proceso.' },
      { icono: 'reloj', titulo: 'Tiempo', texto: 'De 3 a 9 horas por semana, de 1 a 4 entrenamientos según el nivel, más dedicación extra en casa.' },
      { icono: 'meta', titulo: 'Objetivos', texto: 'Perfeccionar técnica y rutinas de competencia, y desarrollar disciplina, constancia y resiliencia.' },
      { icono: 'trofeo', titulo: 'Actividades', texto: 'Festival de fin de año y competencia interna y regional (obligatorios). Nacionales e internacionales según clasificación.' },
      { icono: 'check', titulo: 'Inversión', texto: 'Mensualidad según horas, más inscripciones, viáticos de entrenadoras y traslados. Uniforme, leotardo de competencia y vestuario de gala.' },
    ],
    nota: 'Todas las atletas inician en el Nivel 1. El avance entre niveles lo evalúa la entrenadora según el desempeño y los requisitos técnicos.',
    historia: {
      titulo: 'Superarse, rutina a rutina',
      tiempo: { cifra: '3 a 9 horas', detalle: 'por semana' },
    },
  },
];
