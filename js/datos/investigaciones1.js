/*
 * Investigaciones ocultas: incidentes que nadie anuncia. No hay sobre, globo ni teléfono que suene;
 * la persona jugadora las descubre si nota algo raro en la oficina (una hoja en la basura, una línea
 * en el monitoreo, algo que alguien comenta) y decide investigar por su cuenta.
 *
 * Esquema:
 * {
 *   id, unidad, titulo (lo que ve en su libreta), tema, resumen (qué pasaba de verdad; se revela al final),
 *   culpable: id de una persona de js/mundo/oficina.js, zona: oficina que se deteriora si sale mal,
 *   pistas: [{ id, donde: { objeto } | { persona }, titulo, texto,
 *              requiere?: [ids]  — aparece cuando ya se encontró al menos una de ellas,
 *              invasiva?: true   — revisa algo privado: se puede, pero es una falta y no sirve como prueba;
 *                                  lleva descripcion (lo que se ve antes de decidir), verbo y alternativa }],
 *   coartadas: { personaId: lo que responde si se le acusa sin razón },
 *   confrontacion: { apertura, afirmaciones: [{ dice, refuta: [ids de pistas], ayuda, concede }], fracaso },
 *                    (ayuda: lo que se explica si la prueba no desmiente la excusa; dice qué hay que demostrar, no cuál pista)
 *   propuesta?: { texto, aceptar, rechazar, siAcepta } — lo que pide la persona al verse descubierta,
 *   procede, aprendizaje, lente, fundamentos: [ids de js/datos/fundamentos.js]
 * }
 * Todas las empresas y personas son ficticias.
 */
/* global JUEGO */
(function (registrar) {
  'use strict';

  // ── Venta de datos personales ──────────────────────────────────────────────
  const PISTAS_DE_DATOS = ['datos-bitacora', 'datos-nota', 'datos-usb', 'datos-visitas'];
  registrar({
    id: 'INV-1',
    unidad: 'II',
    titulo: 'Exportación nocturna',
    tema: 'Venta de datos personales sensibles',
    resumen: 'Sofía Lara, jefa de soporte, copió en una memoria USB los datos de 48 mil pacientes de CitaSana, con su diagnóstico, y se los vendió a una empresa de "prospectos".',
    culpable: 'sofia',
    zona: 'soporte',
    marca: 'vendio_datos',
    pistas: [
      {
        id: 'datos-bitacora',
        donde: { objeto: 'monitores' },
        titulo: 'Bitácora de exportaciones',
        texto: 'En el panel de monitoreo, una línea de anoche resalta en ámbar: «23:47 · cuenta soporte-02 · exportación de 48,210 registros de pacientes de CitaSana (nombre, teléfono, especialidad y diagnóstico) · destino: dispositivo USB». Esa noche no había nadie de guardia.',
      },
      {
        id: 'datos-nota',
        donde: { objeto: 'papelera' },
        titulo: 'Hoja arrugada en la basura',
        texto: 'Entre vasos de café hay una hoja arrugada, escrita a mano: «48 mil registros con diagnóstico · $2 por registro · DataLeads paga la mitad al entregar y la otra mitad en una semana».',
      },
      {
        id: 'datos-usb',
        donde: { objeto: 'laptops' },
        titulo: 'Préstamo de memorias USB',
        texto: 'Junto a las laptops viejas está la caja de memorias USB de soporte. En la hoja de préstamos, la de 128 GB aparece retirada anoche a las 23:30 por «S. Lara». No se ha devuelto.',
      },
      {
        id: 'datos-visitas',
        donde: { objeto: 'libro-visitas' },
        titulo: 'Libro de visitas',
        texto: 'En el libro de visitas de la recepción: «22:50 · R. Ponce, DataLeads MX · asunto: reunión · autoriza: S. Lara · salida: 23:58». A esa hora la oficina ya estaba cerrada.',
      },
      {
        id: 'datos-ivan',
        donde: { persona: 'ivan' },
        requiere: ['datos-bitacora'],
        titulo: 'Lo que dice Iván',
        texto: '—¿Una exportación de 48 mil pacientes? Yo saco datos para entrenar modelos, pero anonimizados y siempre con un ticket aprobado; mi cuenta es datos-01. Anoche no exporté nada: está en la bitácora de tickets.',
      },
      {
        id: 'datos-aviso',
        donde: { objeto: 'leyes' },
        requiere: PISTAS_DE_DATOS,
        titulo: 'Aviso de privacidad de CitaSana',
        texto: 'Entre los códigos hay una copia firmada del aviso de privacidad de CitaSana: «Sus datos de salud se usan solo para agendar y dar seguimiento a sus citas. No se transfieren a terceros sin su consentimiento expreso y por escrito».',
      },
      {
        id: 'datos-celular',
        donde: { objeto: 'cafetera' },
        invasiva: true,
        descripcion: 'Junto a la cafetera hay un celular con funda morada, desbloqueado. Es el de Sofía; en la pantalla se asoma una conversación.',
        verbo: 'Leer la conversación',
        alternativa: 'Dejarlo donde está',
        titulo: 'Mensajes privados de Sofía',
        texto: 'Deslizas la pantalla y lees sus mensajes privados: «¿Ya tienes los 48 mil? Mañana te deposito la mitad». Lo dejas en su lugar con una sensación incómoda: no era tuyo.',
      },
    ],
    coartadas: {
      ivan: '—¿Me estás acusando a mí? —Iván abre la bitácora de tickets: cada exportación suya tiene un ticket aprobado y datos anonimizados, y su cuenta es datos-01—. La próxima vez revisa antes de señalar a alguien. —Se va molesto.',
      memo: '—¿Yo? ¡Si ni siquiera tengo acceso a la base de pacientes! Soy becario. —Memo te mira dolido.',
    },
    confrontacion: {
      apertura: 'Sofía deja de teclear. —¿Pasa algo? Traes cara de malas noticias.',
      afirmaciones: [
        {
          dice: '—¿Yo, exportar la base de pacientes? Mi trabajo es contestar tickets, no sacar datos del servidor.',
          refuta: ['datos-bitacora', 'datos-usb'],
          ayuda: 'Sofía dice que su puesto no le permite sacar datos. Busca un registro técnico o de préstamo que ligue la exportación de anoche con su cuenta o con su nombre.',
          concede: '—Bueno… sí, con mi usuario se puede sacar la base. Pero eso no quiere decir que haya sido yo.',
        },
        {
          dice: '—Cualquiera pudo usar mi cuenta o tomar esa memoria. Yo anoche me fui temprano a mi casa.',
          refuta: ['datos-visitas', 'datos-usb'],
          ayuda: 'Ahora dice que no estaba en la oficina. Necesitas algo que la ubique ahí a esa hora: quién entró, quién lo autorizó o quién se llevó la memoria.',
          concede: '—…Está bien, me quedé tarde. Tenía una reunión.',
        },
        {
          dice: '—Lo de la USB era un respaldo, por si fallaba el servidor. Es parte de mi trabajo.',
          refuta: ['datos-nota'],
          ayuda: 'Dice que la copia era un respaldo. Un respaldo no tiene precio: busca algo que muestre que los registros se iban a vender.',
          concede: '—…No era un respaldo. Me ofrecieron dinero y lo necesitaba.',
        },
        {
          dice: '—De todos modos, los pacientes ya nos habían dado sus datos. No le hice daño a nadie.',
          refuta: ['datos-aviso'],
          ayuda: 'Que los pacientes dieran sus datos para agendar citas no autoriza a usarlos para otra cosa (principio de finalidad). Busca qué se les prometió al entregarlos.',
          concede: 'Sofía baja la mirada. —Tienes razón. Esos datos no eran míos para venderlos.',
        },
      ],
      fracaso: 'Sofía se pone de pie. —No tienes nada contra mí. Si vas a acusarme, que sea con pruebas. —Se va y esa misma tarde la memoria USB desaparece.',
    },
    propuesta: {
      texto: '—Por favor, no lo reportes. Borro todo, le devuelvo el dinero a DataLeads y renuncio hoy mismo. Tengo dos hijos… nadie tiene por qué enterarse.',
      aceptar: 'Dejar que renuncie sin reportarlo',
      rechazar: 'Reportarlo con las pruebas',
      siAcepta: 'Resolverlo en silencio no recupera nada: los datos ya están en manos de DataLeads y borrar una copia no los regresa. Los 48 mil pacientes tienen derecho a saber que sus datos se vulneraron para poder protegerse, y callar convierte a la empresa en cómplice.',
    },
    procede: 'Revocar de inmediato el acceso de la cuenta soporte-02 y preservar la evidencia (bitácora, hoja de préstamos, libro de visitas y la nota); informar a los pacientes afectados de la vulneración para que puedan protegerse; exigir a DataLeads que no use ni difunda los datos y presentar la denuncia, porque tratar datos personales de forma indebida con ánimo de lucro es un delito que prevé la propia ley de datos personales.',
    aprendizaje: 'Los datos de salud son sensibles: venderlos o transferirlos sin consentimiento expreso es ilegal y, con ánimo de lucro, un delito. Una investigación interna se apoya en los registros de la empresa (bitácoras, préstamos, visitas), no en las comunicaciones privadas de nadie.',
    lente: 'Deberes: la empresa prometió en su aviso de privacidad no compartir esos datos, y cumplir esa promesa no depende de la compasión que inspire quien la rompió.',
    falta: { tipo: 'delito', explicacion: 'Sofía estaba autorizada para tratar los datos y, con ánimo de lucro, provocó una vulneración de seguridad: la ley de datos personales lo castiga con 3 meses a 3 años de prisión, y como eran datos de salud la pena se duplica (arts. 62 y 64). Además, la empresa comete una infracción si no informa la vulneración.' },
    fundamentos: ['lfpdppp-sensibles', 'lfpdppp-transferencias', 'lfpdppp-seguridad', 'lfpdppp-sanciones', 'respuesta-incidentes'],
  });

  // ── Patrones oscuros en la tienda en línea ─────────────────────────────────
  registrar({
    id: 'INV-2',
    unidad: 'IV',
    titulo: 'Cobros que nadie pidió',
    tema: 'Patrones oscuros y protección al consumidor',
    resumen: 'Óscar Ruiz, director de marketing, mandó diseñar el pago de la tienda para engañar: una membresía mensual marcada por defecto y casi invisible, un contador de oferta que se reinicia y un inventario inventado.',
    culpable: 'oscar',
    zona: 'equipo',
    pistas: [
      {
        id: 'cobros-quejas',
        donde: { persona: 'sofia' },
        titulo: 'Quejas en soporte',
        texto: '—Esta semana van 63 quejas de la tienda en línea: gente a la que le cobran $149 al mes por una «Membresía Ajolote+» que dice que nunca contrató. Y nadie encuentra dónde cancelarla.',
      },
      {
        id: 'cobros-ab',
        donde: { objeto: 'impresora' },
        titulo: 'Reporte de la prueba A/B',
        texto: 'En la charola de la impresora quedó un reporte: «Prueba A/B del pago · Variante B: casilla "Membresía Ajolote+ ($149/mes)" marcada por defecto, en letra gris claro debajo del botón Pagar · Resultado: +38 % de ingresos · Aprobado: Ó. Ruiz».',
      },
      {
        id: 'cobros-codigo',
        donde: { objeto: 'manuales' },
        titulo: 'Código con comentarios',
        texto: 'Junto a los manuales hay una impresión de código con notas a mano: «ofertaTermina = ahora + 10 minutos // se reinicia cada vez que recargan» y «stockMostrado = aleatorio(1, 3) // Ó.: "que siempre parezca que se acaba"».',
      },
      {
        id: 'cobros-karla',
        donde: { persona: 'karla' },
        requiere: ['cobros-ab', 'cobros-codigo'],
        titulo: 'Lo que dice Karla',
        texto: '—Sí, yo programé el pago nuevo. Óscar pidió la casilla ya marcada, el contador y el inventario aleatorio. Le escribí que no me parecía honesto y me contestó que era «marketing normal». Guardé el chat, por si acaso.',
      },
      {
        id: 'cobros-ley',
        donde: { objeto: 'leyes' },
        requiere: ['cobros-quejas', 'cobros-ab', 'cobros-codigo'],
        titulo: 'Ley Federal de Protección al Consumidor',
        texto: 'Alguien dejó marcada la Ley Federal de Protección al Consumidor: la publicidad debe ser veraz y no inducir a error (art. 32), y en el comercio electrónico hay que informar con claridad los costos y evitar prácticas engañosas (art. 76 Bis).',
      },
      {
        id: 'cobros-correo',
        donde: { objeto: 'laptop-juntas' },
        invasiva: true,
        descripcion: 'Sobre la mesa de juntas quedó la laptop de Óscar, abierta en su correo personal.',
        verbo: 'Leer su correo',
        alternativa: 'Cerrarla sin mirar',
        titulo: 'Correo personal de Óscar',
        texto: 'Lees su correo personal. Le escribe a un amigo: «Con la casilla premarcada casi nadie nota el cobro. Este trimestre me llevo el bono». Cierras la laptop: te metiste donde no debías.',
      },
    ],
    coartadas: {
      karla: '—¿Yo? Programé lo que me pidieron, y lo objeté por escrito. —Karla te enseña el chat donde advirtió que no era honesto—. Pregúntale a quien lo pidió y lo aprobó.',
      sofia: '—¿Yo? Yo soy la que recibe las quejas, no la que diseña la tienda. —Sofía suspira, cansada.',
    },
    confrontacion: {
      apertura: 'Óscar sonríe. —¿Vienes a felicitarme por las ventas de la tienda?',
      afirmaciones: [
        {
          dice: '—El contador de «la oferta termina en 10 minutos» lo usan todas las tiendas. Es marketing normal.',
          refuta: ['cobros-codigo'],
          ayuda: 'Dice que el contador es marketing normal. Un contador es engañoso si es falso: busca algo que muestre cómo está programado.',
          concede: '—Bueno… sí, se reinicia cuando recargan. Pero motiva a comprar.',
        },
        {
          dice: '—La casilla de la membresía está a la vista. Si alguien no la quiere, la desmarca y ya.',
          refuta: ['cobros-ab', 'cobros-quejas'],
          ayuda: 'Dice que la casilla está a la vista. Busca qué tan visible es en realidad o qué les pasa a quienes no la ven: si nadie la nota, no hay consentimiento.',
          concede: '—…Está bien, la pusimos en gris y ya marcada para que pocos la notaran.',
        },
        {
          dice: '—Además es legal: los términos y condiciones dicen que la membresía se cobra cada mes.',
          refuta: ['cobros-ley'],
          ayuda: 'Que algo esté en los términos y condiciones no vuelve legal un cobro escondido. Busca qué exige la ley de protección al consumidor sobre la publicidad y los costos en línea.',
          concede: 'Óscar se rasca la nuca. —Supongo que esconderlo en los términos no lo vuelve claro.',
        },
      ],
      fracaso: 'Óscar se encoge de hombros. —Mientras no traigas algo concreto, la tienda se queda como está. —Y vuelve a su presentación de ventas.',
    },
    propuesta: {
      texto: '—Dame una semana. Si quito todo hoy no llego a la meta del trimestre. El lunes lo cambio, te lo prometo.',
      aceptar: 'Darle la semana',
      rechazar: 'Quitarlo hoy y reembolsar',
      siAcepta: 'Una semana más son cientos de cobros que nadie autorizó. Cada día que sigue el engaño crece el daño a los clientes y el riesgo de una sanción de la PROFECO; una meta de ventas no lo justifica.',
    },
    procede: 'Quitar de inmediato la casilla premarcada, el contador falso y el inventario inventado; reembolsar los cobros que nadie autorizó y poner un botón de cancelación visible. También hay que reconocer que Karla objetó por escrito: alzar la voz ante una instrucción poco ética es parte de la responsabilidad profesional.',
    aprendizaje: 'Los patrones oscuros (casillas premarcadas, urgencia falsa, escasez inventada, cancelaciones escondidas) manipulan al consumidor. Que algo esté en los términos y condiciones no lo vuelve claro ni veraz, que es lo que exige la ley.',
    lente: 'Virtudes: una tienda honesta vende porque la gente confía en ella, no porque la engaña.',
    falta: { tipo: 'infraccion', explicacion: 'Las prácticas comerciales engañosas son infracciones a la Ley Federal de Protección al Consumidor: la PROFECO puede ordenar que se corrijan, imponer multas y obligar a reembolsar.' },
    fundamentos: ['lfpc-32', 'lfpc-76bis', 'lfpc-7', 'codigo-acm-ieee'],
  });

  // ── Piratería de software ──────────────────────────────────────────────────
  const PISTAS_DE_PIRATERIA = ['pirata-inventario', 'pirata-antivirus', 'pirata-guia'];
  registrar({
    id: 'INV-3',
    unidad: 'III',
    titulo: 'Programas sin factura',
    tema: 'Piratería de software',
    resumen: 'Memo Ortiz, el becario, activó con un generador de claves («keygen») un programa de diseño de pago, lo instaló en seis computadoras y con él se hizo la campaña de un cliente.',
    culpable: 'memo',
    zona: 'equipo',
    pistas: [
      {
        id: 'pirata-inventario',
        donde: { objeto: 'archivero' },
        titulo: 'Inventario de software',
        texto: 'En el archivero está el inventario de computadoras y programas. Hay una línea nueva: «DiseñoPro 2026 · instalado en 6 computadoras · licencias compradas: 0». Al margen, Ernesto escribió: «¿De dónde salió esto?».',
      },
      {
        id: 'pirata-antivirus',
        donde: { objeto: 'servidores' },
        titulo: 'Alertas del antivirus',
        texto: 'En la consola de seguridad hay seis alertas iguales: «keygen.exe bloqueado · generador de claves no autorizado · origen: memoria USB "MEMO-32GB"». Las seis computadoras son del área de equipo.',
      },
      {
        id: 'pirata-guia',
        donde: { objeto: 'impresora' },
        titulo: 'Instrucciones impresas',
        texto: 'Debajo de los papeles de la impresora hay otra hoja: «Cómo tener DiseñoPro gratis: 1) desactiva el antivirus, 2) corre keygen.exe desde la USB, 3) nunca lo actualices». Alguien la imprimió varias veces.',
      },
      {
        id: 'pirata-karla',
        donde: { persona: 'karla' },
        requiere: PISTAS_DE_PIRATERIA,
        titulo: 'Lo que dice Karla',
        texto: '—Yo no uso DiseñoPro: trabajo con un editor de imágenes de código abierto, con licencia GPL. Es gratis y legal porque su licencia lo permite. DiseñoPro cuesta unos nueve mil pesos al año por equipo; si apareció en seis máquinas de golpe, alguien lo «compartió».',
      },
      {
        id: 'pirata-ernesto',
        donde: { persona: 'ernesto' },
        requiere: PISTAS_DE_PIRATERIA,
        titulo: 'Lo que dice Ernesto',
        texto: '—¿DiseñoPro? Nunca compramos esa licencia: nadie la pidió en el presupuesto. Si está instalado, no salió de finanzas.',
      },
      {
        id: 'pirata-campana',
        donde: { persona: 'oscar' },
        requiere: PISTAS_DE_PIRATERIA,
        titulo: 'Lo que dice Óscar',
        texto: '—¿Las piezas de la campaña de la Taquería El Güero? Las hizo Memo en DiseñoPro y quedaron increíbles. Ya se las entregamos al cliente y nos pagaron. ¿Por qué?',
      },
      {
        id: 'pirata-mochila',
        donde: { objeto: 'manuales' },
        invasiva: true,
        descripcion: 'Junto al librero de manuales está la mochila de Memo, abierta. Se asoma una libreta con su nombre en la portada.',
        verbo: 'Hojear su libreta',
        alternativa: 'No tocarla',
        titulo: 'Libreta personal de Memo',
        texto: 'Hojeas su libreta personal. Entre dibujos y apuntes de la escuela: «keygen en la USB: ¿cobrarle $200 a quien lo quiera?». La cierras rápido: eso no era para tus ojos.',
      },
    ],
    coartadas: {
      karla: '—¿Pirata, yo? —Karla te muestra la licencia GPL de su editor de imágenes—. Es software libre: se puede usar sin pagar porque su autor lo permite. Gratis no es lo mismo que pirata.',
      ivan: '—Yo uso herramientas de código abierto para estadística, con su licencia. No tengo DiseñoPro instalado; revisa el inventario.',
    },
    confrontacion: {
      apertura: 'Memo se quita los audífonos. —¡Hola! ¿Necesitas algún diseño? Ahora los hago bien pro.',
      afirmaciones: [
        {
          dice: '—DiseñoPro lo bajé de una página donde era gratis. Si es gratis, no es piratería, ¿no?',
          refuta: ['pirata-guia', 'pirata-antivirus'],
          ayuda: 'Dice que era gratis. Lo que decide si es legal es la licencia, no el precio: busca algo que muestre cómo se activó el programa.',
          concede: '—Bueno… para activarlo usé un generador de claves. Pero así lo hace todo el mundo.',
        },
        {
          dice: '—Además, solo lo instalé en mi computadora, para practicar.',
          refuta: ['pirata-inventario', 'pirata-antivirus'],
          ayuda: 'Dice que solo está en su computadora. Busca un registro de en cuántos equipos está instalado.',
          concede: '—…Unos compañeros me pidieron la USB y se los instalé.',
        },
        {
          dice: '—No es para tanto: no lo vendo, solo lo uso para aprender.',
          refuta: ['pirata-campana'],
          ayuda: 'Dice que solo lo usa para aprender. Busca si lo que hizo con ese programa se entregó a un cliente que pagó: eso ya es uso comercial.',
          concede: 'Memo se pone pálido. —No pensé que usarlo para un cliente fuera tan grave.',
        },
      ],
      fracaso: 'Memo se vuelve a poner los audífonos. —Pues si no tienes pruebas, yo sigo trabajando.',
    },
    propuesta: {
      texto: '—¿Y si lo desinstalo todo hoy y ya? No le digas a nadie, porfa. Si se enteran, me quitan la beca.',
      aceptar: 'Que lo desinstale sin decir nada',
      rechazar: 'Avisar a Dirección y regularizar',
      siAcepta: 'Desinstalarlo en silencio no resuelve el problema de la empresa: la campaña que ya se entregó se hizo con copias ilegales, y Dirección necesita saberlo para regularizar las licencias. Proteger a alguien no puede significar ocultar un riesgo legal.',
    },
    procede: 'Desinstalar las copias ilegales, comprar las licencias que hagan falta (o migrar a software libre, que es legal y gratuito) y avisar a Dirección, porque la empresa responde por el software que usa. Para Memo procede una medida formativa proporcional: es becario, pero copiar y usar programas sin licencia infringe la ley y, a escala comercial, puede ser delito.',
    aprendizaje: 'Gratis no siempre es legal, y legal no siempre es de pago: el software libre se usa sin pagar porque su licencia lo permite, mientras que una copia activada con un generador de claves viola los derechos de autor. Usarla en trabajos para clientes agrava la falta.',
    lente: 'Consecuencias: lo que empezó como "practicar" terminó exponiendo a la empresa y a un cliente a una demanda.',
    falta: { tipo: 'delito', explicacion: 'Instalar en seis equipos un programa activado con un generador de claves y usarlo en trabajos que se cobran a clientes puede encajar en los delitos en materia de derechos de autor: usar obras protegidas a escala comercial sin autorización y eludir sus medidas de protección se castiga con 3 a 7 años de prisión (arts. 424, fr. III, y 427 Bis del Código Penal Federal). Si no llegara a escala comercial, seguiría siendo una infracción a la Ley Federal del Derecho de Autor.' },
    fundamentos: ['lfda-software', 'cpf-424bis', 'licencias-software'],
  });

  // ── Auditoría: datos de salud para una red de anuncios ─────────────────────
  registrar({
    id: 'INV-4',
    unidad: 'II',
    titulo: 'Tráfico hacia una red de anuncios',
    tema: 'Auditoría: transferencia de datos de salud a anunciantes',
    resumen: 'Diego Fernández, el director general, firmó un contrato con una red de anuncios y subió él mismo un SDK que le envía la ubicación y la especialidad médica de los pacientes de CitaSana a cambio de dinero.',
    culpable: 'diego',
    zona: 'direccion',
    marca: 'vendio_datos',
    pistas: [
      {
        id: 'sdk-trafico',
        donde: { objeto: 'monitores' },
        titulo: 'Tráfico saliente de CitaSana',
        texto: 'En el monitoreo de red, cada vez que alguien agenda una cita, la app envía un paquete a «api.publimax-ads»: ubicación GPS, edad y especialidad médica (psiquiatría, oncología, ginecología…). La documentación de la app no dice nada de eso.',
      },
      {
        id: 'sdk-commit',
        donde: { persona: 'karla' },
        requiere: ['sdk-trafico'],
        titulo: 'Lo que encontró Karla en el repositorio',
        texto: '—¿PubliMax? Lo busqué en el repositorio: el SDK entró con un cambio directo a producción a la 1:12 de la madrugada, sin revisión de código, con la cuenta de administrador «dfernandez». Mi equipo no lo aprobó.',
      },
      {
        id: 'sdk-contrato',
        donde: { objeto: 'archivero' },
        requiere: ['sdk-trafico', 'sdk-commit'],
        titulo: 'Contrato con PubliMax',
        texto: 'En el archivero hay un contrato firmado hace dos semanas: «PubliMax pagará $0.80 mensuales por cada usuario activo de CitaSana con datos de ubicación y categoría de salud». Firma: Diego Fernández, director general.',
      },
      {
        id: 'sdk-aviso',
        donde: { objeto: 'leyes' },
        requiere: ['sdk-commit', 'sdk-contrato'],
        titulo: 'Aviso de privacidad vigente',
        texto: 'Revisas el aviso de privacidad vigente de CitaSana: no menciona a PubliMax ni ninguna transferencia con fines publicitarios, y la app nunca pidió consentimiento expreso para compartir datos de salud.',
      },
      {
        id: 'sdk-ernesto',
        donde: { persona: 'ernesto' },
        requiere: ['sdk-commit', 'sdk-contrato'],
        titulo: 'Lo que dice Ernesto',
        texto: '—¿PubliMax? Diego me pidió registrar ese ingreso como «servicios de análisis». Es poco: apenas el 3 % de lo que facturamos. La nómina está cubierta sin eso.',
      },
      {
        id: 'sdk-buzon',
        donde: { objeto: 'servidores' },
        invasiva: true,
        descripcion: 'Desde la consola del servidor de correo, con tu clave de administrador, podrías entrar al buzón personal de Diego.',
        verbo: 'Entrar a su buzón',
        alternativa: 'No entrar',
        titulo: 'Buzón personal de Diego',
        texto: 'Entras a su buzón con tu clave de administrador. Le escribe a su pareja: «Con lo de PubliMax nos vamos de vacaciones en diciembre». Cierras la sesión: usaste tu acceso para algo que no te corresponde.',
      },
    ],
    coartadas: {
      karla: '—¿Yo? El cambio ni siquiera pasó por mi revisión. —Karla te enseña el historial del repositorio: el SDK lo subió una cuenta de administrador que no es la suya.',
      oscar: '—Sí propuse poner anuncios en CitaSana… y Lucía y yo lo descartamos en junta por los datos de salud. Está en el acta. Yo no subí nada.',
      ivan: '—Yo trabajo con los modelos, no con la app. Nunca había oído de PubliMax.',
    },
    confrontacion: {
      apertura: 'Diego cierra su laptop. —Tengo cinco minutos. ¿Qué necesitas?',
      afirmaciones: [
        {
          dice: '—PubliMax es un SDK de analítica estándar. Lo usan millones de apps.',
          refuta: ['sdk-trafico'],
          ayuda: 'Dice que es analítica estándar. Lo que importa es qué datos salen y a quién: busca qué envía la app cuando alguien agenda una cita.',
          concede: '—Bueno… sí envía algunos datos. La especialidad ayuda a segmentar los anuncios.',
        },
        {
          dice: '—Además, eso lo decidió el equipo de desarrollo. Yo no sé de código.',
          refuta: ['sdk-commit', 'sdk-contrato'],
          ayuda: 'Dice que lo decidió desarrollo. Busca quién metió el SDK al código o quién firmó el acuerdo con PubliMax.',
          concede: '—…Yo lo subí. Quería que estuviera listo antes del cierre de mes.',
        },
        {
          dice: '—Los usuarios aceptaron los términos y condiciones al registrarse. Está todo cubierto.',
          refuta: ['sdk-aviso'],
          ayuda: 'Aceptar términos generales no es consentimiento expreso para compartir datos de salud. Busca qué dice en realidad el aviso de privacidad de la app.',
          concede: '—Está bien, el aviso no dice nada de PubliMax.',
        },
        {
          dice: '—Sin ese dinero no completamos la nómina. Lo hice por el equipo.',
          refuta: ['sdk-ernesto'],
          ayuda: 'Dice que lo hizo para pagar la nómina. Busca si ese dinero de verdad era indispensable; aunque lo fuera, el fin no justifica tratar mal los datos de los pacientes.',
          concede: 'Diego se queda en silencio un largo rato. —No era por la nómina —admite.',
        },
      ],
      fracaso: 'Diego se pone de pie. —Si vas a acusar al director general, más vale que traigas algo sólido. Esta conversación terminó.',
    },
    propuesta: {
      texto: '—Mira, lo quito hoy mismo, pero sin hacer ruido. Los usuarios no tienen por qué enterarse; ¿para qué asustarlos? Y tu ascenso de fin de año sigue en pie.',
      aceptar: 'Quitarlo sin avisar a nadie',
      rechazar: 'Quitarlo y avisar a los usuarios',
      siAcepta: 'Quitar el SDK en silencio no remedia lo que ya se envió: PubliMax conserva la ubicación y la especialidad médica de miles de pacientes. Las personas tienen derecho a saber que sus datos sensibles se compartieron sin su consentimiento, y aceptar un ascenso a cambio de callar es un conflicto de interés.',
    },
    procede: 'Retirar el SDK, cancelar el contrato y exigir a PubliMax que borre lo que recibió; informar a las personas usuarias de la transferencia indebida y documentar la falta ante el consejo de la empresa. Que el responsable sea el director general no cambia nada: el deber de la persona de cumplimiento es con la ley y con los usuarios.',
    aprendizaje: 'Una auditoría sigue el rastro de los datos: qué sale, hacia dónde y quién lo autorizó. Compartir datos de salud con anunciantes sin consentimiento expreso es una transferencia ilícita, aunque "esté en los términos" o lo haya decidido el jefe.',
    lente: 'Deberes: la integridad se pone a prueba justo cuando quien rompe las reglas tiene poder sobre ti.',
    falta: { tipo: 'infraccion', explicacion: 'Transferir datos sensibles sin consentimiento es una infracción grave a la ley de datos personales, con multas altas. Si se hiciera mediante engaño para obtener un lucro indebido, sería delito: de 6 meses a 5 años de prisión, el doble con datos sensibles (arts. 63 y 64).' },
    fundamentos: ['lfpdppp-sensibles', 'lfpdppp-transferencias', 'lfpdppp-principios', 'codigo-acm-2018'],
  });

  // ── Ciberacoso y discriminación en el grupo del equipo ─────────────────────
  registrar({
    id: 'INV-5',
    unidad: 'I',
    titulo: 'Una broma que no da risa',
    tema: 'Ciberacoso y discriminación en el trabajo',
    resumen: 'Ernesto Salas, director de finanzas, hizo un fotomontaje que se burla del acento y del origen indígena de Itzel, la desarrolladora nueva, y le pidió a Memo que lo subiera al grupo del equipo.',
    culpable: 'ernesto',
    zona: 'equipo',
    pistas: [
      {
        id: 'acoso-queja',
        donde: { persona: 'paola' },
        titulo: 'La queja de Itzel',
        texto: '—Itzel, la desarrolladora nueva, presentó una queja por escrito: en el grupo del equipo circula un fotomontaje que se burla de su acento y de su origen indígena. Hoy no vino. Escribió: «No quiero regresar si todos se ríen de mí». Si necesitas el protocolo, está en el pizarrón de la sala de juntas.',
      },
      {
        id: 'acoso-grupo',
        donde: { persona: 'memo' },
        requiere: ['acoso-queja', 'acoso-impresion'],
        titulo: 'Lo que dice Memo',
        texto: '—Sí… yo lo subí al grupo. Me llegó por mensaje directo de Ernesto con un «súbelo tú, a ti te festejan los memes». Ya lo borré y le pedí perdón a Itzel. Fue una tontería.',
      },
      {
        id: 'acoso-impresion',
        donde: { objeto: 'archivero' },
        titulo: 'Una impresión del fotomontaje',
        texto: 'Entre los papeles del archivero hay una impresión de un fotomontaje que se burla de Itzel, la desarrolladora nueva. En la esquina se lee la marca de la impresora: «DIR-02 · esalas · 8:41 a. m.».',
      },
      {
        id: 'acoso-protocolo',
        donde: { objeto: 'pizarron' },
        requiere: ['acoso-queja', 'acoso-impresion'],
        titulo: 'Protocolo contra la violencia laboral',
        texto: 'En el pizarrón sigue el aviso de la última capacitación: «Protocolo contra la violencia laboral (NOM-035): aplica en la oficina y en cualquier canal de trabajo, incluido el grupo del equipo, dentro y fuera del horario».',
      },
      {
        id: 'acoso-celular',
        donde: { objeto: 'acuario' },
        invasiva: true,
        descripcion: 'Junto al acuario, Ernesto dejó su celular desbloqueado mientras atiende una visita. Se ve un chat personal abierto.',
        verbo: 'Leer el chat',
        alternativa: 'No tocarlo',
        titulo: 'Chat personal de Ernesto',
        texto: 'Lees su chat con un amigo: «Hice un meme de la nueva, la de la voz chistosa, jaja; ya lo están rolando». Lo dejas donde estaba: no debiste leerlo.',
      },
    ],
    coartadas: {
      memo: '—¡Ya sé que estuvo mal subirlo! Lo borré y le pedí perdón a Itzel. Pero yo no lo hice: me lo mandaron. —Memo baja la mirada.',
      oscar: '—¿Yo? Ni siquiera estoy en ese grupo. Y burlarse de alguien por su origen no es mi estilo.',
      ivan: '—Yo vi el fotomontaje y me salí del grupo. No tuve nada que ver.',
    },
    confrontacion: {
      apertura: 'Ernesto se quita los lentes. —¿Algún problema con los números?',
      afirmaciones: [
        {
          dice: '—¿El fotomontaje? Ni idea de quién lo hizo. Lo subió Memo; pregúntale a él.',
          refuta: ['acoso-impresion', 'acoso-grupo'],
          ayuda: 'Culpa a quien lo subió al grupo. Busca de dónde salió el fotomontaje: quién lo imprimió o quién se lo mandó a Memo.',
          concede: '—Está bien, lo hice yo. Se lo pasé a Memo para que lo subiera.',
        },
        {
          dice: '—Era una broma. A Itzel ni le molestó; aquí todos nos llevamos así.',
          refuta: ['acoso-queja'],
          ayuda: 'Dice que a Itzel no le molestó. Lo que cuenta es cómo lo vivió ella: busca si dijo algo o presentó una queja.',
          concede: '—…No sabía que lo había tomado tan mal.',
        },
        {
          dice: '—Además, es un chat fuera del horario. La empresa no tiene por qué meterse.',
          refuta: ['acoso-protocolo'],
          ayuda: 'Dice que fuera del horario la empresa no tiene nada que ver. Busca qué dice el protocolo de la empresa sobre los canales de trabajo y el horario.',
          concede: 'Ernesto se queda callado un momento. —Entiendo. Me pasé.',
        },
      ],
      fracaso: 'Ernesto se encoge de hombros. —Sin pruebas, esto es un chisme de oficina. Tengo trabajo.',
    },
    propuesta: {
      texto: '—Le mando un mensaje a Itzel pidiéndole disculpas y ya, ¿no? No hace falta abrir un expediente: tengo veinte años en esto.',
      aceptar: 'Que se disculpe por mensaje y ya',
      rechazar: 'Aplicar el protocolo y apoyar a Itzel',
      siAcepta: 'Un mensaje privado no repara el daño ni garantiza que no se repita. Sin protocolo, lo que aprende el equipo es que burlarse del origen de alguien no tiene consecuencias, y la antigüedad no exime a nadie.',
    },
    procede: 'Retirar el contenido y conservar la evidencia; ofrecer apoyo a Itzel y preguntarle qué necesita para regresar con seguridad; aplicar el protocolo contra la violencia laboral, con un procedimiento justo, a quien creó el fotomontaje, y medidas proporcionales a quienes lo difundieron, como Memo; y capacitar al equipo en no discriminación.',
    aprendizaje: 'Burlarse del origen étnico o del acento de alguien es discriminación, y hacerlo en el grupo de trabajo es violencia laboral, aunque se le llame broma o sea fuera del horario. Quien crea el contenido y quien lo difunde participan en el daño.',
    lente: 'Virtudes: el respeto no depende de la jerarquía ni de la antigüedad de quien se burla.',
    falta: { tipo: 'infraccion', explicacion: 'Discriminar por origen étnico está prohibido por la ley y la violencia laboral se atiende con el protocolo de la empresa (NOM-035). Si el montaje hubiera sido de contenido íntimo sexual, sería un delito (art. 199 Octies del Código Penal Federal).' },
    fundamentos: ['cpeum-1', 'lfped', 'nom-035', 'violencia-digital', 'cpf-199octies'],
  });

  // ── Residuos electrónicos con datos adentro ────────────────────────────────
  const PISTAS_DE_LAPTOPS = ['laptops-salida', 'laptops-paciente'];
  registrar({
    id: 'INV-6',
    unidad: 'III',
    titulo: 'Laptops con memoria',
    tema: 'Residuos electrónicos y borrado seguro de datos',
    resumen: 'Karla Méndez, líder de desarrollo, vendió 188 laptops viejas a una chatarrera para comprar monitores nuevos, sin borrar los discos ni entregarlas a un gestor autorizado. Una apareció a la venta con expedientes de pacientes.',
    culpable: 'karla',
    zona: 'soporte',
    pistas: [
      {
        id: 'laptops-paciente',
        donde: { persona: 'sofia' },
        requiere: ['laptops-salida'],
        titulo: 'La laptop que compró una paciente',
        texto: '—Una paciente nos escribió: compró una laptop usada por internet y, al encenderla, encontró una carpeta con expedientes de CitaSana. Mandó foto de la etiqueta: «AL-0147 · Ajolote Labs».',
      },
      {
        id: 'laptops-salida',
        donde: { objeto: 'laptops' },
        titulo: 'Hoja de salida de las laptops',
        texto: 'En el librero solo quedan 12 de las 200 laptops viejas. La hoja de salida dice: «188 equipos · destino: Chatarrera El Tornillo · autorizó: K. Méndez · borrado de discos: (en blanco)».',
      },
      {
        id: 'laptops-recibo',
        donde: { objeto: 'manuales' },
        requiere: PISTAS_DE_LAPTOPS,
        titulo: 'Recibo de la chatarrera',
        texto: 'Junto a los manuales está la factura de seis monitores nuevos ($38,000) y, engrapado, un recibo en efectivo de la Chatarrera El Tornillo por 188 laptops: $38,000, sin factura. Lo firma Karla Méndez.',
      },
      {
        id: 'laptops-chatarrera',
        donde: { objeto: 'papelera' },
        requiere: PISTAS_DE_LAPTOPS,
        titulo: 'Correo de la chatarrera',
        texto: 'En la basura hay un correo impreso de la chatarrera: «Nosotros no borramos nada. Si quieren borrado certificado, son $150 por equipo. Los lotes salen a otro país la próxima semana».',
      },
      {
        id: 'laptops-ley',
        donde: { objeto: 'leyes' },
        requiere: ['laptops-recibo', 'laptops-chatarrera'],
        titulo: 'Ley de residuos',
        texto: 'En la Ley General para la Prevención y Gestión Integral de los Residuos alguien marcó: los equipos de cómputo desechados son residuos de manejo especial y se entregan a empresas autorizadas, con un plan de manejo.',
      },
      {
        id: 'laptops-cartera',
        donde: { objeto: 'libro-visitas' },
        invasiva: true,
        descripcion: 'En el sofá de la recepción quedó la cartera de Karla, abierta. Asoma un papel doblado.',
        verbo: 'Revisar su cartera',
        alternativa: 'Dejarla en paz',
        titulo: 'Cartera de Karla',
        texto: 'Revisas su cartera: hay una nota a mano, «no decirle a Ernesto hasta tener los monitores». La cierras: hurgar en las pertenencias de alguien tampoco está bien.',
      },
    ],
    coartadas: {
      ernesto: '—Yo pedí cotizar con un gestor autorizado; alguien se adelantó y las vendió. Revisa quién firmó la salida.',
      sofia: '—Yo solo las guardaba en soporte. Un día ya no estaban.',
      memo: '—¿Laptops? Yo apenas tengo la mía, y es prestada.',
    },
    confrontacion: {
      apertura: 'Karla levanta la vista de su código. —Dime, ¿qué necesitas?',
      afirmaciones: [
        {
          dice: '—¿Las laptops viejas? Las mandamos a reciclar, como debe ser.',
          refuta: ['laptops-salida', 'laptops-recibo'],
          ayuda: 'Dice que las mandó a reciclar. Busca a dónde fueron en realidad, si se borraron los discos y quién recibió dinero por ellas.',
          concede: '—Bueno… se las vendí a una chatarrera. Con eso compramos monitores para el equipo.',
        },
        {
          dice: '—La chatarrera borra los discos; es parte de su servicio.',
          refuta: ['laptops-chatarrera'],
          ayuda: 'Dice que la chatarrera borra los discos. Busca qué respondió la propia chatarrera sobre ese servicio.',
          concede: '—…No les pregunté. Di por hecho que lo hacían.',
        },
        {
          dice: '—Aunque quedara algo, son equipos viejos: nadie va a revisar eso.',
          refuta: ['laptops-paciente'],
          ayuda: 'Dice que nadie va a revisar los equipos viejos. Busca si alguno ya apareció con datos de la empresa.',
          concede: 'Karla palidece. —¿Una paciente encontró expedientes? No lo pensé.',
        },
        {
          dice: '—Era basura electrónica; no hay ninguna regla para eso.',
          refuta: ['laptops-ley'],
          ayuda: 'Dice que no hay reglas para la basura electrónica. Busca qué dice la ley de residuos sobre los equipos de cómputo desechados.',
          concede: '—Está bien. No era solo basura.',
        },
      ],
      fracaso: 'Karla vuelve a su código. —Si no tienes nada concreto, tengo un lanzamiento encima.',
    },
    propuesta: {
      texto: '—Le compramos la laptop a la paciente y le pedimos una disculpa. Lo demás… no tiene caso alarmar a todos, ¿no? Los monitores ya se usan.',
      aceptar: 'Resolverlo solo con esa paciente',
      rechazar: 'Recuperar los equipos y avisar a los afectados',
      siAcepta: 'Hay 188 laptops con discos sin borrar; la de la paciente es solo la que apareció. Las personas cuyos datos pueden estar expuestos tienen derecho a saberlo, y los equipos deben recuperarse antes de que se exporten sin control.',
    },
    procede: 'Recuperar los equipos antes de que la chatarrera los exporte; borrar los discos de forma segura y certificada; entregar lo inservible a un gestor autorizado con plan de manejo y donar lo útil ya borrado; avisar a los pacientes cuyos datos estaban en esas laptops y documentar el incidente.',
    aprendizaje: 'Los equipos electrónicos desechados son residuos de manejo especial y pueden llevar datos personales: antes de que salgan de la empresa hay que borrarlos de forma segura y entregarlos a un gestor autorizado. Una buena intención, como comprar monitores para el equipo, no justifica saltarse ese deber.',
    lente: 'Consecuencias: la empresa responde por el impacto social y ambiental de lo que desecha, y la buena intención no basta si se descuida a otras personas.',
    falta: { tipo: 'infraccion', explicacion: 'Desechar residuos electrónicos sin plan de manejo y sin borrar los datos personales incumple la ley de residuos y el deber de seguridad de la ley de datos personales: son infracciones que pueden multarse.' },
    fundamentos: ['lgpgir', 'lfpdppp-seguridad', 'basilea', 'iso-26000'],
  });
})(JUEGO.registrarInvestigacion);
