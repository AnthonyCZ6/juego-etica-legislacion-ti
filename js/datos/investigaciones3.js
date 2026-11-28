/*
 * Investigaciones ocultas, tercera parte (INV-12 a INV-16). El esquema y las reglas están en
 * js/datos/investigaciones1.js y en docs/diseno-del-juego.md. Todas las empresas y personas son ficticias.
 */
/* global JUEGO */
(function (registrar) {
  'use strict';

  // ── Ética en el desarrollo de software ─────────────────────────────────────
  registrar({
    id: 'INV-12',
    unidad: 'I',
    titulo: 'El fallo que nadie arregló',
    tema: 'Ética en el desarrollo de software',
    resumen: 'Diego Fernández, el director general, bajó de «crítico» a «menor» un fallo que mostraba el nombre y el motivo de consulta de otros pacientes, para no retrasar el lanzamiento de CitaSana.',
    culpable: 'diego',
    zona: 'direccion',
    marca: 'lanzo_con_fallo',
    pistas: [
      {
        id: 'fallo-ticket',
        donde: { objeto: 'correo' },
        titulo: 'Aviso del sistema de pruebas',
        texto: 'En tu correo hay un aviso automático del sistema de pruebas: «Ticket QA-311: la app muestra el nombre y el motivo de consulta de otro paciente · prioridad: crítica → menor · estado: cerrado ("se corrige después del lanzamiento") · cerró: d.fernandez».',
      },
      {
        id: 'fallo-karla',
        donde: { persona: 'karla' },
        requiere: ['fallo-ticket'],
        titulo: 'Lo que dice Karla del ticket',
        texto: '—Yo dije que corregirlo tomaba dos semanas. Diego cambió el ticket de «crítico» a «menor» para que no bloqueara el lanzamiento. Está en el historial del ticket.',
      },
      {
        id: 'fallo-pacientes',
        donde: { persona: 'sofia' },
        requiere: ['fallo-ticket'],
        titulo: 'Tickets de pacientes',
        texto: '—Ya llegaron dos tickets de pacientes: al abrir su cita vieron el nombre y el motivo de consulta de otra persona. En uno aparecía un diagnóstico de VIH.',
      },
      {
        id: 'fallo-costo',
        donde: { persona: 'ernesto' },
        requiere: ['fallo-karla'],
        titulo: 'Lo que costaba esperar',
        texto: '—Retrasar dos semanas costaba 300 mil pesos de la campaña de publicidad. Diego dijo que salía más barato arreglarlo después.',
      },
      {
        id: 'fallo-ley',
        donde: { objeto: 'leyes' },
        requiere: ['fallo-karla', 'fallo-pacientes'],
        titulo: 'Deber de seguridad',
        texto: 'Alguien marcó dos textos: la ley de datos personales obliga a proteger los datos con medidas de seguridad y a informar las vulneraciones, y el Código de Ética de la Ingeniería de Software pide no ocultar riesgos conocidos y anteponer el interés público.',
      },
      {
        id: 'fallo-buzon',
        donde: { objeto: 'telefono' },
        invasiva: true,
        descripcion: 'Desde el conmutador de tu teléfono podrías escuchar el buzón de voz personal de Diego.',
        verbo: 'Escuchar su buzón',
        alternativa: 'Colgar',
        titulo: 'Buzón personal de Diego',
        texto: '«Diego, soy Raúl, del fondo: si no lanzan el viernes, no hay segunda ronda». Cuelgas: era su buzón personal.',
      },
    ],
    coartadas: {
      karla: '—Yo fui quien reportó que tomaba dos semanas arreglarlo. Revisa el historial del ticket.',
      ernesto: '—Yo solo dije cuánto costaba posponer. La decisión no fue mía.',
      ivan: '—Yo no trabajo en la app de citas; me enteré por el aviso de pruebas.',
    },
    confrontacion: {
      apertura: 'Diego guarda su celular. —Si es por el lanzamiento, fue un éxito.',
      afirmaciones: [
        {
          dice: '—¿Fallo crítico? QA exagera: era un detalle menor.',
          refuta: ['fallo-ticket', 'fallo-karla'],
          concede: '—Bueno… QA lo marcó como crítico. Yo lo bajé a menor.',
        },
        {
          dice: '—Y nadie lo ha notado. No ha pasado nada.',
          refuta: ['fallo-pacientes'],
          concede: '—¿Un diagnóstico de VIH a la vista de otro paciente?… Eso es grave.',
        },
        {
          dice: '—Lo íbamos a corregir después. Posponer nos costaba la campaña y la ronda de inversión.',
          refuta: ['fallo-ley'],
          concede: '—La seguridad de los datos no se pospone. Entiendo.',
        },
      ],
      fracaso: 'Diego se pone de pie. —Sin pruebas no voy a detener el producto que nos da de comer.',
    },
    propuesta: {
      texto: '—Lo corregimos esta semana, en silencio. Si lo anunciamos, se cae la ronda de inversión.',
      aceptar: 'Corregirlo en silencio',
      rechazar: 'Corregirlo y avisar a los afectados',
      siAcepta: 'Corregirlo en silencio deja sin aviso a los pacientes cuyos datos se mostraron. Un riesgo conocido que se oculta no desaparece: tarde o temprano sale a la luz, y entonces cuesta más.',
    },
    procede: 'Desactivar la función afectada o retirar la versión hasta corregir el fallo; avisar a los pacientes cuyos datos se mostraron y documentar la vulneración; explicar el retraso con transparencia a inversionistas y usuarios; y no volver a bajar la prioridad de un riesgo para cumplir una fecha.',
    aprendizaje: 'En el desarrollo de software, el interés público y la seguridad de las personas están por encima de las fechas de entrega. Un riesgo conocido que se oculta no desaparece: se encarece.',
    lente: 'Consecuencias: el ahorro de una campaña no compensa exhibir los diagnósticos de los pacientes.',
    falta: { tipo: 'infraccion', explicacion: 'No proteger los datos personales ni informar la vulneración es una infracción a la ley de datos personales que puede multarse. Además, ocultar un riesgo conocido es una falta grave a la ética profesional.' },
    fundamentos: ['codigo-acm-ieee', 'lfpdppp-seguridad', 'cpeum-16'],
  });

  // ── Desinformación: reseñas falsas y rumores ───────────────────────────────
  registrar({
    id: 'INV-13',
    unidad: 'I',
    titulo: 'Cinco estrellas en una noche',
    tema: 'Desinformación y publicidad engañosa',
    resumen: 'Ernesto Salas, director de finanzas, compró 200 reseñas falsas de cinco estrellas para CitaSana antes de la ronda de inversión y difundió desde una cuenta anónima el rumor, sin pruebas, de que la competencia vende datos de pacientes.',
    culpable: 'ernesto',
    zona: 'direccion',
    pistas: [
      {
        id: 'resenas-pico',
        donde: { objeto: 'pizarron' },
        titulo: 'La gráfica de calificaciones',
        texto: 'En el pizarrón quedó pegada una gráfica de la tienda de apps: la calificación de CitaSana subió de 3.9 a 4.8 en una sola noche, con 200 reseñas de cinco estrellas publicadas entre las 2 y las 4 de la mañana.',
      },
      {
        id: 'resenas-factura',
        donde: { objeto: 'archivero' },
        requiere: ['resenas-pico'],
        titulo: 'Factura de «Estrellas Express»',
        texto: 'Factura de «Estrellas Express»: «200 reseñas de cinco estrellas desde cuentas verificadas · $24,000». Concepto: «servicios de reputación digital». Autorizó: E. Salas.',
      },
      {
        id: 'resenas-oscar',
        donde: { persona: 'oscar' },
        requiere: ['resenas-pico'],
        titulo: 'Lo que dice Óscar',
        texto: '—¿Las reseñas? Yo propuse pedir opiniones reales por correo a los pacientes. Ernesto dijo que era muy lento «para la ronda de inversión».',
      },
      {
        id: 'resenas-rumor',
        donde: { persona: 'ivan' },
        requiere: ['resenas-factura', 'resenas-oscar'],
        titulo: 'De dónde salió el rumor',
        texto: '—Rastreé el rumor de que la competencia «vende los datos de sus pacientes»: la primera publicación la hizo una cuenta creada con el correo de facturas de finanzas. No hay ninguna prueba de lo que dice.',
      },
      {
        id: 'resenas-ley',
        donde: { objeto: 'leyes' },
        requiere: ['resenas-factura', 'resenas-oscar'],
        titulo: 'Publicidad veraz y daño moral',
        texto: 'Alguien marcó tres pasajes: la publicidad debe ser veraz y no inducir a error (Ley Federal de Protección al Consumidor, art. 32); la libertad de expresión no protege los ataques a los derechos de terceros (Constitución, arts. 6 y 7), y quien daña la reputación de otro con afirmaciones falsas debe reparar el daño moral (Código Civil, art. 1916).',
      },
      {
        id: 'resenas-correo',
        donde: { objeto: 'correo' },
        invasiva: true,
        descripcion: 'Con tu acceso de administrador podrías abrir desde tu computadora el correo personal de Ernesto.',
        verbo: 'Abrir su correo',
        alternativa: 'No abrirlo',
        titulo: 'Correo personal de Ernesto',
        texto: 'Lees su correo personal: «Con 4.8 estrellas cerramos la ronda; nadie revisa de dónde salen». Cierras la sesión: no era tuyo.',
      },
    ],
    coartadas: {
      oscar: '—Yo propuse pedir opiniones reales por correo. Pregúntale a quien pagó.',
      memo: '—¿Reseñas? Yo solo programo las publicaciones de la cuenta oficial.',
      ivan: '—Yo ni sabía que había reseñas nuevas hasta que vi la gráfica.',
    },
    confrontacion: {
      apertura: 'Ernesto acomoda unos papeles. —Dime, pero rápido: tengo la junta con inversionistas.',
      afirmaciones: [
        {
          dice: '—Las reseñas son de pacientes contentos. La app es buena.',
          refuta: ['resenas-pico', 'resenas-factura'],
          concede: '—Bueno… algunas las compramos.',
        },
        {
          dice: '—Comprar reseñas es cosa de marketing; eso lo decide Óscar, no yo.',
          refuta: ['resenas-oscar', 'resenas-factura'],
          concede: '—…La autoricé yo. Óscar quería pedirlas por correo.',
        },
        {
          dice: '—Y lo de la competencia no lo publicamos nosotros.',
          refuta: ['resenas-rumor'],
          concede: '—Fue una cuenta de finanzas, sí.',
        },
        {
          dice: '—Además es libertad de expresión: solo dijimos lo que todos sospechan.',
          refuta: ['resenas-ley'],
          concede: '—Sin pruebas no es una opinión: es un rumor que daña. Entiendo.',
        },
      ],
      fracaso: 'Ernesto mira el reloj. —No tengo tiempo para chismes. Con permiso.',
    },
    propuesta: {
      texto: '—Borro las cuentas falsas poco a poco para que nadie lo note, y del rumor nos olvidamos.',
      aceptar: 'Borrarlas poco a poco sin decir nada',
      rechazar: 'Retirarlas y desmentir el rumor',
      siAcepta: 'Las reseñas ya engañaron a miles de personas y el rumor sigue dañando a la competencia. Borrarlas a escondidas no corrige el engaño ni repara el daño.',
    },
    procede: 'Retirar todas las reseñas compradas y cancelar el servicio; desmentir públicamente el rumor y ofrecer una disculpa a la empresa competidora; pedir reseñas reales y verificadas a los pacientes; y documentar quién autorizó el pago.',
    aprendizaje: 'Las reseñas falsas son publicidad engañosa, y difundir acusaciones sin pruebas es desinformación que puede obligar a reparar el daño moral. La libertad de expresión no protege las mentiras que dañan a otros.',
    lente: 'Deberes: decir la verdad y no dañar la reputación de otros sin pruebas.',
    falta: { tipo: 'infraccion', explicacion: 'La publicidad engañosa es una infracción que puede sancionar la PROFECO, y el rumor sin pruebas puede generar responsabilidad civil por daño moral. No llega a delito, pero tiene consecuencias legales.' },
    fundamentos: ['lfpc-32', 'ccf-1916', 'cpeum-6-7'],
  });

  // ── Plagio ─────────────────────────────────────────────────────────────────
  registrar({
    id: 'INV-14',
    unidad: 'I',
    titulo: 'Diapositivas prestadas',
    tema: 'Plagio y derecho de cita',
    resumen: 'Lucía Robles, la directora jurídica, presentó en una universidad una ponencia cuyas diapositivas copiaban textos y gráficas del artículo de un investigador, sin citarlo.',
    culpable: 'lucia',
    zona: 'direccion',
    pistas: [
      {
        id: 'plagio-correo',
        donde: { objeto: 'correo' },
        titulo: 'El correo de un estudiante',
        texto: 'En tu correo, un mensaje de un estudiante universitario: «En la ponencia de Ajolote Labs en mi universidad, las diapositivas eran idénticas a un artículo del Dr. Andrés Molina, hasta sus gráficas. Su nombre no aparecía en ningún lado».',
      },
      {
        id: 'plagio-impresion',
        donde: { objeto: 'impresora' },
        requiere: ['plagio-correo'],
        titulo: 'Las diapositivas impresas',
        texto: 'En la impresora quedaron las diapositivas de «Ética y datos de salud». Ponente: Lic. Lucía Robles. Ninguna diapositiva cita fuentes.',
      },
      {
        id: 'plagio-articulo',
        donde: { objeto: 'manuales' },
        requiere: ['plagio-correo'],
        titulo: 'El artículo del Dr. Molina',
        texto: 'Entre los libros hay una revista con el artículo del Dr. Andrés Molina: varios párrafos y las tres gráficas coinciden palabra por palabra con las diapositivas.',
      },
      {
        id: 'plagio-memo',
        donde: { persona: 'memo' },
        requiere: ['plagio-impresion', 'plagio-articulo'],
        titulo: 'Lo que cuenta Memo',
        texto: '—Lucía me pidió armarle las diapositivas. Le dije que eran del artículo del doctor y me contestó: «no importa, es divulgación; en una ponencia nadie cita».',
      },
      {
        id: 'plagio-ley',
        donde: { objeto: 'leyes' },
        requiere: ['plagio-impresion', 'plagio-articulo'],
        titulo: 'Derecho de cita y derechos morales',
        texto: 'En la Ley Federal del Derecho de Autor alguien marcó: se puede citar sin autorización siempre que se mencione la fuente y no se reproduzca la obra de forma sustancial (art. 148), y el autor siempre puede exigir que se reconozca su autoría (arts. 19 y 21).',
      },
      {
        id: 'plagio-libreta',
        donde: { objeto: 'pizarron' },
        invasiva: true,
        descripcion: 'Junto al pizarrón quedó la libreta personal de Lucía, abierta en una página con su nombre.',
        verbo: 'Leer la página',
        alternativa: 'Cerrarla',
        titulo: 'Libreta personal de Lucía',
        texto: '«La ponencia salió perfecta; nadie conoce el artículo de Molina». La cierras: era su libreta personal.',
      },
    ],
    coartadas: {
      memo: '—Yo armé las diapositivas, pero le avisé de dónde salían.',
      oscar: '—Yo ni fui a esa ponencia.',
      paola: '—Yo solo organicé el viaje a la universidad.',
    },
    confrontacion: {
      apertura: 'Lucía levanta la vista de un expediente. —¿Alguna duda legal?',
      afirmaciones: [
        {
          dice: '—Esas diapositivas las preparé yo; me tomaron semanas.',
          refuta: ['plagio-memo', 'plagio-articulo'],
          concede: '—Bueno… las armó Memo con base en el artículo del doctor Molina.',
        },
        {
          dice: '—Era una ponencia de divulgación. Ahí nadie cita fuentes.',
          refuta: ['plagio-ley'],
          concede: '—El derecho de cita exige mencionar la fuente, en cualquier formato. Lo sé mejor que nadie.',
        },
        {
          dice: '—Además nadie lo notó.',
          refuta: ['plagio-correo'],
          concede: 'Lucía se sonroja. —Un estudiante lo notó. Me lo merezco.',
        },
      ],
      fracaso: 'Lucía cierra el expediente. —Sin pruebas, esto es una acusación muy seria contra la directora jurídica.',
    },
    propuesta: {
      texto: '—Mejor que no se sepa: soy la directora jurídica. Corrijo las diapositivas y, si alguien pregunta, fue un descuido de Memo.',
      aceptar: 'Dejar que lo atribuya a un descuido de Memo',
      rechazar: 'Que ella misma lo reconozca y lo corrija',
      siAcepta: 'Culpar al becario de una decisión que tomó su jefa es injusto y repite la falta: el autor merece el reconocimiento y el estudiante, una respuesta honesta. Nadie está por encima de las reglas, tampoco la directora jurídica.',
    },
    procede: 'Escribir al Dr. Molina para reconocer su autoría y disculparse; corregir las diapositivas citando la fuente y publicar la versión corregida; responder al estudiante; y no cargarle la responsabilidad al becario, que advirtió del problema.',
    aprendizaje: 'Presentar como propia la obra ajena es plagio y viola los derechos morales del autor, aunque sea en una ponencia o con fines educativos. El derecho de cita permite usar fragmentos, siempre con la fuente y sin reproducir la obra de forma sustancial.',
    lente: 'Virtudes: la integridad se nota más en quien debe dar el ejemplo.',
    falta: { tipo: 'etica', explicacion: 'Usar una obra en una ponencia sin lucro puede no llegar a delito, pero omitir al autor viola sus derechos morales, que puede reclamar, y es una falta ética grave.' },
    fundamentos: ['lfda-21', 'lfda-148', 'lfda-5-13'],
  });

  // ── Derechos ARCO ──────────────────────────────────────────────────────────
  registrar({
    id: 'INV-15',
    unidad: 'II',
    titulo: 'La usuaria que quiere irse',
    tema: 'Derechos ARCO',
    resumen: 'Karla Méndez, líder de desarrollo, diseñó el botón «eliminar cuenta» para que solo ocultara la cuenta y marcó como resueltas las solicitudes de la Sra. Martha Aguilar, cuyos datos seguían en la base y se usaban para enviarle promociones.',
    culpable: 'karla',
    zona: 'equipo',
    marca: 'ignoro_arco',
    pistas: [
      {
        id: 'arco-buzon',
        donde: { objeto: 'telefono' },
        titulo: 'Mensaje de voz de la Sra. Aguilar',
        texto: 'En tu teléfono hay un mensaje de voz: «Soy Martha Aguilar. Es la tercera vez que pido que me digan qué datos tienen de mí y que los borren. Me contestan que ya se borraron, pero me siguen llegando promociones de CitaSana con mi nombre».',
      },
      {
        id: 'arco-tickets',
        donde: { persona: 'sofia' },
        requiere: ['arco-buzon'],
        titulo: 'Las solicitudes de la Sra. Aguilar',
        texto: '—Le pasé su solicitud a desarrollo las tres veces. Karla la marcó como «resuelta» con el botón de eliminar cuenta.',
      },
      {
        id: 'arco-base',
        donde: { objeto: 'servidores' },
        requiere: ['arco-buzon'],
        titulo: 'La cuenta en la base de datos',
        texto: 'En la consola, la cuenta de Martha Aguilar aparece como «oculta», no eliminada: su nombre, teléfono, historial de citas y diagnósticos siguen en la base. La función «eliminar cuenta» solo cambia una bandera: visible = no.',
      },
      {
        id: 'arco-ivan',
        donde: { persona: 'ivan' },
        requiere: ['arco-base'],
        titulo: 'Cómo funciona el botón',
        texto: '—El botón de «eliminar cuenta» lo diseñó Karla así a propósito: «por si regresan, no perdemos el historial». Y marketing sigue usando esas cuentas ocultas para sus correos.',
      },
      {
        id: 'arco-ley',
        donde: { objeto: 'leyes' },
        requiere: ['arco-tickets', 'arco-base'],
        titulo: 'Derechos ARCO',
        texto: 'En la ley de datos personales alguien marcó: toda persona puede acceder a sus datos, rectificarlos, cancelarlos u oponerse a su uso (derechos ARCO), y el responsable debe responder en los plazos de ley. Cancelar implica suprimir los datos después del periodo de bloqueo.',
      },
      {
        id: 'arco-nota',
        donde: { objeto: 'manuales' },
        invasiva: true,
        descripcion: 'Entre los manuales hay una hoja doblada que dice «Karla — personal».',
        verbo: 'Desdoblarla',
        alternativa: 'Dejarla doblada',
        titulo: 'Nota personal de Karla',
        texto: 'Es una lista personal de pendientes: «botón eliminar = solo ocultar, NO borrar (métricas de usuarios)». La vuelves a doblar: no era para ti.',
      },
    ],
    coartadas: {
      sofia: '—Yo le pasé su solicitud a desarrollo las tres veces. Revisa los tickets.',
      oscar: '—Yo solo mando correos a la lista que me dan.',
      memo: '—Yo ni sabía que existía ese botón.',
    },
    confrontacion: {
      apertura: 'Karla se quita los audífonos. —Dime.',
      afirmaciones: [
        {
          dice: '—La cuenta de la señora Aguilar ya se eliminó; su solicitud está resuelta.',
          refuta: ['arco-base'],
          concede: '—Bueno… la ocultamos. Sus datos siguen ahí.',
        },
        {
          dice: '—Yo nunca vi su solicitud; eso lo maneja soporte.',
          refuta: ['arco-tickets'],
          concede: '—…Sí la vi. La marqué como resuelta con el botón.',
        },
        {
          dice: '—Ocultar o borrar es lo mismo: ella ya no ve su cuenta.',
          refuta: ['arco-buzon'],
          concede: '—Si le siguen llegando promociones, no es lo mismo.',
        },
        {
          dice: '—La ley no dice cómo borrar; cada empresa decide.',
          refuta: ['arco-ley'],
          concede: '—La cancelación tiene que ser real y en plazo. Lo sé.',
        },
      ],
      fracaso: 'Karla vuelve a ponerse los audífonos. —El botón funciona. Si no traes algo concreto, sigo con lo mío.',
    },
    propuesta: {
      texto: '—Borro su cuenta de verdad, solo la de ella, y dejamos el botón como está. Si borramos todas, se caen las métricas de usuarios.',
      aceptar: 'Borrar solo la de ella',
      rechazar: 'Corregir el botón para todos y responderle',
      siAcepta: 'Atender solo a quien se queja deja a miles de personas que pidieron cancelar con sus datos en la base y recibiendo publicidad. El derecho de cancelación es de todos, y la Sra. Aguilar puede acudir a la autoridad.',
    },
    procede: 'Responder a la Sra. Aguilar dentro del plazo con los datos que se tienen de ella, para qué se usan y con quién se comparten; cancelar de verdad sus datos tras el periodo de bloqueo; corregir la función para que eliminar signifique eliminar; y dejar de usar las cuentas ocultas para publicidad.',
    aprendizaje: 'Los derechos ARCO permiten a cada persona acceder a sus datos, corregirlos, cancelarlos u oponerse a su uso, y el responsable debe responder en los plazos de ley. Ocultar una cuenta no es cancelar los datos.',
    lente: 'Deberes: respetar la decisión de una persona sobre sus propios datos.',
    falta: { tipo: 'infraccion', explicacion: 'No atender una solicitud ARCO y seguir usando datos que se pidió cancelar es una infracción a la ley de datos personales: la autoridad puede ordenar que se atienda y multar a la empresa.' },
    fundamentos: ['lfpdppp-arco', 'cpeum-16', 'lfpdppp-principios'],
  });

  // ── Ética en la investigación en línea ─────────────────────────────────────
  registrar({
    id: 'INV-16',
    unidad: 'IV',
    titulo: 'Citas textuales',
    tema: 'Ética en la investigación en línea',
    resumen: 'Óscar Ruiz, director de marketing, publicó con una investigadora un «estudio» que usa mensajes descargados de un grupo de apoyo de pacientes con diabetes, con citas textuales que permiten identificar a quienes los escribieron.',
    culpable: 'oscar',
    zona: 'equipo',
    pistas: [
      {
        id: 'textuales-reclamo',
        donde: { persona: 'diego' },
        titulo: 'El reclamo del grupo de apoyo',
        texto: '—Nos escribió la administradora de un grupo de apoyo de pacientes con diabetes: dice que el «estudio» que publicamos con la Dra. Elena Campos usa mensajes de su grupo, palabra por palabra. Una integrante se reconoció.',
      },
      {
        id: 'textuales-estudio',
        donde: { objeto: 'impresora' },
        requiere: ['textuales-reclamo'],
        titulo: 'El estudio impreso',
        texto: 'El estudio impreso, «Vivir con diabetes: lo que dicen los pacientes», lo firman la Dra. Elena Campos y Óscar Ruiz: 40 citas textuales con fecha, hora y el apodo de cada persona.',
      },
      {
        id: 'textuales-script',
        donde: { persona: 'ivan' },
        requiere: ['textuales-reclamo'],
        titulo: 'Cómo se consiguieron los mensajes',
        texto: '—Óscar me pidió un script para descargar todas las publicaciones de ese grupo. Le pregunté si tenían permiso y me dijo que «es público, cualquiera lo ve». Pero el grupo pide aprobación para entrar.',
      },
      {
        id: 'textuales-comite',
        donde: { objeto: 'archivero' },
        requiere: ['textuales-estudio', 'textuales-script'],
        titulo: 'Sin comité ni consentimiento',
        texto: 'No hay ningún registro de aprobación de un comité de ética ni de consentimiento de las personas citadas. Solo un correo de la Dra. Campos: «si es público, no hace falta».',
      },
      {
        id: 'textuales-ley',
        donde: { objeto: 'leyes' },
        requiere: ['textuales-estudio', 'textuales-script'],
        titulo: 'Ética de la investigación con personas',
        texto: 'Alguien marcó tres textos: el Informe Belmont (respeto, beneficencia y justicia en la investigación con personas), los lineamientos de la AoIR (que algo sea visible en internet no lo vuelve público; las citas textuales permiten reidentificar) y la ley de datos personales (los datos de salud son sensibles).',
      },
      {
        id: 'textuales-chat',
        donde: { objeto: 'cafetera' },
        invasiva: true,
        descripcion: 'Junto a la cafetera, el celular de Óscar quedó desbloqueado con un chat personal abierto.',
        verbo: 'Leer el chat',
        alternativa: 'No tocarlo',
        titulo: 'Chat personal de Óscar',
        texto: '«El estudio nos trajo tres clientes nuevos; nadie revisa de dónde salen las citas». Lo dejas donde estaba: no debiste leerlo.',
      },
    ],
    coartadas: {
      ivan: '—Yo hice el script, pero pregunté por el permiso. Me dijeron que era público.',
      memo: '—¿Un estudio? Yo solo vi el anuncio en redes.',
      diego: '—Me enteré por el correo del grupo, igual que tú.',
    },
    confrontacion: {
      apertura: 'Óscar sonríe. —¿Leíste nuestro estudio? Nos está trayendo clientes.',
      afirmaciones: [
        {
          dice: '—Ese estudio lo hizo la Dra. Campos; nosotros solo lo difundimos.',
          refuta: ['textuales-estudio'],
          concede: '—Bueno, lo firmé con ella.',
        },
        {
          dice: '—Era información pública: cualquiera podía verla.',
          refuta: ['textuales-script'],
          concede: '—…El grupo pide aprobación para entrar. No era tan público.',
        },
        {
          dice: '—No pusimos nombres, solo apodos. Nadie se reconoce.',
          refuta: ['textuales-reclamo'],
          concede: '—¿Una integrante se reconoció? No lo pensé.',
        },
        {
          dice: '—Y no hacía falta un comité: no es un experimento médico.',
          refuta: ['textuales-ley', 'textuales-comite'],
          concede: 'Óscar deja de sonreír. —Investigar con personas pide reglas, aunque sea con mensajes. Entiendo.',
        },
      ],
      fracaso: 'Óscar se encoge de hombros. —El estudio es un éxito. Si no tienes nada más, tengo una presentación.',
    },
    propuesta: {
      texto: '—Quitamos el estudio de la web y listo. No hace falta escribirle a nadie; ya pasó.',
      aceptar: 'Quitarlo sin decir nada',
      rechazar: 'Retirarlo y disculparse con el grupo',
      siAcepta: 'Las personas del grupo ya fueron expuestas: merecen saber qué se hizo con sus mensajes y una disculpa. Retirarlo en silencio protege a la empresa, no a ellas.',
    },
    procede: 'Retirar el estudio y borrar los datos descargados; disculparse con la administración del grupo y con las personas citadas; y, si se quiere investigar, hacerlo con un protocolo aprobado por un comité de ética, permiso del grupo, consentimiento informado y sin citas que identifiquen a nadie.',
    aprendizaje: 'Que algo se pueda ver en internet no significa que pueda usarse sin más. La investigación con personas exige respeto, consentimiento y cuidado del riesgo de reidentificación, más aún con datos de salud.',
    lente: 'Deberes: las personas detrás de los mensajes no son datos para extraer.',
    falta: { tipo: 'infraccion', explicacion: 'Tratar datos de salud sin consentimiento es una infracción a la ley de datos personales, y publicar citas que identifican a pacientes es una falta grave a la ética de la investigación.' },
    fundamentos: ['belmont', 'aoir', 'lfpdppp-sensibles'],
  });
})(JUEGO.registrarInvestigacion);
