/*
 * Investigaciones ocultas, segunda parte (INV-7 en adelante). El esquema y las reglas están en
 * js/datos/investigaciones1.js y en docs/diseno-del-juego.md. Todas las empresas y personas son ficticias.
 */
/* global JUEGO */
(function (registrar) {
  'use strict';
  // ── Auditoría de un modelo de crédito con sesgo ────────────────────────────
  registrar({
    id: 'INV-7',
    unidad: 'IV',
    titulo: 'Un modelo que no aprueba a todas',
    tema: 'Sesgo algorítmico y discriminación',
    resumen: 'Iván Torres, científico de datos, sabía que su modelo de crédito aprueba mucho menos a mujeres y a personas de colonias populares (usa el nombre y el código postal como sustitutos), escondió el reporte y lo iba a lanzar de todos modos.',
    culpable: 'ivan',
    zona: 'equipo',
    pistas: [
      {
        id: 'credito-pizarron',
        donde: { objeto: 'pizarron' },
        titulo: 'La presentación del modelo',
        texto: 'En el pizarrón quedó la presentación del modelo de crédito de la tienda: «92 % de precisión · lanzamiento el lunes». Abajo, alguien escribió con plumón y luego lo medio borró: «¿y las mujeres?».',
      },
      {
        id: 'credito-reporte',
        donde: { objeto: 'impresora' },
        requiere: ['credito-pizarron'],
        titulo: 'Reporte de equidad del modelo',
        texto: 'En la impresora hay un reporte marcado «NO DISTRIBUIR — I.T.»: «Aprobación con el mismo historial de pago: hombres 71 %, mujeres 38 %, colonias populares 22 %. Variables con más peso: código postal y nombre».',
      },
      {
        id: 'credito-karla',
        donde: { persona: 'karla' },
        requiere: ['credito-reporte'],
        titulo: 'Lo que vio Karla en el código',
        texto: '—Revisé el código del modelo para el lanzamiento: no usa la columna «sexo», pero sí el nombre y el código postal. Con el nombre adivina si eres mujer, y el código postal dice en qué colonia vives.',
      },
      {
        id: 'credito-diego',
        donde: { persona: 'diego' },
        requiere: ['credito-reporte'],
        titulo: 'Lo que dice Diego',
        texto: '—¿El modelo de Iván? Me dijo que estaba listo y que no había ningún problema. Nunca me enseñó ningún reporte de equidad.',
      },
      {
        id: 'credito-ley',
        donde: { objeto: 'leyes' },
        requiere: ['credito-karla', 'credito-diego'],
        titulo: 'Ley contra la discriminación',
        texto: 'Alguien marcó la Ley Federal para Prevenir y Eliminar la Discriminación: negar o restringir un servicio por sexo o condición social es discriminación. Al lado, dos notas: la UNESCO pide evaluar la IA para que no discrimine y con supervisión humana, y como el modelo también se venderá a una financiera de Madrid, allá aplica el Reglamento europeo de IA, que trata la evaluación de crédito como un uso de alto riesgo.',
      },
      {
        id: 'credito-historial',
        donde: { objeto: 'monitores' },
        invasiva: true,
        descripcion: 'Desde el panel de monitoreo, con tu acceso de administrador, podrías abrir el historial de navegación personal de Iván.',
        verbo: 'Abrir su historial',
        alternativa: 'No abrirlo',
        titulo: 'Historial personal de Iván',
        texto: 'Revisas su historial: búsquedas como «cómo ocultar sesgo en un modelo» y «lanzar antes de la auditoría». Cierras la ventana: espiar lo que alguien busca no te correspondía.',
      },
    ],
    coartadas: {
      diego: '—¿Yo? Iván me dijo que todo estaba bien. Si hay un problema con el modelo, es la primera vez que lo oigo.',
      karla: '—Yo no hice ese modelo; solo reviso el código antes de cada lanzamiento.',
      oscar: '—Yo solo voy a anunciar los créditos. Del modelo no sé nada.',
    },
    confrontacion: {
      apertura: 'Iván se ajusta los lentes. —Si es por el lanzamiento, todo va en tiempo.',
      afirmaciones: [
        {
          dice: '—El modelo es matemática pura: tiene 92 % de precisión. No discrimina a nadie.',
          refuta: ['credito-reporte'],
          ayuda: 'Una precisión alta no dice a quién afectan los errores. Busca resultados que comparen la aprobación entre grupos con el mismo historial de pago.',
          concede: '—Bueno… sí aprueba mucho menos a mujeres y a ciertas colonias.',
        },
        {
          dice: '—Pero nunca usé la variable «sexo». El modelo no sabe quién es mujer.',
          refuta: ['credito-karla'],
          ayuda: 'Quitar la variable «sexo» no basta si otras variables la sustituyen. Busca qué datos usa el modelo en realidad.',
          concede: '—…El nombre y el código postal hacen lo mismo. Lo sé.',
        },
        {
          dice: '—Además, Diego ya lo sabía y lo aprobó. Yo solo cumplo.',
          refuta: ['credito-diego'],
          ayuda: 'Dice que Diego lo aprobó. Busca si Diego conocía el problema antes de aprobarlo.',
          concede: '—No le enseñé el reporte. Quería llegar al lanzamiento.',
        },
        {
          dice: '—De todos modos, en México no hay ninguna ley sobre algoritmos.',
          refuta: ['credito-ley'],
          ayuda: 'Que no haya una ley de IA no deja a los algoritmos sin reglas: aplican las leyes vigentes. Busca qué dice la ley contra la discriminación.',
          concede: 'Iván suspira. —Discriminar es discriminar, lo haga una persona o un modelo.',
        },
      ],
      fracaso: 'Iván cierra su laptop. —Sin datos, esto es una opinión. El lunes lanzamos.',
    },
    propuesta: {
      texto: '—Lanzamos el lunes y en la versión 2 corrijo el sesgo. Si lo detenemos ahora, Diego me corre.',
      aceptar: 'Lanzarlo y corregir después',
      rechazar: 'Detenerlo y auditarlo antes',
      siAcepta: 'Lanzar sabiendo que discrimina significa que, desde el lunes, miles de mujeres y personas de colonias populares recibirían rechazos injustos. «Lo corrijo después» no repara a quienes ya fueron excluidos.',
    },
    procede: 'Detener el lanzamiento; auditar los datos y las variables sustitutas (nombre, código postal); medir la equidad del modelo en cada grupo; agregar una explicación y revisión humana de cada rechazo, y compartir el reporte con Dirección. Ocultar un riesgo conocido también es una falta profesional.',
    aprendizaje: 'Un modelo aprende los sesgos de sus datos. Quitar la variable «sexo» no basta si el nombre o el código postal la sustituyen, y la precisión global no dice si el sistema trata con equidad a cada grupo.',
    lente: 'Deberes: la no discriminación no se negocia por eficiencia ni por una fecha de lanzamiento.',
    falta: { tipo: 'infraccion', explicacion: 'Negar un servicio por sexo o condición social es discriminación prohibida por la ley, aunque lo decida un algoritmo. Ofrecerlo en Europa sin las garantías del Reglamento de IA expondría además a sanciones allá.' },
    fundamentos: ['cpeum-1', 'lfped', 'unesco-ia', 'ue-ia', 'mx-ia', 'codigo-acm-2018'],
  });

  // ── Libertad de expresión, sus límites y el doxing ─────────────────────────
  registrar({
    id: 'INV-8',
    unidad: 'II',
    titulo: 'Su dirección, en el foro',
    tema: 'Libertad de expresión, doxing y finalidad de los datos',
    resumen: 'Paola Núñez, de Recursos Humanos, abrió una cuenta anónima en el foro de CitaSana para publicar el domicilio y el celular de Daniela, una exempleada que criticó a la empresa con pruebas. Sacó los datos de su expediente laboral.',
    culpable: 'paola',
    zona: 'equipo',
    pistas: [
      {
        id: 'doxing-foro',
        donde: { persona: 'sofia' },
        titulo: 'Lo que pasó en el foro',
        texto: '—En el foro de CitaSana, Daniela, la exrecepcionista, publicó una crítica dura sobre los tiempos de espera, con capturas que lo prueban. Una hora después, una cuenta nueva, «VozAnónima», publicó su domicilio y su celular: «para que le pregunten en persona». Lo bajé, pero ya lo habían visto cientos.',
      },
      {
        id: 'doxing-capturas',
        donde: { persona: 'sofia' },
        requiere: ['doxing-ip', 'doxing-expediente'],
        titulo: 'Las capturas de Daniela',
        texto: '—Revisé las capturas que subió Daniela: coinciden con nuestros registros. Las citas sí se están retrasando más de lo que promete la app. Su crítica es dura, pero es cierta.',
      },
      {
        id: 'doxing-ip',
        donde: { objeto: 'monitores' },
        requiere: ['doxing-foro'],
        titulo: 'Registro de la cuenta anónima',
        texto: 'En el registro del foro: la cuenta «VozAnónima» se creó a las 10:14 desde la red interna de Ajolote Labs, en el equipo RH-01, el de Recursos Humanos.',
      },
      {
        id: 'doxing-expediente',
        donde: { objeto: 'archivero' },
        requiere: ['doxing-foro'],
        titulo: 'Expediente laboral de Daniela',
        texto: 'En el expediente laboral de Daniela están su domicilio nuevo, el que dio hace dos semanas para su finiquito, y su celular: son exactamente los que aparecieron en el foro. Ese expediente solo lo maneja Recursos Humanos.',
      },
      {
        id: 'doxing-ley',
        donde: { objeto: 'leyes' },
        requiere: ['doxing-ip', 'doxing-expediente'],
        titulo: 'Libertad de expresión y datos personales',
        texto: 'Alguien marcó dos pasajes: la Constitución protege la libre manifestación de las ideas, con límites como la vida privada y los derechos de terceros (arts. 6 y 7), y los datos personales solo pueden usarse para la finalidad para la que se recabaron (LFPDPPP).',
      },
      {
        id: 'doxing-sobre',
        donde: { objeto: 'papelera' },
        invasiva: true,
        descripcion: 'En el bote de basura hay un sobre cerrado, dirigido a Paola Núñez, que dice «personal y confidencial».',
        verbo: 'Abrir el sobre',
        alternativa: 'Dejarlo cerrado',
        titulo: 'Sobre personal de Paola',
        texto: 'Abres el sobre: es una carta de su abogado sobre la demanda laboral que Daniela le puso a la empresa. La vuelves a cerrar: no era tuya.',
      },
    ],
    coartadas: {
      sofia: '—Yo fui quien bajó la publicación con sus datos. Revisa la bitácora de moderación.',
      oscar: '—Para responder críticas tenemos la cuenta oficial. Jamás publicaría los datos de nadie.',
      memo: '—Yo ni tengo cuenta en ese foro.',
    },
    confrontacion: {
      apertura: 'Paola cierra una carpeta. —¿Vienes por algo del personal?',
      afirmaciones: [
        {
          dice: '—¿Una cuenta en el foro? No sé nada de foros; yo estoy en Recursos Humanos.',
          refuta: ['doxing-ip', 'doxing-expediente'],
          ayuda: 'Dice que no sabe nada del foro. Busca desde dónde se creó la cuenta anónima o quién tenía los datos que se publicaron.',
          concede: '—…Sí, la abrí yo. Quería que Daniela dejara de hablar mal de nosotros.',
        },
        {
          dice: '—Daniela publicó mentiras. Era difamación; había que pararla.',
          refuta: ['doxing-capturas'],
          ayuda: 'Dice que Daniela mintió. Antes de llamarlo difamación, busca si lo que publicó Daniela es cierto.',
          concede: '—Bueno… las capturas son reales. Pero nos hace quedar mal.',
        },
        {
          dice: '—Solo publiqué datos que ella misma nos dio. No inventé nada.',
          refuta: ['doxing-ley'],
          ayuda: 'Que Daniela diera sus datos a Recursos Humanos para su finiquito no autoriza a publicarlos (principio de finalidad). Busca los límites que marcan la Constitución y la ley de datos personales.',
          concede: '—Nos los dio para su contrato, no para esto. Lo sé.',
        },
      ],
      fracaso: 'Paola se pone de pie. —Si vas a acusar a Recursos Humanos, trae algo más que rumores.',
    },
    propuesta: {
      texto: '—La publicación ya se bajó. Si Daniela retira su crítica, nosotros nos olvidamos del asunto y aquí no pasó nada.',
      aceptar: 'Pedirle a Daniela que retire su crítica',
      rechazar: 'Disculparse con Daniela y dejar su crítica',
      siAcepta: 'Condicionar el asunto a que Daniela retire una crítica fundada es volver a intimidarla. Su crítica está protegida; lo que procede es reparar el daño de haber exhibido sus datos.',
    },
    procede: 'Mantener publicada la crítica de Daniela y conservar la evidencia de la publicación con sus datos; informarle que sus datos se expusieron, ofrecerle una disculpa y medidas de protección; aplicar medidas a quien usó el expediente laboral para otra finalidad, limitar quién puede consultarlo y publicar reglas claras de moderación.',
    aprendizaje: 'La crítica con pruebas está protegida por la libertad de expresión, aunque incomode a la empresa. Esa libertad tiene límites: exhibir el domicilio y el teléfono de alguien (doxing) ataca su vida privada. Y los datos de un expediente laboral solo sirven para la relación de trabajo.',
    lente: 'Virtudes: la reputación de una empresa se defiende mejorando, no callando ni intimidando a quien la critica.',
    falta: { tipo: 'infraccion', explicacion: 'Usar los datos de un expediente laboral para otra finalidad es una infracción a la ley de datos personales, y exhibir a alguien puede obligar a reparar el daño moral.' },
    fundamentos: ['cpeum-6-7', 'cpeum-16', 'lfpdppp-principios', 'ccf-1916'],
  });

  // ── Acceso ilícito con una cuenta que nadie cerró ──────────────────────────
  const PISTAS_DE_VPN = ['vpn-ip', 'vpn-visitas'];
  registrar({
    id: 'INV-9',
    unidad: 'III',
    titulo: 'La cuenta que nadie cerró',
    tema: 'Acceso ilícito a sistemas',
    resumen: 'Memo Ortiz, el becario, usó la cuenta de VPN de Rodrigo, un exempleado al que nunca le quitaron los accesos (la contraseña estaba en un post-it), y de madrugada borró la base de datos de producción. Luego dejó que todos culparan a Rodrigo.',
    culpable: 'memo',
    zona: 'servidores',
    pistas: [
      {
        id: 'vpn-karla',
        donde: { persona: 'karla' },
        titulo: 'Lo que cuenta Karla',
        texto: '—¿Supiste? Anoche, a las 3:02, alguien borró la base de datos de producción con la cuenta de VPN de Rodrigo, el que renunció enojado hace un mes. Nadie le quitó los accesos. Ya restauré el respaldo; todos dicen que fue él por venganza.',
      },
      {
        id: 'vpn-ip',
        donde: { objeto: 'monitores' },
        requiere: ['vpn-karla'],
        titulo: 'Detalle de la conexión',
        texto: 'En el detalle de la conexión de las 3:02: «usuario rodrigo.v · origen: red Wi-Fi interna de Ajolote Labs · equipo EQUIPO-05». Quien se conectó estaba dentro de la oficina, no en Monterrey, donde ahora vive Rodrigo.',
      },
      {
        id: 'vpn-visitas',
        donde: { objeto: 'libro-visitas' },
        requiere: ['vpn-karla'],
        titulo: 'Entradas fuera de horario',
        texto: 'En el registro de entradas fuera de horario: «M. Ortiz · entrada 01:40 · salida 03:30 · motivo: terminar pendientes». Nadie más entró esa madrugada.',
      },
      {
        id: 'vpn-postit',
        donde: { objeto: 'manuales' },
        requiere: PISTAS_DE_VPN,
        titulo: 'Un post-it olvidado',
        texto: 'Pegado debajo de un manual hay un post-it viejo con la letra de Rodrigo: «VPN: rodrigo.v / Ajolote2025!». Cualquiera que tomara ese manual podía verlo.',
      },
      {
        id: 'vpn-solicitud',
        donde: { persona: 'diego' },
        requiere: PISTAS_DE_VPN,
        titulo: 'Lo que dice Diego',
        texto: '—¿Memo? Hace dos semanas me pidió acceso de administrador a producción y le dije que no: es becario y no lo necesita para su trabajo.',
      },
      {
        id: 'vpn-ley',
        donde: { objeto: 'leyes' },
        requiere: ['vpn-postit', 'vpn-solicitud'],
        titulo: 'Acceso ilícito a sistemas',
        texto: 'En el Código Penal Federal alguien marcó el artículo 211 bis 1: se sanciona a quien, sin autorización, modifique, destruya o provoque la pérdida de información en sistemas protegidos por algún mecanismo de seguridad.',
      },
      {
        id: 'vpn-mensajes',
        donde: { objeto: 'laptops' },
        invasiva: true,
        descripcion: 'Entre las laptops viejas quedó la laptop personal de Memo, con su mensajería abierta.',
        verbo: 'Leer sus mensajes',
        alternativa: 'Cerrarla sin leer',
        titulo: 'Mensajes personales de Memo',
        texto: 'Lees sus mensajes: «Creo que borré algo en producción, jaja… nadie sabe que fui yo, todos creen que fue Rodrigo». Cierras la laptop: no te correspondía leerlos.',
      },
    ],
    coartadas: {
      karla: '—Yo restauré el respaldo. Mi sesión de anoche terminó a las 9 p. m.; revisa la bitácora.',
      ivan: '—Yo tengo acceso de lectura a la base, no de administrador. No podría borrarla aunque quisiera.',
      sofia: '—Me fui antes de la medianoche; está en el libro de visitas.',
    },
    confrontacion: {
      apertura: 'Memo se quita un audífono. —¿Ahora qué hice?',
      afirmaciones: [
        {
          dice: '—Fue Rodrigo, ¿no? Era su cuenta y se fue enojado.',
          refuta: ['vpn-ip', 'vpn-visitas'],
          ayuda: 'Culpa al exempleado. Busca desde dónde se hizo la conexión y quién estaba en la oficina a esa hora.',
          concede: '—…Bueno, la conexión salió de aquí. Sí, yo estaba en la oficina.',
        },
        {
          dice: '—Pero yo ni sé la contraseña de Rodrigo.',
          refuta: ['vpn-postit'],
          ayuda: 'Dice que no conocía la contraseña. Busca si la contraseña estaba al alcance de cualquiera.',
          concede: '—Estaba en un post-it debajo de un manual. Cualquiera la veía.',
        },
        {
          dice: '—Yo tenía permiso de entrar a producción; soy parte del equipo.',
          refuta: ['vpn-solicitud'],
          ayuda: 'Dice que tenía permiso. Busca quién decide los accesos a producción y qué le contestó.',
          concede: '—Diego me dijo que no… pero pensé que no era para tanto.',
        },
        {
          dice: '—Además no es delito: la empresa dejó la cuenta abierta.',
          refuta: ['vpn-ley'],
          ayuda: 'Que la cuenta siguiera abierta es un descuido de la empresa, no una autorización. Busca qué dice el Código Penal sobre entrar sin permiso a un sistema protegido.',
          concede: 'Memo traga saliva. —Borré información de un sistema protegido sin permiso… sí, suena grave.',
        },
      ],
      fracaso: 'Memo se vuelve a poner el audífono. —Todos saben que fue Rodrigo.',
    },
    propuesta: {
      texto: '—Ya se restauró el respaldo, ¿no? Si nadie dice nada, Rodrigo ni se entera y yo no pierdo la beca.',
      aceptar: 'Arreglarlo en silencio: ya se restauró todo',
      rechazar: 'Documentarlo y aclarar que no fue Rodrigo',
      siAcepta: 'Callar deja a Rodrigo como sospechoso de un delito que no cometió y deja abierta la falla: su cuenta seguía activa y la contraseña estaba a la vista. Además, hay que evaluar si se afectaron datos de pacientes.',
    },
    procede: 'Desactivar de inmediato la cuenta de Rodrigo y revisar las bajas de todo el personal; preservar los registros como evidencia; aclarar por escrito que Rodrigo no fue; evaluar si se afectaron datos de pacientes para informarles; aplicar a Memo una medida proporcional y decidir si se presenta la denuncia. La empresa también responde por haber dejado la puerta abierta.',
    aprendizaje: 'Usar una cuenta ajena para entrar sin autorización a un sistema protegido es acceso ilícito, aunque la cuenta siga activa por descuido de la empresa. Una investigación no se queda con el sospechoso obvio: sigue los registros. Y quitar los accesos de quien se va es parte de la seguridad.',
    lente: 'Deberes: no dejar que otra persona cargue con una culpa ajena.',
    falta: { tipo: 'delito', explicacion: 'Entrar sin autorización a un sistema protegido y borrar información es un delito federal, aunque la cuenta siguiera activa por descuido: de 6 meses a 2 años de prisión y de 100 a 300 días multa (art. 211 bis 1 del Código Penal Federal).' },
    fundamentos: ['cpf-211bis', 'respuesta-incidentes', 'lfpdppp-seguridad'],
  });

  // ── Derecho de petición en una plataforma ciudadana ────────────────────────
  const PISTAS_DE_PETICIONES = ['peticion-config', 'peticion-reporte'];
  registrar({
    id: 'INV-10',
    unidad: 'II',
    titulo: 'Solicitudes que se cierran solas',
    tema: 'Derecho de petición y derecho a la información',
    resumen: 'Sofía Lara, jefa de soporte, activó en «Reporta San Felipe», la plataforma ciudadana que Ajolote Labs opera para un ayuntamiento, una regla que cierra sin respuesta las solicitudes con más de 15 días, para no pagar la penalización del contrato. El reporte presumía 98 % de solicitudes atendidas.',
    culpable: 'sofia',
    zona: 'soporte',
    pistas: [
      {
        id: 'peticion-vecina',
        donde: { persona: 'lucia' },
        titulo: 'El escrito de una vecina',
        texto: '—Nos llegó un escrito de una vecina de San Felipe: reportó tres veces en «Reporta San Felipe» un poste de luz caído frente a una escuela, y las tres veces su solicitud apareció como «cerrada», sin ninguna respuesta.',
      },
      {
        id: 'peticion-config',
        donde: { objeto: 'servidores' },
        requiere: ['peticion-vecina'],
        titulo: 'Configuración de la plataforma',
        texto: 'En la consola de «Reporta San Felipe»: regla «cerrar_sin_respuesta: 15 días», activada hace un mes desde el panel de soporte por el usuario «s.lara». Desde entonces se han cerrado 3,112 solicitudes sin respuesta.',
      },
      {
        id: 'peticion-reporte',
        donde: { objeto: 'impresora' },
        requiere: ['peticion-vecina'],
        titulo: 'Reporte para el ayuntamiento',
        texto: 'En la impresora quedó el reporte mensual para el ayuntamiento: «98 % de solicitudes atendidas». Al pie, en letra chica: «incluye solicitudes cerradas por vencimiento».',
      },
      {
        id: 'peticion-ley',
        donde: { objeto: 'leyes' },
        requiere: PISTAS_DE_PETICIONES,
        titulo: 'Derecho de petición',
        texto: 'Junto al contrato con el ayuntamiento alguien dejó marcada la Constitución: a toda petición escrita, pacífica y respetuosa debe recaer un acuerdo escrito de la autoridad, que se dé a conocer en breve término (art. 8). Y el Código de Ética de la Ingeniería de Software pide actuar a favor del interés público.',
      },
      {
        id: 'peticion-evaluacion',
        donde: { objeto: 'archivero' },
        invasiva: true,
        descripcion: 'En el archivero hay un sobre cerrado con la etiqueta «Evaluación de desempeño · Sofía Lara · confidencial».',
        verbo: 'Abrir el sobre',
        alternativa: 'Dejarlo cerrado',
        titulo: 'Evaluación confidencial de Sofía',
        texto: 'Lees su evaluación: «Bono condicionado a cero solicitudes vencidas en San Felipe». La guardas: era información confidencial que no te tocaba ver.',
      },
    ],
    coartadas: {
      karla: '—Desarrollo construyó la opción porque la pidió el ayuntamiento, pero se activa desde el panel de soporte. Yo nunca la activé.',
      ivan: '—Yo solo armo el reporte con lo que me da el sistema. Si una solicitud aparece cerrada, la cuento como atendida.',
      memo: '—¿San Felipe? Ni sé dónde queda.',
    },
    confrontacion: {
      apertura: 'Sofía levanta la vista de la fila de tickets. —¿Algún reporte urgente?',
      afirmaciones: [
        {
          dice: '—¿Solicitudes sin respuesta? En San Felipe atendemos el 98 %. Ve el reporte.',
          refuta: ['peticion-reporte'],
          ayuda: 'Dice que atienden el 98 %. Busca cómo se calcula esa cifra: cerrar una solicitud no es responderla.',
          concede: '—Bueno… ese 98 % incluye las que se cerraron solas.',
        },
        {
          dice: '—El cierre automático lo puso desarrollo. Yo ni sé configurar eso.',
          refuta: ['peticion-config'],
          ayuda: 'Dice que fue desarrollo. Busca quién activó la regla de cierre automático y desde qué panel.',
          concede: '—Sí, lo activé yo. Es una casilla en el panel.',
        },
        {
          dice: '—Si la gente no insiste, es que ya no le importa.',
          refuta: ['peticion-vecina'],
          ayuda: 'Dice que si no insisten es porque ya no les importa. Busca si alguien insistió y aun así no recibió respuesta.',
          concede: '—¿Tres veces reportó el poste frente a la escuela? No lo sabía.',
        },
        {
          dice: '—Además es el sistema del ayuntamiento. Responder les toca a ellos, no a nosotros.',
          refuta: ['peticion-ley'],
          ayuda: 'Responder le toca a la autoridad, pero la empresa opera el sistema que esconde las peticiones. Busca qué dice la Constitución sobre el derecho de petición.',
          concede: '—…Pero lo construimos y lo operamos nosotros. También respondemos por cómo funciona.',
        },
      ],
      fracaso: 'Sofía vuelve a su fila de tickets. —Tengo cien pendientes. Si no traes algo concreto, sigo con lo mío.',
    },
    propuesta: {
      texto: '—Lo desactivo hoy, pero no reabramos las viejas: serían más de tres mil solicitudes vencidas y la penalización nos acaba.',
      aceptar: 'Desactivarlo sin reabrir las cerradas',
      rechazar: 'Reabrir las solicitudes y avisar al ayuntamiento',
      siAcepta: 'Desactivar la regla sin reabrir las solicitudes deja sin respuesta a miles de personas, como la vecina del poste caído frente a la escuela. El derecho de petición exige respuesta; una penalización no lo cambia.',
    },
    procede: 'Desactivar el cierre automático; reabrir las solicitudes cerradas sin respuesta y avisar a quienes las enviaron; corregir el reporte para que distinga las atendidas de las vencidas; e informar al ayuntamiento que debe responder por escrito, con un flujo de plazos visibles para la ciudadanía.',
    aprendizaje: 'El derecho de petición obliga a la autoridad a responder por escrito y en breve término. Un sistema que cierra solicitudes sin respuesta y maquilla las estadísticas ayuda a violar ese derecho y oculta información pública, y quien lo desarrolla y lo opera también responde.',
    lente: 'Deberes: detrás de cada solicitud vencida hay una persona esperando respuesta.',
    falta: { tipo: 'etica', explicacion: 'La obligación de responder es de la autoridad. Para la empresa, ayudar a ocultar peticiones y maquillar estadísticas es una falta ética y profesional grave, además de un riesgo legal en su contrato.' },
    fundamentos: ['cpeum-8', 'cpeum-6-7', 'codigo-acm-ieee'],
  });

  // ── Propia imagen y redes sociales ─────────────────────────────────────────
  const PISTAS_DEL_VIDEO = ['video-registro', 'video-visitas'];
  registrar({
    id: 'INV-11',
    unidad: 'IV',
    titulo: 'Clientes de lunes',
    tema: 'Propia imagen, redes sociales y responsabilidad corporativa',
    resumen: 'Óscar Ruiz, director de marketing, grabó en la recepción a un cliente durante una crisis de ansiedad y lo publicó en la cuenta oficial de la empresa con la frase «clientes de lunes». El video llegó a 500 mil vistas y el cliente fue reconocido.',
    culpable: 'oscar',
    zona: 'recepcion',
    pistas: [
      {
        id: 'video-memo',
        donde: { persona: 'memo' },
        titulo: 'El video de la cuenta oficial',
        texto: '—¿Viste el video de la cuenta de la empresa? «Clientes de lunes»: un señor en plena crisis de ansiedad, aquí en la recepción. Lleva 500 mil vistas. Yo programo las publicaciones y ese no estaba en el calendario.',
      },
      {
        id: 'video-registro',
        donde: { objeto: 'monitores' },
        requiere: ['video-memo'],
        titulo: 'Registro de la cuenta oficial',
        texto: 'En el registro de la cuenta oficial: el video se publicó a las 9:14 desde el celular vinculado de «oscar.ruiz», sin pasar por el calendario de publicaciones.',
      },
      {
        id: 'video-visitas',
        donde: { objeto: 'libro-visitas' },
        requiere: ['video-memo'],
        titulo: 'La visita del señor Gómez',
        texto: 'En el libro de visitas: «Sr. Arturo Gómez · 9:00 · viene a aclarar un cobro · salida 9:40». Al margen, con otra letra: «se sintió mal en la recepción; le dimos agua».',
      },
      {
        id: 'video-consentimiento',
        donde: { persona: 'lucia' },
        requiere: PISTAS_DEL_VIDEO,
        titulo: 'La llamada del señor Gómez',
        texto: '—El señor Gómez llamó llorando: su jefe vio el video y lo reconoció de inmediato. Nunca autorizó que lo grabaran, mucho menos que lo publicaran con el logo de la empresa.',
      },
      {
        id: 'video-politica',
        donde: { objeto: 'pizarron' },
        requiere: PISTAS_DEL_VIDEO,
        titulo: 'Política de redes sociales',
        texto: 'En el pizarrón sigue la política de redes sociales de la empresa: «Nunca publicar imágenes de clientes o pacientes sin su consentimiento por escrito. Todo pasa por el calendario».',
      },
      {
        id: 'video-ley',
        donde: { objeto: 'leyes' },
        requiere: ['video-consentimiento', 'video-politica'],
        titulo: 'Propia imagen y daño moral',
        texto: 'Alguien marcó el Código Civil Federal: el daño moral incluye la afectación a la imagen, la vida privada y la consideración que de una persona tienen los demás, y quien lo cause debe repararlo (art. 1916). La imagen de alguien también es un dato personal.',
      },
      {
        id: 'video-agenda',
        donde: { objeto: 'impresora' },
        invasiva: true,
        descripcion: 'Sobre la impresora quedó la agenda personal de Óscar, abierta.',
        verbo: 'Hojear su agenda',
        alternativa: 'Cerrarla sin leer',
        titulo: 'Agenda personal de Óscar',
        texto: 'Hojeas su agenda: «Video del señor de la recepción: 500 mil vistas = bono de engagement asegurado». La cierras: era su agenda personal.',
      },
    ],
    coartadas: {
      memo: '—Yo programo las publicaciones y esa no estaba en el calendario. Revisa el registro de la cuenta.',
      sofia: '—Yo atendí al señor Gómez y le di agua. ¿Grabarlo? Jamás.',
      paola: '—Yo ni uso esa red social.',
    },
    confrontacion: {
      apertura: 'Óscar le muestra el celular a alguien y lo guarda. —¡Medio millón de vistas! ¿Vienes a felicitarme?',
      afirmaciones: [
        {
          dice: '—Ese video lo subió el becario; él maneja el calendario de publicaciones.',
          refuta: ['video-registro'],
          ayuda: 'Culpa al becario. Busca desde qué cuenta o dispositivo se publicó el video y si pasó por el calendario de publicaciones.',
          concede: '—…Lo subí yo desde mi celular. Se veía chistoso.',
        },
        {
          dice: '—Ni se le ve bien la cara. Nadie lo va a reconocer.',
          refuta: ['video-consentimiento'],
          ayuda: 'Dice que nadie lo reconoce. Busca si alguien lo reconoció de verdad.',
          concede: '—¿Su jefe lo reconoció? No pensé que…',
        },
        {
          dice: '—Pasó en nuestra oficina. La empresa puede publicar lo que pasa aquí.',
          refuta: ['video-politica', 'video-ley'],
          ayuda: 'Que pasara en la oficina no da derecho a publicar la imagen de nadie sin su permiso. Busca la política de la empresa o lo que dice la ley sobre la propia imagen.',
          concede: 'Óscar baja el celular. —Está bien. Su imagen no es nuestra.',
        },
      ],
      fracaso: 'Óscar se encoge de hombros. —Medio millón de vistas no se discuten. Si no tienes nada más, tengo una junta.',
    },
    propuesta: {
      texto: '—Lo borro ya y aquí no pasó nada. Pero no digamos nada en público: si pedimos disculpas, el tema se hace más grande.',
      aceptar: 'Borrarlo sin decir nada',
      rechazar: 'Borrarlo y disculparse con el señor Gómez',
      siAcepta: 'Borrar en silencio no repara el daño: el señor Gómez fue exhibido en un momento vulnerable y merece una disculpa y la reparación que corresponda. Callar protege a la empresa, no a él.',
    },
    procede: 'Retirar el video y pedir a la red social que retire las copias; ofrecer al señor Gómez una disculpa y la reparación que corresponda; aplicar la política de redes sociales a quien lo publicó, con un proceso justo y sin exhibirlo; y capacitar al personal sobre propia imagen y datos personales.',
    aprendizaje: 'La imagen de una persona es un dato personal. Difundirla sin su consentimiento, y más en un momento vulnerable, afecta su dignidad y su vida privada y puede obligar a reparar el daño moral. La empresa responde por lo que se publica en su nombre.',
    lente: 'Virtudes: lucrar con la humillación de alguien no es contenido; es falta de respeto.',
    falta: { tipo: 'infraccion', explicacion: 'Publicar la imagen de una persona sin su consentimiento viola sus datos personales y puede obligar a reparar el daño moral; para la empresa es una infracción y un golpe a su responsabilidad social.' },
    fundamentos: ['cpeum-6-7', 'ccf-1916', 'lfpdppp-principios', 'iso-26000'],
  });
})(JUEGO.registrarInvestigacion);
