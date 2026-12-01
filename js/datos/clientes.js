/*
 * Reuniones con clientes externos: llegan a la sala de juntas cada cierto número de asuntos cerrados.
 * El nivel del cliente (1 negocio local, 2 institución, 3 corporativo) depende del prestigio de la
 * oficina; los de mejor nivel pagan más monedas y traen dilemas más delicados.
 *
 * Son negociaciones: el cliente pide cosas una por una y la persona jugadora responde con un fundamento
 * de su expediente legal (lo que aprendió). También puede aceptar todo lo que pide (riesgoso).
 * Esquema: { id, nivel, unidad, tipo: 'negociacion', canal: 'cliente', remitente, cliente: { empresa, apariencia },
 *   asunto, texto, afectados, peticiones: [{ pide, refuta: [ids de fundamentos], ayuda, concede }], distractores,
 *   (ayuda: lo que se explica si el argumento no convence; orienta sin decir cuál es el fundamento)
 *   acuerdo (lo que se pacta al final), abandono (si el cliente se va),
 *   resultados: { etica, parcial, riesgosa: { texto?, efectos, explicacion, lente, fundamentos } } }
 * Todas las empresas y personas son ficticias.
 */
/* global JUEGO */
(function (registrar) {
  'use strict';

  // ── Nivel 1 · Negocio local ────────────────────────────────────────────────
  registrar({
    id: 'C1-1',
    nivel: 1,
    unidad: 'II',
    tipo: 'negociacion',
    canal: 'cliente',
    remitente: 'Rosa Pérez, dueña de la Panadería La Espiga Dorada',
    cliente: {
      empresa: 'Panadería La Espiga Dorada',
      apariencia: { cabello: 'chongo', colorCabello: '#3b2a20', piel: '#c68a5e', camisa: '#e9dfcc', acento: '#c0563f', pantalon: '#4a3b30' },
    },
    asunto: 'Una app de lealtad que lo pide todo',
    texto: 'Quiero una app de puntos para mis clientes. Pago bien y la quiero para el mes que entra. Entre más datos, mejor, ¿no?',
    afectados: ['Clientes de la panadería', 'Rosa Pérez', 'Ajolote Labs'],
    peticiones: [
      {
        pide: '—Que al registrarse suban una foto de su INE. Así sé quién es quién.',
        refuta: ['lfpdppp-principios'],
        ayuda: 'Para dar puntos de lealtad no hace falta una identificación oficial. Piensa en qué principio limita los datos a los necesarios para la finalidad.',
        concede: '—¿Solo lo necesario para los puntos? Bueno, con el teléfono basta.',
      },
      {
        pide: '—Y que la app guarde su ubicación todo el tiempo, por si acaso.',
        refuta: ['codigo-acm-2018', 'lfpdppp-principios'],
        ayuda: 'Guardar la ubicación todo el tiempo «por si acaso» no tiene una finalidad clara y expone a las personas. Piensa en la proporcionalidad y en el deber de respetar la privacidad.',
        concede: '—Está bien, sin ubicación permanente.',
      },
      {
        pide: '—Los datos guárdenlos en una hoja de cálculo compartida; si alguien la roba, es su problema, no el mío.',
        refuta: ['lfpdppp-seguridad'],
        ayuda: 'Quien recaba los datos responde por ellos, aunque otro los robe. Piensa en lo que exige la ley para protegerlos.',
        concede: '—¿Yo respondo si se filtran? Entonces, que estén bien protegidos.',
      },
    ],
    distractores: ['lfda-5-13', 'lfpc-32', 'cpeum-6-7'],
    acuerdo: 'Rosa acepta una app que pide solo lo necesario, con aviso de privacidad claro, promociones opcionales y los datos protegidos.',
    abandono: 'Rosa toma su bolsa. —Mejor busco a alguien que me haga la app como la quiero.',
    resultados: {
      etica: {
        efectos: { legalidad: 6, reputacion: 6, confianza: 6, finanzas: 4 },
        explicacion: 'Un programa de puntos no necesita la INE ni la ubicación permanente. La ley exige proporcionalidad (tratar solo los datos necesarios), informarlo en el aviso de privacidad y proteger los datos con medidas de seguridad.',
        lente: 'Deberes: cuidar los datos de las personas también es parte del servicio que se le da al cliente.',
        fundamentos: ['lfpdppp-principios', 'codigo-acm-2018', 'lfpdppp-seguridad'],
      },
      parcial: {
        efectos: { legalidad: 2, reputacion: 1, confianza: 1, finanzas: 0 },
        explicacion: 'No se hizo una app abusiva, pero costó convencer a la clienta con argumentos claros. La proporcionalidad, la información y la seguridad son la base de cualquier app que recoja datos.',
        lente: 'Virtudes: explicar bien por qué algo no se hace también es parte del trabajo.',
        fundamentos: ['lfpdppp-principios'],
      },
      riesgosa: {
        texto: 'Hacerla tal como la pide',
        efectos: { legalidad: -12, reputacion: -6, confianza: -8, finanzas: 8 },
        explicacion: 'Recolectar datos de más viola los principios de proporcionalidad, información y lealtad. Una INE y una ubicación permanente en manos de una panadería son un riesgo enorme si se filtran, y la empresa que desarrolló la app comparte la responsabilidad.',
        lente: 'Consecuencias: el beneficio de un contrato rápido no compensa exponer a cientos de vecinos.',
        fundamentos: ['lfpdppp-principios', 'lfpdppp-sanciones'],
      },
    },
  });

  registrar({
    id: 'C1-2',
    nivel: 1,
    unidad: 'II',
    tipo: 'negociacion',
    canal: 'cliente',
    remitente: 'Héctor Juárez, dueño de la Taquería El Güero de la Esquina',
    cliente: {
      empresa: 'Taquería El Güero de la Esquina',
      apariencia: { cabello: 'corto', colorCabello: '#c9a15b', piel: '#e3b98f', camisa: '#c0563f', acento: '#fdfaf3', pantalon: '#2e3a40' },
    },
    asunto: 'Un sitio web "inspirado" en el de una cadena famosa',
    texto: 'Me encanta la página de una cadena de restaurantes muy conocida. Quiero algo igualito, y me ahorro el fotógrafo.',
    afectados: ['Autores de las fotos y textos', 'La cadena de restaurantes', 'Héctor Juárez', 'Ajolote Labs'],
    peticiones: [
      {
        pide: '—Copia su diseño tal cual; total, no lo registraron.',
        refuta: ['lfda-5-13'],
        ayuda: 'Su argumento es que no hay registro. Piensa en desde cuándo protege la ley una obra.',
        concede: '—¿Se protege aunque no esté registrado? No sabía.',
      },
      {
        pide: '—Sus fotos de platillos están en internet: si están ahí, son de todos.',
        refuta: ['creative-commons', 'lfda-5-13'],
        ayuda: 'Estar en internet no deja libre una obra. Piensa en qué hace falta para usar fotos ajenas: permiso o una licencia que lo permita.',
        concede: '—Entonces fotos propias o de un banco con licencia.',
      },
      {
        pide: '—Y sus textos los firmamos con mi nombre; nadie se va a dar cuenta.',
        refuta: ['lfda-21'],
        ayuda: 'Firmar textos ajenos es atribuirse una autoría que no es suya. Piensa en el derecho del autor a que se le reconozca.',
        concede: '—Bueno, escribimos nuestra propia historia.',
      },
    ],
    distractores: ['lfppi', 'lfpdppp-principios', 'cpf-424bis'],
    acuerdo: 'Héctor acepta un sitio original con fotos propias de sus tacos o con licencia, y textos que cuenten su historia.',
    abandono: 'Héctor se levanta. —Puro trámite. Mi sobrino me la copia gratis.',
    resultados: {
      etica: {
        efectos: { legalidad: 6, reputacion: 6, confianza: 6, finanzas: 4 },
        explicacion: 'Las fotos, los textos y el diseño de un sitio son obras protegidas desde que se crean, sin necesidad de registro. Usar imágenes propias o con licencia (por ejemplo, Creative Commons con atribución) evita una infracción y le da identidad al negocio.',
        lente: 'Virtudes: una persona íntegra no presenta el trabajo de otros como propio.',
        fundamentos: ['lfda-5-13', 'creative-commons', 'lfda-21'],
      },
      parcial: {
        efectos: { legalidad: 2, reputacion: 1, confianza: 1, finanzas: 0 },
        explicacion: 'No se copió el sitio, pero costó explicarle al cliente por qué. El derecho de autor protege las obras desde que se crean, y firmar textos ajenos viola los derechos morales de su autor.',
        lente: 'Virtudes: decir que no con buenas razones convence más que decir que no.',
        fundamentos: ['lfda-5-13'],
      },
      riesgosa: {
        texto: 'Copiar el sitio como lo pide',
        efectos: { legalidad: -12, reputacion: -6, confianza: -8, finanzas: 8 },
        explicacion: 'Reproducir sin permiso las fotos, los textos y el diseño ajenos infringe los derechos patrimoniales y morales de sus autores. La cadena puede exigir que se retire el sitio y una indemnización, y la reputación de quien lo desarrolló también queda en juego.',
        lente: 'Deberes: respetar la autoría es una obligación legal y profesional.',
        fundamentos: ['lfda-5-13', 'lfda-21'],
      },
    },
  });

  // ── Nivel 2 · Institución ──────────────────────────────────────────────────
  registrar({
    id: 'C2-1',
    nivel: 2,
    unidad: 'II',
    tipo: 'negociacion',
    canal: 'cliente',
    remitente: 'Dra. Elena Campos, directora de investigación de la Clínica Bugambilia',
    cliente: {
      empresa: 'Clínica Bugambilia',
      apariencia: { cabello: 'largo', colorCabello: '#1a1a1a', piel: '#d19a70', camisa: '#fdfaf3', acento: '#7fb5a5', pantalon: '#3a3f4a', lentes: true },
    },
    asunto: 'Expedientes completos para un estudio con IA',
    texto: 'Un laboratorio privado quiere entrenar una IA que detecte diabetes a tiempo. Necesito que le transfieran nuestra base de expedientes esta semana.',
    afectados: ['Pacientes de la clínica', 'Laboratorio privado', 'Clínica Bugambilia', 'Ajolote Labs'],
    peticiones: [
      {
        pide: '—Mándenle los expedientes completos: nombres, CURP, diagnósticos y resultados de laboratorio.',
        refuta: ['lfpdppp-sensibles'],
        ayuda: 'Diagnósticos y resultados de laboratorio son datos sensibles. Piensa en qué exige la ley antes de tratarlos y en si para entrenar una IA hacen falta nombres y CURP.',
        concede: '—Los diagnósticos son datos sensibles… entiendo.',
      },
      {
        pide: '—Transferirlos a un laboratorio es un trámite; la responsabilidad es de la clínica.',
        refuta: ['lfpdppp-transferencias'],
        ayuda: 'Compartir datos con un tercero no es un simple trámite: tiene reglas propias. Piensa en lo que exige la ley para transferir datos.',
        concede: '—Necesitamos una base legal y un convenio con el laboratorio.',
      },
      {
        pide: '—Pedir permiso a miles de pacientes es imposible, y esto es para la ciencia.',
        refuta: ['belmont'],
        ayuda: 'Que sea «para la ciencia» no elimina el respeto a las personas. Piensa en los principios éticos de la investigación con personas.',
        concede: '—Con datos anonimizados y la aprobación de un comité de ética, entonces.',
      },
    ],
    distractores: ['aoir', 'lfpdppp-arco', 'unesco-ia'],
    acuerdo: 'La Dra. Campos acepta un estudio con datos anonimizados, solo las variables necesarias, aprobado por un comité de ética y con un convenio de confidencialidad.',
    abandono: 'La Dra. Campos recoge sus papeles. —Buscaré un proveedor que entienda la urgencia científica.',
    resultados: {
      etica: {
        efectos: { legalidad: 8, reputacion: 8, confianza: 8, finanzas: 6 },
        explicacion: 'Los datos de salud son sensibles: requieren consentimiento expreso y protección reforzada, y transferirlos a un tercero necesita base legal. La investigación con personas debe respetar su autonomía, no dañarlas y repartir con justicia beneficios y riesgos.',
        lente: 'Deberes: el valor científico no anula el respeto por las personas.',
        fundamentos: ['lfpdppp-sensibles', 'lfpdppp-transferencias', 'belmont'],
      },
      parcial: {
        efectos: { legalidad: 2, reputacion: 2, confianza: 1, finanzas: 0 },
        explicacion: 'No se transfirieron los expedientes, pero costó explicar por qué. Datos sensibles, transferencias con base legal y principios éticos de la investigación son la base de cualquier estudio con pacientes.',
        lente: 'Virtudes: la prudencia también se demuestra con buenos argumentos.',
        fundamentos: ['lfpdppp-sensibles'],
      },
      riesgosa: {
        texto: 'Transferir la base completa',
        efectos: { legalidad: -15, reputacion: -8, confianza: -10, finanzas: 10 },
        explicacion: 'Transferir expedientes identificables sin consentimiento viola las reglas de datos sensibles y de transferencias. Ajolote Labs participaría directamente en el tratamiento ilícito y se expondría a sanciones, igual que la clínica.',
        lente: 'Consecuencias: una filtración de diagnósticos con nombre y CURP dañaría a miles de personas.',
        fundamentos: ['lfpdppp-sensibles', 'lfpdppp-transferencias', 'lfpdppp-sanciones'],
      },
    },
  });

  registrar({
    id: 'C2-2',
    nivel: 2,
    unidad: 'IV',
    tipo: 'negociacion',
    canal: 'cliente',
    remitente: 'Mtro. Raúl Ibarra, secretario académico de la Universidad Tecnológica del Lago Azul',
    cliente: {
      empresa: 'Universidad Tecnológica del Lago Azul',
      apariencia: { cabello: 'corto', colorCabello: '#2b2b2b', piel: '#a86c45', camisa: '#1f4e5a', acento: '#e6c46a', pantalon: '#232b33' },
    },
    asunto: 'Exámenes vigilados con reconocimiento facial',
    texto: 'Queremos un sistema de vigilancia para exámenes en línea con reconocimiento facial que marque el "comportamiento sospechoso".',
    afectados: ['Estudiantes', 'Docentes', 'Universidad Tecnológica del Lago Azul', 'Ajolote Labs'],
    peticiones: [
      {
        pide: '—Registren la cara de todos los estudiantes; eso es lo de menos.',
        refuta: ['lfpdppp-sensibles'],
        ayuda: 'La cara identifica a una persona y puede revelar su origen étnico; su mal uso puede discriminar. Piensa en qué trato exige la ley para los datos sensibles.',
        concede: '—Los datos biométricos son sensibles: aviso de privacidad y una alternativa para quien no acepte.',
      },
      {
        pide: '—El proveedor dice que se equivoca más con estudiantes de piel morena, pero es un porcentaje pequeño.',
        refuta: ['lfped', 'cpeum-1'],
        ayuda: 'Un error que cae más sobre un grupo por su color de piel es discriminación, aunque el porcentaje parezca pequeño. Piensa en lo que prohíben la Constitución y la ley.',
        concede: '—Un sistema que falla más con un grupo discrimina. Hay que probarlo antes.',
      },
      {
        pide: '—Que repruebe en automático a quien marque la IA; revisar uno por uno es caro.',
        refuta: ['unesco-ia'],
        ayuda: 'Reprobar a alguien sin que una persona revise su caso deja la decisión en manos de la máquina. Piensa en lo que piden los principios éticos de la IA sobre la supervisión humana.',
        concede: '—Una persona revisará cada alerta antes de sancionar.',
      },
    ],
    distractores: ['ue-ia', 'nom-035', 'lfpdppp-arco'],
    acuerdo: 'La universidad acepta revisión humana de cada alerta, nada de reprobación automática, pruebas de sesgo, aviso de privacidad y una alternativa para quien no consienta.',
    abandono: 'El maestro Ibarra cierra su carpeta. —Hay proveedores que no ponen tantos peros.',
    resultados: {
      etica: {
        efectos: { legalidad: 8, reputacion: 8, confianza: 8, finanzas: 6 },
        explicacion: 'Los datos biométricos son sensibles y un sistema que falla más con un grupo por su color de piel discrimina. La ética de la IA pide proporcionalidad, no discriminación, transparencia y supervisión humana: una persona debe revisar antes de que alguien sea sancionado.',
        lente: 'Consecuencias: el error de la IA no debe recaer siempre sobre los mismos estudiantes.',
        fundamentos: ['lfpdppp-sensibles', 'lfped', 'cpeum-1', 'unesco-ia'],
      },
      parcial: {
        efectos: { legalidad: 2, reputacion: 2, confianza: 1, finanzas: 0 },
        explicacion: 'No se construyó un sistema que reprueba en automático, pero costó argumentarlo. Datos sensibles, no discriminación y supervisión humana son las condiciones mínimas de una IA así.',
        lente: 'Virtudes: la justicia necesita razones claras para sostenerse.',
        fundamentos: ['unesco-ia'],
      },
      riesgosa: {
        texto: 'Implementarlo como lo piden',
        efectos: { legalidad: -15, reputacion: -8, confianza: -10, finanzas: 10 },
        explicacion: 'Reprobar en automático con un modelo que se equivoca más con estudiantes de piel morena es discriminación: restringe un derecho (la educación) por origen étnico. La Constitución y la ley contra la discriminación lo prohíben, sin importar que "el porcentaje sea pequeño".',
        lente: 'Deberes: ningún estudiante debe ser juzgado por una máquina sesgada sin derecho a revisión.',
        fundamentos: ['lfped', 'cpeum-1', 'unesco-ia'],
      },
    },
  });

  // ── Nivel 3 · Cliente corporativo ──────────────────────────────────────────
  registrar({
    id: 'C3-1',
    nivel: 3,
    unidad: 'IV',
    tipo: 'negociacion',
    canal: 'cliente',
    remitente: 'Andrea Solís, directora de innovación de Financiera Colibrí Plateado',
    cliente: {
      empresa: 'Financiera Colibrí Plateado',
      apariencia: { cabello: 'chongo', colorCabello: '#8b3a2b', piel: '#f0c8a0', camisa: '#2b2f36', acento: '#e6c46a', pantalon: '#1d2a30', lentes: true },
    },
    asunto: 'Un algoritmo de crédito "más eficiente"',
    texto: 'Es el contrato más grande que han visto. Queremos una IA que apruebe o rechace créditos en segundos.',
    afectados: ['Solicitantes de crédito', 'Comunidades indígenas', 'Financiera Colibrí Plateado', 'Ajolote Labs'],
    peticiones: [
      {
        pide: '—Usen si la persona habla una lengua indígena: es un buen predictor.',
        refuta: ['lfped', 'cpeum-1'],
        ayuda: 'Usar la lengua indígena para negar un crédito es discriminar por origen étnico. Piensa en lo que prohíben la Constitución y la ley.',
        concede: '—…Es discriminación directa. La quitamos.',
      },
      {
        pide: '—Entonces quedémonos con el código postal y sus contactos en redes sociales.',
        refuta: ['unesco-ia'],
        ayuda: 'El código postal y los contactos pueden ocupar el lugar de la variable que quitaste y discriminar igual. Piensa en lo que piden los principios éticos de la IA sobre la equidad.',
        concede: '—Siguen siendo sustitutos… hagamos una evaluación de sesgos.',
      },
      {
        pide: '—Y rechazos automáticos, sin explicaciones: es más rápido.',
        refuta: ['ue-ia'],
        ayuda: 'Evaluar créditos con IA es de alto riesgo: exige transparencia y supervisión humana. Piensa en cómo regula la IA el marco internacional.',
        concede: '—Explicación y revisión humana. Además, en Europa lo exigen y queremos operar allá.',
      },
    ],
    distractores: ['lfpc-76bis', 'mx-ia', 'lfpdppp-sensibles'],
    acuerdo: 'La financiera acepta un modelo sin variables que discriminen ni sus sustitutos, con evaluación de impacto, explicación de cada rechazo y revisión humana.',
    abandono: 'Andrea Solís se levanta. —Lástima. Otra empresa sí entendió lo que es eficiencia.',
    resultados: {
      etica: {
        efectos: { legalidad: 10, reputacion: 10, confianza: 8, finanzas: 8 },
        explicacion: 'Negar crédito por hablar una lengua indígena es discriminación directa, y el código postal o los contactos funcionan como sustitutos de la condición social y el origen. Los sistemas para evaluar la solvencia son de alto riesgo: exigen datos de calidad, transparencia y supervisión humana.',
        lente: 'Deberes: la eficiencia no justifica excluir a grupos enteros del crédito.',
        fundamentos: ['lfped', 'cpeum-1', 'unesco-ia', 'ue-ia'],
      },
      parcial: {
        efectos: { legalidad: 3, reputacion: 3, confianza: 1, finanzas: 0 },
        explicacion: 'No se construyó un algoritmo discriminatorio, pero costó sostenerlo frente a la clienta. La discriminación indirecta por variables sustitutas es tan ilegal como la directa.',
        lente: 'Virtudes: la honestidad pide revisar también la discriminación que no se ve a simple vista.',
        fundamentos: ['lfped'],
      },
      riesgosa: {
        texto: 'Construirlo exactamente como lo piden',
        efectos: { legalidad: -18, reputacion: -10, confianza: -12, finanzas: 12 },
        explicacion: 'Un sistema que rechaza por la lengua o el origen viola la prohibición constitucional de discriminar y la ley federal en la materia. Además, rechazar sin explicación impide a las personas defenderse. Desarrollarlo convierte a Ajolote Labs en parte del daño.',
        lente: 'Consecuencias: automatizar la exclusión la multiplica a miles de personas en segundos.',
        fundamentos: ['lfped', 'cpeum-1', 'ue-ia'],
      },
    },
  });

  registrar({
    id: 'C3-2',
    nivel: 3,
    unidad: 'III',
    tipo: 'negociacion',
    canal: 'cliente',
    remitente: 'Lic. Mauricio Garza, director de seguridad del Corporativo Nopal Azul',
    cliente: {
      empresa: 'Corporativo Nopal Azul',
      apariencia: { cabello: 'corto', colorCabello: '#9a9a9a', piel: '#c99068', camisa: '#34495e', acento: '#c0563f', pantalon: '#232b33', lentes: true },
    },
    asunto: '"Limpiar" la evidencia de una filtración',
    texto: 'El mes pasado nos robaron datos de clientes: nombres, correos y números de tarjeta. En tres semanas salimos a la bolsa y no podemos tener un escándalo. Les pagamos el triple.',
    afectados: ['Clientes cuyos datos se robaron', 'Inversionistas', 'Corporativo Nopal Azul', 'Ajolote Labs'],
    peticiones: [
      {
        pide: '—Borren los registros del ataque; así no hay nada que investigar.',
        refuta: ['respuesta-incidentes'],
        ayuda: 'Borrar los registros destruye la evidencia que hace falta para entender y contener el ataque. Piensa en cómo se responde a un incidente.',
        concede: '—Preservar la evidencia… está bien.',
      },
      {
        pide: '—No avisemos a los clientes hasta después de la salida a bolsa.',
        refuta: ['lfpdppp-seguridad'],
        ayuda: 'Las personas afectadas tienen derecho a saber que sus datos se vulneraron, sin esperar a lo que le convenga a la empresa. Piensa en el deber de informar las vulneraciones.',
        concede: '—Tienen derecho a saberlo para cancelar sus tarjetas. Avisaremos.',
      },
      {
        pide: '—Y nada de denunciar: eso solo hace ruido.',
        refuta: ['cpf-211bis', 'respuesta-incidentes'],
        ayuda: 'Entrar sin permiso a un sistema ajeno es un delito, y la denuncia permite investigarlo. Piensa en lo que dice el Código Penal o en cómo se responde a un incidente.',
        concede: '—Presentaremos la denuncia.',
      },
    ],
    distractores: ['lfpdppp-sanciones', 'budapest', 'cpf-386'],
    acuerdo: 'El corporativo acepta una respuesta a incidentes: preservar los registros, contener el ataque, avisar a las personas afectadas, denunciar y acompañar la comunicación.',
    abandono: 'El licenciado Garza se ajusta la corbata. —Entonces no nos sirven. Buenas tardes.',
    resultados: {
      etica: {
        efectos: { legalidad: 10, reputacion: 10, confianza: 8, finanzas: 8 },
        explicacion: 'Ante una vulneración que afecta significativamente a las personas, la ley obliga a informarles para que se protejan (por ejemplo, cancelando sus tarjetas). La respuesta a incidentes pide preservar la evidencia digital y denunciar el acceso ilícito. Ayudar a encubrir solo agrava el daño.',
        lente: 'Deberes: las personas afectadas tienen derecho a saber que sus datos están en riesgo.',
        fundamentos: ['respuesta-incidentes', 'lfpdppp-seguridad', 'cpf-211bis'],
      },
      parcial: {
        efectos: { legalidad: 3, reputacion: 3, confianza: 1, finanzas: 0 },
        explicacion: 'No se borró evidencia ni se ocultó la filtración, pero costó convencer al cliente. Preservar la evidencia, informar a las personas afectadas y denunciar son la base de la respuesta a incidentes.',
        lente: 'Virtudes: la integridad no se negocia según el momento del mercado.',
        fundamentos: ['respuesta-incidentes'],
      },
      riesgosa: {
        texto: 'Borrar los registros y guardar silencio',
        efectos: { legalidad: -18, reputacion: -10, confianza: -12, finanzas: 12 },
        explicacion: 'Destruir evidencia impide investigar el delito, y ocultar la filtración deja a miles de personas expuestas a fraudes con sus tarjetas. Incumple el deber de informar las vulneraciones y expone a ambas empresas a sanciones y responsabilidades graves.',
        lente: 'Consecuencias: el escándalo que se intenta evitar hoy será mucho mayor cuando se descubra.',
        fundamentos: ['lfpdppp-seguridad', 'lfpdppp-sanciones', 'respuesta-incidentes'],
      },
    },
  });
})(JUEGO.registrarCliente);
