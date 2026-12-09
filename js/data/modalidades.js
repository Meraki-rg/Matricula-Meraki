// Las dos modalidades de la academia (textos del Canva "GR RECREATIVA" y "GR COMPETITIVA").
// "tarjetas": las cards de la hoja, en el orden del Canva (objetivos → compromiso → inversión →
// actividades → perfil ideal), cada una con sus viñetas. En una viñeta, "etiqueta" va subrayada al
// inicio (como "Tiempo:" en Inversión).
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
    tarjetas: {
      objetivos: [
        { texto: 'Disfrutar del deporte en un ambiente relajado y sin exigencia competitiva.' },
        { texto: 'Realizar actividad física mientras se mejora la coordinación, flexibilidad y postura.' },
        { texto: 'Fomentar el trabajo en equipo, la seguridad y la confianza.' },
      ],
      compromiso: [
        { texto: 'Asistencia a clases una vez por semana.' },
        { texto: 'Participación en eventos internos.' },
      ],
      inversion: [
        { etiqueta: 'Tiempo', texto: '1 hora semanal.' },
        { etiqueta: 'Económica', texto: 'Cuota mensual más accesible ya que el tiempo y cantidad de clases es menor.' },
        { etiqueta: 'Indumentaria', texto: 'Uniforme de la academia y vestuario de gala para festival de fin de año.' },
      ],
      actividades: [
        { texto: 'Festival de fin de año (obligatorio).' },
        { texto: 'Fiestas, talleres, charlas u otras (opcional).' },
      ],
      perfil: [
        { texto: 'Niñas y jóvenes que buscan una actividad extracurricular divertida y saludable.' },
        { texto: 'Ideal para principiantes que desean explorar el mundo de la gimnasia rítmica.' },
        { texto: 'Familias con tiempo limitado para participar en competencias y otras actividades extra.' },
      ],
    },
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
    tarjetas: {
      objetivos: [
        { texto: 'Perfeccionar la técnica y las rutinas de competencia.' },
        { texto: 'Desarrollar disciplina, constancia y resiliencia.' },
      ],
      compromiso: [
        { texto: 'De 1 a 5 entrenamientos por semana, según el nivel.' },
        { texto: 'Dedicación extra en casa.' },
        { texto: 'Participación en el festival y las competencias.' },
      ],
      inversion: [
        { etiqueta: 'Tiempo', texto: 'De 1 a 15 horas semanales, según el nivel.' },
        { etiqueta: 'Económica', texto: 'Mensualidad según horas, más inscripciones, viáticos de entrenadoras y traslados.' },
        { etiqueta: 'Indumentaria', texto: 'Uniforme, leotardo de competencia y vestuario de gala.' },
      ],
      actividades: [
        { texto: 'Festival de fin de año (obligatorio).' },
        { texto: 'Competencia interna y regional (obligatorias).' },
        { texto: 'Nacionales e internacionales, según clasificación.' },
      ],
      perfil: [
        { texto: 'Atletas comprometidas y disciplinadas, con habilidades básicas.' },
        { texto: 'Que quieren subir su nivel técnico y competir.' },
        { texto: 'Familias con tiempo para acompañar el proceso.' },
      ],
    },
    nota: 'Las atletas nuevas empiezan en Pre Nivel (6 y 7 años) o Nivel 1 (8 años o más). El avance entre niveles lo evalúa la entrenadora según el desempeño y los requisitos técnicos.',
    historia: {
      titulo: 'Superarse, rutina a rutina',
      tiempo: { cifra: '1 a 15 horas', detalle: 'por semana' },
    },
  },
];
