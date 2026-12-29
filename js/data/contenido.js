// ─────────────────────────────────────────────────────────────────────────────
// TEXTOS DEL SITIO
// Todo lo que dice "TODO" es texto de relleno: reemplácelo por el texto real.
// Los datos de sedes, grupos y modalidades están en sedes.js, grupos.js y modalidades.js.
//
// Nota tipográfica: los títulos usan Mont Heavy DEMO, que NO trae tildes ni ñ.
// Mientras no tengan la licencia completa, esas letras salen en la letra gruesa del
// sistema. Con la licencia basta reemplazar assets/fonts/mont-heavy.woff2.
// ─────────────────────────────────────────────────────────────────────────────

export const CONTENIDO = {
  contacto: {
    // WhatsApp de la academia (del Canva), con código de país y sin espacios.
    whatsapp: '50672796033',
  },

  inicio: {
    saludo: 'Hola!', // Eyeful DEMO: sin tildes ni ¡¿
    titulo: 'Bienvenidos a Meraki',
    texto: 'Muchas gracias por su interés en nuestra academia. Para guiarle por el camino correcto, cuéntenos:',
    pregunta: '¿Ya forma parte de la familia Meraki?',
    ctaPrincipal: 'Ya soy parte del equipo', // → escoger modalidad → escoger sede → sus horarios
    ctaSecundario: 'Es mi primera vez', // → conocer las modalidades → escoger sede → menú de la sede
    pistaMouse: 'Mueva el mouse: la cinta le sigue',
  },

  // El recorrido que se muestra arriba de cada pantalla, según lo que se contestó en el inicio
  // (los enlaces de cada paso se arman en components.js, con la modalidad que escogió)
  guia: {
    nombre: 'Su recorrido',
    // 'nivel' sale solo en Competitiva (y no la primera vez: es nueva) y 'edad' se salta si ya entrena (ver guia() en components.js)
    nuevo: [['modalidades', 'Conocer'], ['elegida', 'Elegir'], ['sedes', 'Sede'], ['nivel', 'Nivel'], ['edad', 'Edad'], ['horarios', 'Horario'], ['matricula', 'Matrícula']],
    equipo: [['elegida', 'Modalidad'], ['sedes', 'Sede'], ['nivel', 'Nivel'], ['edad', 'Edad'], ['horarios', 'Horario'], ['matricula', 'Matrícula']],
  },

  // "¡Excelente elección!": la página que confirma la modalidad escogida
  elegida: {
    kicker: 'Su modalidad',
    titulo: '¡Excelente elección!',
    texto: 'Ya guardamos su modalidad. Ahora le ayudamos a encontrar su lugar y su horario.',
    tiempo: 'Tiempo',
    ideal: 'Ideal para',
    actividades: 'Actividades',
    guardada: 'Guardada en este dispositivo',
    sigueKicker: 'Su siguiente paso',
    sigueTitulo: 'Vamos a encontrar su espacio',
    paso1: 'Escoja la sede que le quede mejor',
    paso2: 'Vea los horarios de {horarios} y escoja el suyo',
    paso3: 'Matricule en menos de 3 minutos',
    boton: 'Escoger mi sede',
    cambiar: '¿Lo pensó mejor? Ver {otra}',
    cambiarEquipo: 'Escoger otra modalidad',
    // quien ya es parte de Meraki: sin festejo, directo al grano
    tituloEquipo: '¡Perfecto!',
    textoEquipo: 'Escoja su sede y le mostramos sus horarios.',
    // abajo, solo la primera vez
    esperaKicker: 'Lo que le espera',
    esperaTitulo: 'Así se vive {modalidad}',
    consultaTitulo: '¿Le ayudamos a decidir?',
    consultaBoton: '¿Le ayudamos a decidir?', // el botón que despliega la tarjeta naranja
    // quien ya es parte de Meraki: escoge su modalidad antes de ir a la sede
    escogerKicker: '¡Qué gusto verle de nuevo!',
    escogerTitulo: '¿Cuál es su modalidad?',
    escogerTexto: 'Escójala y, con su sede, le llevamos directo a sus horarios.',
    actual: 'La que escogió antes',
    consultaTexto: 'Repase las dos modalidades antes de escoger.',
    consultar: 'Consultar modalidades',
  },

  // el botón de arriba a la derecha: lleva al menú de la sede (o a escoger sede si todavía no tiene)
  barra: { menu: 'Menú', desbloqueo: '¡Desbloqueó el menú!', desbloqueoTexto: 'Desde aquí puede ver las modalidades, la ubicación y los horarios de su sede.', desbloqueoSeguir: 'Toque la pantalla para continuar', aria: 'Ir al menú de la sede {sede}', ariaSinSede: 'Escoger sede' },

  sedes: {
    kicker: 'Meraki',
    titulo: 'Escoja su sede',
    texto: 'Tenemos dos sedes. Toque la suya para ver ubicación, modalidades, horarios y matrícula.',
    textoHorarios: 'Toque su sede y le mostramos los horarios de {horarios}.',
  },

  menuSede: {
    kicker: 'Meraki, sede',
    texto: '¿Qué quiere ver?',
    cambiar: 'Cambiar sede',
    ubicacion: { titulo: 'Ubicación', texto: 'Dirección, mapa y cómo llegar' },
    modalidades: { titulo: 'Modalidades', texto: 'Recreativa o competitiva' },
    horarios: { titulo: 'Horarios', texto: 'Días, horas y mensualidades' },
    matricular: { titulo: 'Matricular', texto: 'En menos de 3 minutos' },
  },

  ubicacion: {
    titulo: 'Cómo llegar',
    maps: 'Abrir en Google Maps',
    waze: 'Abrir en Waze',
    verMapa: 'Mostrar mapa aquí',
    verMapaTexto: 'Con la ruta desde donde usted está hasta la sede',
    buscando: 'Buscando dónde está…',
    sinUbicacion: 'No pudimos ver dónde está: le mostramos la sede en el mapa.',
    conRuta: 'La ruta desde donde está usted hasta la sede.',
    whatsapp: 'Escribir por WhatsApp',
  },

  // después de la sede: (en Competitiva, si es nueva o ya entrena), la edad y su confirmación
  edadDia: {
    edadTitulo: 'Escoja la edad',
    edadTexto: 'Toque la edad de su atleta y le mostramos los grupos que son para ella.',
    todas: 'Ver todas las edades',
    okTitulo: '¡Perfecto!',
    okTexto: 'Ya guardamos la edad. Ahora vea los horarios que son para ella.',
    okGrupos: 'Hay {n} de {modalidad} para {edad} en la sede de {sede}.',
    okSigue: 'Sus horarios',
    okBoton: 'Ver horarios',
    okCambiar: 'Cambiar la edad',
    okGuardada: 'Guardada en esta visita',
  },

  horarios: {
    titulo: 'Horarios',
    texto: 'Escoja la modalidad y, si quiere, la edad de su atleta.',
    textoSolo: 'Estos son los grupos para su atleta. Toque «Escoger» en el que le sirva.',
    textoNivel: 'Este es el horario de su nivel. Toque «Escoger» en la opción que le sirva.',
    nivelEtq: 'Su nivel',
    // la clase de prueba (solo para quien entra por «Es mi primera vez»): se agenda por WhatsApp con la academia
    // TODO: confirmar con la academia si la clase de prueba no se cobra (por ahora no se dice nada del precio)
    prueba: {
      aviso: '¿Es su primera vez? Puede agendar una clase de prueba en el horario que le sirva.',
      boton: 'Agendar clase de prueba',
      titulo: 'Clase de prueba',
      texto: 'Escoja el día que le sirve y le escribimos a la academia por WhatsApp para agendarla.',
      dia: '¿Qué día le sirve?',
      nombre: 'Nombre de la atleta',
      edad: 'Edad',
      enviar: 'Agendar por WhatsApp',
      falta: 'Escriba el nombre y la edad de la atleta para agendarla.',
      nota: 'La academia le confirma por WhatsApp si hay espacio ese día.',
      mensaje: 'Hola, quisiéramos agendar una clase de prueba{quien} en {grupo} ({modalidad}, sede {sede}): el {dia} de {hora}. ¿Hay espacio?',
    },
    escoger: 'Escoger',
    desliza: 'Deslice para ver los demás grupos',
    nivelChip: 'Todos los niveles',
    nivelCambiar: 'Cambiar',
    todas: 'Ver todas las modalidades',
    edadTitulo: 'Escoja la edad', // en la letra de títulos (sin tildes ni ¿)
    edadTodas: 'Todas las edades',
    diaTitulo: '¿Qué día le queda mejor?',
    busqueda: 'Su búsqueda',
    edad: 'Edad',
    dia: 'Día',
    diaCualquiera: 'Cualquier día',
    quitar: 'Quitar',
    hoy: 'Hoy',
    sinClases: 'Sin clases',
    verDia: 'Ver',
    opcional: 'opcional',
    // la ventanita cuando la edad escogida no tiene grupos en esta modalidad (p. ej. 3–5 años en Competitiva)
    edadNoTitulo: 'Esa edad no tiene grupos de {modalidad}',
    edadNoTexto: 'En la sede {sede} no hay grupos de {modalidad} para {edad}.{desde} Así, al llegar a la matrícula no le saldría ningún horario.',
    edadNoDesde: ' {modalidad} es desde los {n} años.',
    edadNoQuedarme: ['Volver a {modalidad}', 'Sí hay grupos para {edad}'],
    edadNoCambiar: ['Escoger otra edad', 'Con las columnas de Kiki'],
    edadNoTodas: ['Ver todas las edades', 'Los horarios de {modalidad} sin filtrar'],
    estaSemana: 'Esta semana',
    conClase: 'Días con clase',
    // el menú de abajo (con una modalidad escogida): para ver lo demás de la sede
    menu: 'Más de la sede',
    menuTitulo: 'Sede {sede}',
    menuModalidades: ['Modalidad', 'Recreativa y competitiva'],
    menuUbicacion: ['Ubicación', 'Mapa y cómo llegar'],
    menuTodos: ['Todos los horarios', 'De las dos modalidades'],
    cerrar: 'Cerrar',
    vacio: 'No hay grupos con esos filtros. Pruebe con otra edad u otro día.',
    nivel: 'Para atletas que la entrenadora ya ubicó en este nivel',
  },

  modalidades: {
    titulo: 'Modalidades',
    texto: '«Creemos en el talento de cada atleta, y ofrecemos el camino ideal para desarrollarlo.»',
    // "Elige tu camino": los dos botones redondos de arriba (lo de cada modalidad está en modalidades.js)
    historia: {
      titulo: 'Elige tu camino',
      texto: 'Toque una modalidad para conocerla.',
      // al final de la página: el siguiente paso del recorrido
      siguiente: 'Toque la modalidad que más le guste y, al final de su ficha, escójala como la suya.',
      siguienteElegida: 'Ya escogió {modalidad}. ¡Sigamos con la sede!', // si ya había escogido una
      siguienteBoton: 'Escoger sede',
      // la hoja de cada modalidad (como el Canva de la academia)
      gimnasia: 'Gimnasia rítmica',
      tarjetas: {
        objetivos: 'Objetivos',
        compromiso: 'Compromiso y responsabilidad',
        inversion: 'Inversión',
        actividades: 'Actividades que participan',
        perfil: 'Perfil ideal',
      },
      cierre: 'Descubra los horarios que tenemos para esta modalidad', // con sede
      verHorarios: 'Ver horarios', // con sede: va directo a los horarios de esta modalidad en esa sede
      // si ya escogió modalidad (el texto va en Eyeful: sin tildes)
      cierreEsLaSuya: '¡Esta es su modalidad!',
      cierreOtra: 'Su modalidad es {modalidad}', // escogió la otra: esta hoja solo se ve (va en Eyeful: sin tildes)
      seguirMatricula: 'Seguir con la matrícula',
      seguirSede: 'Seguir: escoger sede',
      verOtra: 'Ver modalidad', // "Ver modalidad Competitiva" o "Ver modalidad Recreativa"
      elegir: 'Elegir esta modalidad', // sin sede: la escoge como su modalidad (y sigue a escoger la sede)
      cierreSinSede: 'Escoja esta modalidad y le ayudamos con el siguiente paso', // va en Eyeful: sin tildes ni ¿?
    },
    quiz: {
      titulo: '¿No sabe cuál escoger?',
      texto: 'Responda 3 preguntas rápidas y le sugerimos una.',
      preguntas: [
        { texto: '¿Qué buscan?', opciones: [['Divertirse y aprender', 'recreativa'], ['Entrenar para competir', 'competitiva']] },
        { texto: '¿Cuánto tiempo pueden dedicarle?', opciones: [['1 hora por semana', 'recreativa'], ['Varias horas y competencias', 'competitiva']] },
        { texto: '¿Tiene experiencia en gimnasia?', opciones: [['Todavía no', 'recreativa'], ['Sí, ya entrena', 'competitiva']] },
      ],
      resultado: 'Le sugerimos la modalidad',
    },
  },

  matricula: {
    notaSinHoja: 'La matrícula en línea no está conectada: al final, envíenos el mensaje por WhatsApp.',
  },

  // Las preguntas de la matrícula (las del formulario de Google de la academia), una cosa por pantalla.
  formulario: {
    correo: {
      titulo: 'Su correo',
      texto: 'Empecemos. Ahí le llega la información de la academia.',
      etiqueta: 'Correo electrónico',
    },
    // el aviso de privacidad, donde se escribe el primer dato (borrador: lo tiene que revisar la academia)
    privacidad: {
      corto: 'Usamos sus datos y los de la atleta solo para la matrícula y su participación en la academia.',
      ver: 'Aviso de privacidad',
      puntos: [
        ['Quién los recibe', 'La Academia de Gimnasia Rítmica Meraki. Solo los ve el personal autorizado de la academia.'],
        ['Qué le pedimos', 'Datos de contacto y documento de la persona encargada; datos de la atleta, incluida la información de salud que usted indique; y el comprobante de pago.'],
        ['Para qué', 'Para tramitar la matrícula y el pago, comunicarnos con la familia y cuidar a la atleta en los entrenamientos.'],
        ['Dónde se guardan', 'En servicios digitales que usa la academia (Supabase y Google Drive), que pueden tener sus servidores fuera de Costa Rica.'],
        ['Mientras la llena', 'Para que no pierda lo que lleva si se cierra la página, una parte (nombres, correo y teléfonos) queda guardada en esta pestaña hasta que envíe la matrícula o la cierre. Documentos, fecha de nacimiento, dirección y salud no se guardan ahí.'],
        ['Fotos y videos', 'La autorización se le pregunta aparte, más adelante. Usted decide.'],
        ['Sus derechos', 'Puede pedir ver, corregir o eliminar sus datos y los de la atleta por WhatsApp al 7279-6033.'],
      ],
      nota: 'Sin los datos obligatorios no podemos completar la matrícula. Al continuar, usted acepta que los usemos como se explica aquí.',
    },
    // si la página se cerró a medias y se recuperó el borrador
    recuperado: {
      titulo: 'Recuperamos su matrícula.',
      texto: 'Por seguridad no guardamos documentos, fecha de nacimiento, dirección ni salud: le pedimos solo eso otra vez.',
      pago: 'Si ya hizo el SINPE, no pague de nuevo: al final adjunte ese mismo comprobante.',
    },
    reglamento: {
      titulo: 'Reglamento 2027',
      texto: 'Antes de completar esta matrícula, es responsabilidad de quien la llena leer con atención el reglamento interno de la academia.',
      leer: 'Leer el Reglamento Meraki 2027 (PDF)',
      enlace: 'assets/docs/reglamento-meraki-2027.pdf',
      pregunta: 'He leído y comprendido el reglamento de la Academia de Gimnasia Rítmica Meraki y con seguridad puedo indicar que:',
      compromisos: [
        'Tengo claras las fechas estipuladas para el pago de la mensualidad.',
        'Me queda claro que los días feriados no hay clase, y las fechas de salida y entrada de vacaciones.',
        'Soy consciente de cómo debe ir la atleta a sus clases y qué debe llevar.',
        'Me comprometo a llevar a la atleta a tiempo y sin falta a sus entrenamientos.',
        'Leí y comprendí el Reglamento Meraki 2027, que incluye las normas de ética y convivencia, y soy consciente de que si lo incumplimos no podremos asistir más a la academia.',
      ],
    },
    responsable: {
      titulo: 'Persona encargada de la matrícula',
      texto: 'Sus datos, como persona adulta responsable que realiza esta matrícula. Los datos de la atleta se piden más adelante.',
    },
    // Competitiva: ¿es nueva o ya entrena? ({entradas}: "Pre Nivel (6–7 años) o Nivel 1 (8–15 años)")
    nivel: {
      titulo: '¿Ya entrena en competitiva?',
      texto: 'Así le mostramos solo los grupos que le tocan.',
      nueva: ['Es nueva en competitiva', 'Empieza en {entradas}, según su edad.'],
      yaEntrena: ['Ya entrena en competitiva con Meraki', 'Escoja el nivel que le indicó la entrenadora para este año.'],
      noSabe: '¿No sabe en qué nivel quedó?',
      preguntar: 'Pregúntenos por WhatsApp',
      preguntarMsj: 'Hola, quiero matricular a mi atleta en competitiva en la sede de {sede}, pero no sé en qué nivel quedó.',
      // si viene de Horarios con un grupo de nivel (Nivel 2 en adelante)
      confirmaTitulo: '¿Ya está en {grupo}?',
      confirmaTexto: '{grupo} es para atletas que la entrenadora ya ubicó en ese nivel.',
      confirmaSi: ['Sí, ya está en {grupo}', 'La entrenadora la ubicó en este nivel.'],
      confirmaNo: ['No, es nueva en competitiva', 'Todavía no ha entrenado en competitiva con Meraki.'],
      confirmaNueva: 'Las atletas nuevas en competitiva empiezan en {entradas}, según su edad. Ahí puede escoger su grupo.',
      verEntradas: 'Ver grupos para nuevas',
      // la pantalla para escoger el nivel (las que ya entrenan), antes de ver su horario
      elegirTitulo: '¿En qué nivel está?',
      elegirTexto: 'Toque el nivel que le indicó la entrenadora para este año y le mostramos su horario.',
      sello: ['Nueva', 'Ya entrena'],
      escoger: 'Escoger',
    },
    suGrupo: {
      titulo: 'Su grupo',
      texto: 'Revise que sea el grupo que quiere. Si no, vuelva a Horarios y escoja otro.',
      cambiar: 'Escoger otro grupo',
      dia: 'Día de clase',
      // en Competitiva: textoNivelDias si el nivel deja escoger días (Nivel 1: salen solo los escogidos); si no, textoNivel (salen todos)
      tituloNivel: 'Su nivel',
      textoNivel: 'Revise que sea su nivel. Estos son todos los días y horas en que su nivel tiene clases: no tiene que escoger días ahora, las horas por semana se coordinan con la entrenadora.',
      textoNivelDias: 'Revise que sea su nivel, con los días que escogió. Si no, vuelva y escoja otra opción.',
      cambiarNivel: 'Escoger otro nivel',
    },
    atleta: {
      titulo: 'La atleta',
      texto: 'Los datos de la niña o el niño que se matricula.',
      nac: 'Fecha de nacimiento',
      edad: 'Tiene {edad} años: {grupo} es para {rango}. ¡Perfecto!',
      edadNivel: 'Tiene {edad} años y va en {grupo}. ¡Perfecto!',
      noCalza: 'Según la fecha, tiene {edad} años, y {grupo} es para {rango}. Revise la fecha o vuelva a escoger la edad para buscar el grupo que le toca.',
      otraEdad: 'Volver a escoger la edad',
      salud: '¿Padece de alguna enfermedad o condición?',
      saludDetalle: 'Indique cuál, si toma medicamento o si debe tener alguna precaución durante el entrenamiento.',
      lesiones: '¿Ha sufrido lesiones o quebraduras?',
      lesionesDetalle: 'Indique cuáles.',
      sangre: 'Tipo de sangre',
      sangreOpciones: ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', 'No lo sé'],
      mano: '¿Con cuál mano pinta, escribe o lanza la pelota?',
      manoOpciones: ['Derecha', 'Izquierda'],
      direccion: 'Dirección de la atleta',
      provincia: 'Provincia',
      canton: 'Cantón',
      distrito: 'Distrito',
      escoja: 'Escoja…',
      exacta: 'Dirección exacta',
      exactaOpcional: '(opcional)',
      exactaAyuda: 'Las señas: barrio, calle, color de la casa…',
      centro: 'Centro educativo',
      centroAyuda: 'La escuela, colegio o kínder donde estudia. Si todavía no estudia, escriba «No estudia».',
    },
    // la nacionalidad y el documento (de la atleta y de quien llena): la cédula se acomoda según lo que escoja
    documento: {
      nacionalidad: 'Nacionalidad',
      opciones: [['Costarricense', 'Costarricense'], ['Otro país', 'De otro país']],
      pais: '¿De qué país?',
      tipo: 'Documento de identidad',
      tipos: [['DIMEX', 'DIMEX'], ['Pasaporte', 'Pasaporte']],
      tipoAyuda: 'Si vive en Costa Rica con residencia, es el DIMEX. Si no, el pasaporte.',
      dimex: 'Número de DIMEX',
      dimexAyuda: '11 o 12 números, sin guiones.',
      pasaporte: 'Número de pasaporte',
      pasaporteAyuda: 'Tal como aparece en el pasaporte.',
    },
    // la pantalla de después de la atleta: sangre, mano, centro educativo y salud
    detalles: {
      titulo: 'Un poquito más de ella',
      texto: 'Para cuidarla bien en cada entrenamiento.',
      sangreAyuda: 'Toque su gotita.',
      manoAyuda: 'La que más usa.',
    },
    familia: {
      titulo: 'La familia',
      texto: 'Hasta 3 personas por atleta: la mamá, el papá y un encargado o encargada.',
      roles: { madre: 'Mamá', padre: 'Papá', encargado: 'Encargado(a)' },
      agregar: 'Agregar familiar',
      quitar: 'Quitar',
      parentesco: 'Parentesco con la atleta',
      parentescoAyuda: 'Por ejemplo: abuela, tía, madrina…',
      whatsTitulo: 'Grupo de WhatsApp',
      // al grupo de WhatsApp de la academia se agregan 1 o 2 personas por atleta; la familia escoge quiénes
      whatsTexto: '¿A quién agregamos al grupo de la academia? Toque 1 o 2 personas. Cada familiar que agregue arriba va saliendo aquí.',
    },
    fotos: {
      titulo: 'Autorización para la publicación de imágenes de la atleta',
      texto: 'La Academia de Gimnasia Rítmica Meraki solicita el consentimiento al padre o encargado de la atleta para la publicación de fotografías o grabaciones de las atletas durante la práctica de la disciplina en entrenamientos, competencias y otras actividades donde participe. La difusión de las mismas será con fines publicitarios, informativos o pedagógicos y serán utilizados en las plataformas de redes sociales de la academia.',
      si: 'Sí doy consentimiento',
      no: 'No doy consentimiento',
    },
    // varias hermanas en una sola matrícula ({pct}: el porcentaje de la beca, que se cambia en el panel de la academia)
    hermanas: {
      otra: 'Matricular a otra atleta',
      otraTexto: 'Hasta {max} en total, sin repetir los datos de la familia y con la beca de hermanas ({pct}% en todas las mensualidades).',
      otraSinBeca: 'Hasta {max} en total, sin repetir los datos de la familia.',
      // la pantalla que pregunta si va a matricular a otra (con una sola atleta)
      pregunta: '¿Va a matricular a otra atleta?',
      preguntaTexto: 'Ya quedaron los datos de {nombre}. Si tiene otra hija, matricúlela de una vez: es un solo pago y no se repiten los datos de la familia.',
      preguntaBeca: 'Además se le aplica la beca de hermanas: {pct}% en todas las mensualidades.',
      yaPago: 'Ya adjuntó el comprobante de este monto. Para matricular a otra atleta, termine esta matrícula y haga otra.',
      si: ['Sí, a otra más', 'Solo le pedimos los datos de ella.'],
      no: ['No, solo a ella', 'Sigamos con lo que va a pagar.'],
      atleta: 'Atleta {n}',
      sinRepetir: 'los datos de la familia ya están, solo faltan los de ella.',
      cancelar: 'No agregar otra atleta',
      resumenTitulo: 'Sus {n} atletas',
      resumenTexto: 'Revise que los datos de cada una estén bien. En la pantalla que sigue ve lo que va a pagar.',
      editar: 'Editar',
      quitar: 'Quitar',
      seguro: '¿Seguro? Toque otra vez',
      alPago: 'Continuar',
      pagan: 'Al matricularlas paga',
      beca: 'Beca de hermanas',
      becaTitulo: '¡Qué lindo, vienen juntas!',
      becaTexto: 'Beca de hermanas: {pct}% menos en todas las mensualidades. La academia la aprueba al revisar la matrícula.',
      alFinal: 'La beca de hermanas queda en proceso de aprobación: la academia la confirma al revisar la matrícula.',
      mismaCedula: 'Ese documento ya es de {nombre}. Revise el número.',
      sinCampo: 'En {grupo} no hay campo para todas las atletas que está matriculando. Escoja otro grupo.',
    },
    // los descuentos que le tocan (promoción, beca de hermanas y códigos) y la suma, antes del pago
    cuenta: {
      titulo: 'Lo que va a pagar',
      texto: 'La matrícula y la primera mensualidad.',
      descuentos: 'Sus descuentos',
      ahorra: 'Se ahorra {monto}',
      para: 'Para {nombre}',
      quitar: 'Quitar',
      alPago: 'Ir al pago',
      tengo: '¿Tiene un código de beca o descuento?',
      canjear: 'Canjear código',
      yaPago: 'Ya adjuntó el comprobante de este monto, por eso los descuentos no se pueden cambiar.',
    },
    // la pantalla para canjear un código (lo crean en el panel: Promociones y becas → Con código)
    codigo: {
      titulo: 'Canjear un código',
      texto: 'Escriba el código de beca o descuento que le dio la academia.',
      etiqueta: 'Su código',
      para: '¿Para cuál atleta es?',
      boton: 'Canjear',
      revisando: 'Revisando…',
      falta: 'Escriba el código.',
      noSirve: 'Ese código no existe, ya venció o ya se usó. Revise que esté bien escrito.',
      noAlcanza: 'Ese código ya lo está usando otra de sus atletas.',
      sinMejora: 'Ya tiene un descuento igual o mejor que el de este código (no se suman). El código no se gastó.',
      sinRed: 'No pudimos revisar el código. Intente otra vez.',
      noTiene: '¿No tiene un código?',
      noTieneTexto: 'Si le corresponde una beca especial, pídaselo a la academia.',
      pedir: 'Pedir el código por WhatsApp',
      pedirMsj: 'Hola, soy {responsable}. Estoy matriculando a {atletas} y quisiera solicitar un código de beca o descuento.',
      volver: 'Atrás',
    },
    pago: {
      titulo: 'El pago',
      nadaTitulo: 'No tiene que pagar nada',
      nadaTexto: 'Su descuento cubre todo. Solo falta terminar la matrícula.',
      texto: 'Haga el SINPE Móvil y adjunte el comprobante para terminar la matrícula.',
      monto: 'Monto a pagar',
      llenoSinPagar: 'No haga el SINPE todavía.',
      llenoPagado: 'La matrícula no se envió. Si ya hizo el SINPE, no pague de nuevo: escríbanos por WhatsApp al 7279-6033 y le ayudamos.',
      promoCambio: 'Un descuento cambió o ya terminó mientras llenaba la matrícula: ahora el total es {total}. Si ya pagó otro monto, no pague de nuevo: escríbanos por WhatsApp.',
      sinpe: 'SINPE Móvil',
      aNombre: 'A nombre de',
      transferencia: '¿Prefiere transferencia bancaria?',
      banco: 'Banco',
      cuenta: 'Número de cuenta',
      iban: 'Cuenta IBAN',
      cedula: 'Cédula',
      recordatorio: 'No olvide poner el código en el detalle o descripción del pago.',
      codigo: 'Código para el detalle del SINPE',
      codigoAyuda: 'Cópielo y péguelo en el detalle (o descripción) de la transferencia, así sabemos de quién es el pago.',
      copiar: 'Copiar código',
      copiado: '¡Copiado!',
      adjuntar: 'Comprobante del SINPE',
      adjuntarAyuda: 'Una foto o captura de pantalla (o un PDF).',
      escoger: 'Adjuntar comprobante',
      cambiar: 'Cambiar',
      grande: 'El archivo es muy grande (máximo {mb} MB).',
      tipo: 'Adjunte una imagen o un PDF.',
      terminar: 'Terminar matrícula',
    },
    // la pantalla final: el mensaje por WhatsApp y, de último, el comprobante del SINPE
    porWhatsapp: {
      solo: 'Enviar por WhatsApp',
      mensaje: '1. Enviar el mensaje',
      comprobante: '2. Enviar el comprobante',
      ayuda: 'Primero envíe el mensaje. Después vuelva aquí, toque el 2, escoja WhatsApp y el chat de la academia.',
      aMano: 'Al enviar el mensaje, adjunte también ahí el comprobante del SINPE como último mensaje.',
      listo: '¡Listo! Si ya lo envió en el chat de la academia, no falta nada más.',
      error: 'No se pudo abrir WhatsApp con el comprobante. Adjúntelo directamente en el chat de la academia.',
    },
    enviando: 'Enviando…',
    yaRecibida: 'Ya habíamos recibido esta matrícula, pero con datos distintos a los de ahora. No la envíe ni pague otra vez: escríbanos por WhatsApp y la corregimos.',
    otrosPrecios: 'Los precios o los horarios cambiaron. Recargue la página y revise el total. Si ya pagó, no pague de nuevo: escríbanos por WhatsApp.',
    noEnviada: 'No pudimos enviar la matrícula. Revise el internet y toque otra vez «Terminar matrícula»; si sigue sin salir, escríbanos por WhatsApp.',
  },

  precios: {
    iva: 'Los precios no incluyen I.V.A.',
  },
};
