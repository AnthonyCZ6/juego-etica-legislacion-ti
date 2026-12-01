/*
 * Investigaciones ocultas, cuarta parte (INV-17 a INV-20). El esquema y las reglas están en
 * js/datos/investigaciones1.js y en docs/diseno-del-juego.md. Todas las empresas y personas son ficticias.
 */
/* global JUEGO */
(function (registrar) {
  'use strict';

  // ── Licencias de software y auditoría legal del código ─────────────────────
  registrar({
    id: 'INV-17',
    unidad: 'IV',
    titulo: 'Lo que no dice la licencia',
    tema: 'Licenciamiento de software y auditoría legal del código',
    resumen: 'Iván Torres, científico de datos, metió en el SDK de CitaSana una librería con licencia GPL-3.0 que se iba a publicar como MIT sin su código, una tipografía «solo para uso personal» y la contraseña de la base de pacientes escrita en el código.',
    culpable: 'ivan',
    zona: 'equipo',
    pistas: [
      {
        id: 'licencia-karla',
        donde: { persona: 'karla' },
        titulo: 'La revisión que pidió Karla',
        texto: '—Antes de publicar el SDK, el revisor automático del repositorio marcó tres alertas. Imprimí el reporte; ¿le echas un ojo con lupa legal?',
      },
      {
        id: 'licencia-reporte',
        donde: { objeto: 'impresora' },
        requiere: ['licencia-karla'],
        titulo: 'Reporte de auditoría del repositorio',
        texto: 'Reporte del repositorio del SDK: (1) librería «grafiQ», con licencia GPL-3.0, integrada en el SDK que se publicará con licencia MIT y sin su código; (2) tipografía «Redonda», con licencia «solo para uso personal»; (3) contraseña de la base de pacientes escrita en el código. Autor de los tres cambios: i.torres.',
      },
      {
        id: 'licencia-gpl',
        donde: { objeto: 'leyes' },
        requiere: ['licencia-reporte'],
        titulo: 'Licencias de software libre',
        texto: 'Alguien marcó una guía de licencias: la GPL-3.0 (copyleft) exige que las obras derivadas que se distribuyan conserven la misma licencia y entreguen su código fuente; las licencias permisivas, como MIT, permiten reutilizar el código incluso en software cerrado. Sin licencia, todos los derechos quedan reservados.',
      },
      {
        id: 'licencia-tipografia',
        donde: { objeto: 'archivero' },
        requiere: ['licencia-reporte'],
        titulo: 'La licencia de la tipografía',
        texto: 'Entre los papeles está la licencia de la tipografía «Redonda»: «Solo para uso personal. Para uso comercial, adquiera la licencia correspondiente». El SDK es un producto comercial.',
      },
      {
        id: 'licencia-expuesta',
        donde: { objeto: 'servidores' },
        requiere: ['licencia-reporte'],
        titulo: 'El repositorio de prueba',
        texto: 'En la consola: desde ayer, el repositorio del SDK está público en la prueba de publicación. Cualquiera pudo copiar la contraseña de la base de pacientes que está en el código.',
      },
      {
        id: 'licencia-laptop',
        donde: { objeto: 'laptop-juntas' },
        invasiva: true,
        descripcion: 'Sobre la mesa de juntas quedó la laptop personal de Iván, con un chat abierto.',
        verbo: 'Leer el chat',
        alternativa: 'Cerrarla',
        titulo: 'Chat personal de Iván',
        texto: '«Metí grafiQ completa al SDK; nadie lee las licencias, jaja». La cierras: no te correspondía.',
      },
    ],
    coartadas: {
      karla: '—Yo pedí la auditoría precisamente para esto. Revisa quién hizo los cambios.',
      memo: '—Yo ni toco el SDK.',
      diego: '—Yo solo pedí publicar el SDK. No sé de librerías.',
    },
    confrontacion: {
      apertura: 'Iván deja de teclear. —¿Vienes por lo del SDK? Ya casi está.',
      afirmaciones: [
        {
          dice: '—El SDK está limpio; lo revisé yo.',
          refuta: ['licencia-reporte'],
          ayuda: 'Dice que el SDK está limpio. Busca una auditoría del repositorio.',
          concede: '—Bueno… la librería de gráficas sí es GPL.',
        },
        {
          dice: '—La GPL es software libre: es gratis y se puede usar como quieras.',
          refuta: ['licencia-gpl'],
          ayuda: 'Libre no significa sin condiciones: cada licencia tiene reglas. Busca qué exige la GPL-3.0 a quien distribuye una obra derivada.',
          concede: '—Libre no significa sin condiciones: si lo distribuimos, hay que liberar el código con la misma licencia.',
        },
        {
          dice: '—La tipografía es un detalle; las fuentes se descargan gratis.',
          refuta: ['licencia-tipografia'],
          ayuda: 'Que una tipografía se descargue gratis no dice para qué se puede usar. Busca su licencia.',
          concede: '—Solo para uso personal… y el SDK es comercial.',
        },
        {
          dice: '—Y la contraseña en el código es temporal; nadie la va a ver.',
          refuta: ['licencia-expuesta'],
          ayuda: 'Dice que nadie verá la contraseña. Busca si el repositorio ya quedó a la vista de otras personas.',
          concede: 'Iván palidece. —¿El repositorio estuvo público? Hay que cambiarla ya.',
        },
      ],
      fracaso: 'Iván vuelve a teclear. —Sin pruebas, publicamos el lunes como está.',
    },
    propuesta: {
      texto: '—Publicamos el lunes como está y en la versión 1.1 cambiamos la librería y la contraseña. Nadie revisa licencias.',
      aceptar: 'Publicarlo como está',
      rechazar: 'Corregirlo antes de publicar',
      siAcepta: 'Publicarlo así viola la licencia GPL de la librería y la de la tipografía, y deja expuesta la contraseña de la base de pacientes. «Lo corregimos después» no deshace lo que ya se distribuyó.',
    },
    procede: 'Detener la publicación; cambiar de inmediato la contraseña y sacarla del código; sustituir la librería GPL por una compatible o publicar el SDK bajo GPL-3.0 con su código; comprar la licencia comercial de la tipografía o cambiarla; y elegir la licencia del SDK según lo que se busca: GPL si las mejoras de otros deben quedar abiertas, MIT si se permite cerrarlas.',
    aprendizaje: 'Sin licencia, todo está reservado. Las licencias copyleft (GPL) exigen que lo derivado que se distribuya mantenga la misma licencia; las permisivas (MIT) permiten casi todo con el aviso de autoría. Una auditoría legal del código revisa licencias y también secretos expuestos.',
    lente: 'Virtudes: respetar las condiciones con que otros comparten su trabajo.',
    falta: { tipo: 'infraccion', explicacion: 'Distribuir software o tipografías violando su licencia infringe los derechos de autor (a escala comercial puede llegar a delito), y exponer la contraseña de una base con datos de pacientes incumple el deber de seguridad.' },
    fundamentos: ['licencias-software', 'lfda-software', 'lfda-5-13', 'lfpdppp-seguridad'],
  });

  // ── Propiedad industrial: marcas y figuras de protección ───────────────────
  registrar({
    id: 'INV-18',
    unidad: 'IV',
    titulo: 'Ajolotito',
    tema: 'Propiedad industrial y figuras de protección',
    resumen: 'Diego Fernández, el director general, lanzó la app infantil «Ajolotito» e imprimió dos mil playeras sabiendo, por una búsqueda ante el IMPI, que se confundía con la marca registrada «Axolotito». Además quería «patentar» el código de CitaSana.',
    culpable: 'diego',
    zona: 'direccion',
    pistas: [
      {
        id: 'marca-carta',
        donde: { objeto: 'libro-visitas' },
        titulo: 'Una carta en la recepción',
        texto: 'Junto al libro de visitas, un mensajero dejó una carta para Ajolote Labs: el despacho de la empresa titular de la marca registrada «Axolotito», una app educativa infantil, exige retirar «Ajolotito» por confusión o acudirá al IMPI.',
      },
      {
        id: 'marca-busqueda',
        donde: { objeto: 'archivero' },
        requiere: ['marca-carta'],
        titulo: 'La búsqueda ante el IMPI',
        texto: 'Reporte de búsqueda fonética ante el IMPI, de hace dos meses: «Axolotito, marca registrada para apps educativas infantiles: riesgo ALTO de confusión con Ajolotito». Anotación a mano: «Lo vemos después. — D.».',
      },
      {
        id: 'marca-playeras',
        donde: { persona: 'ernesto' },
        requiere: ['marca-carta'],
        titulo: 'Las playeras',
        texto: '—Diego mandó imprimir dos mil playeras de «Ajolotito» antes de registrar nada. Le pregunté si ya teníamos la marca y me dijo que «registrar es puro trámite».',
      },
      {
        id: 'marca-ley',
        donde: { objeto: 'leyes' },
        requiere: ['marca-busqueda', 'marca-playeras'],
        titulo: 'Ley de propiedad industrial',
        texto: 'En la Ley Federal de Protección a la Propiedad Industrial alguien marcó: la marca se protege con su registro ante el IMPI; no se registra, y se puede atacar, la que se confunde con otra registrada, por cómo se ve o por cómo suena.',
      },
      {
        id: 'marca-lucia',
        donde: { persona: 'lucia' },
        requiere: ['marca-busqueda', 'marca-playeras'],
        titulo: 'Lo que explicó Lucía',
        texto: '—Diego me pidió «patentar el código de CitaSana». Le expliqué que los programas de cómputo no se patentan: el código se protege por derecho de autor, la fórmula interna para priorizar citas como secreto industrial y el nombre como marca. No quiso esperar el registro.',
      },
      {
        id: 'marca-tableta',
        donde: { objeto: 'acuario' },
        invasiva: true,
        descripcion: 'Junto al acuario quedó la tableta personal de Diego, desbloqueada.',
        verbo: 'Revisar la tableta',
        alternativa: 'No tocarla',
        titulo: 'Tableta personal de Diego',
        texto: '«Si nos demandan, cambiamos el nombre y ya; las playeras las regalamos». La bloqueas: no era tuya.',
      },
    ],
    coartadas: {
      oscar: '—Yo propuse el nombre, pero pedí que se revisara antes. Pregúntale a quien aprobó las playeras.',
      ernesto: '—Yo solo pagué las playeras que me pidieron.',
      lucia: '—Yo advertí que había que registrar antes de lanzar. Está en mis correos.',
    },
    confrontacion: {
      apertura: 'Diego sonríe. —¿Ya viste las playeras de Ajolotito? Quedaron increíbles.',
      afirmaciones: [
        {
          dice: '—«Ajolotito» y «Axolotito» se escriben distinto. No hay confusión.',
          refuta: ['marca-carta'],
          ayuda: 'Dice que se escriben distinto. Dos marcas también se confunden por cómo suenan: busca si el titular de la otra marca ya reclamó.',
          concede: '—Bueno… suenan casi igual, y las dos son apps para niños.',
        },
        {
          dice: '—Nadie nos avisó del riesgo.',
          refuta: ['marca-busqueda'],
          ayuda: 'Dice que nadie le avisó. Busca si hubo una búsqueda de marcas antes del lanzamiento y qué se hizo con ella.',
          concede: '—Sí vi el reporte. Pensé que podíamos esperar.',
        },
        {
          dice: '—Registrar es puro trámite; lo hacemos después del lanzamiento.',
          refuta: ['marca-ley'],
          ayuda: 'Dice que registrar es un trámite. Busca qué dice la ley de propiedad industrial sobre cómo se protege una marca y cuándo no se puede registrar.',
          concede: '—Si se confunde con una registrada, ni siquiera nos la van a dar.',
        },
        {
          dice: '—Además vamos a patentar el código de CitaSana; estamos protegidos.',
          refuta: ['marca-lucia'],
          ayuda: 'Una patente no protege programas de cómputo como tales. Busca qué figura protege el código, cuál el nombre y cuál la fórmula interna.',
          concede: '—¿El código no se patenta? Entonces derecho de autor, secreto industrial y una marca que sí sea nuestra.',
        },
      ],
      fracaso: 'Diego se encoge de hombros. —Sin pruebas, Ajolotito sale el lunes.',
    },
    propuesta: {
      texto: '—Lanzamos «Ajolotito» igual y, si nos demandan, negociamos. Las playeras ya están pagadas.',
      aceptar: 'Lanzar y negociar si demandan',
      rechazar: 'Cambiar el nombre y registrarlo antes',
      siAcepta: 'Lanzar sabiendo que la marca se confunde con una registrada expone a la empresa a una demanda y a perder toda la inversión, y se aprovecha de lo que otra empresa construyó con su marca.',
    },
    procede: 'Detener el lanzamiento con ese nombre; elegir uno nuevo con búsqueda fonética previa y registrarlo ante el IMPI en las clases correctas; responder con respeto a la carta; y proteger cada creación con la figura correcta: derecho de autor para el código y los manuales, secreto industrial para la fórmula interna y marca para el nombre y el logotipo.',
    aprendizaje: 'Las marcas se protegen con su registro ante el IMPI, y la confusión se valora por cómo se ven y cómo suenan. Cada creación tiene su figura: derecho de autor (software, textos), marca (nombres y logotipos), patente (invenciones con aplicación industrial) y secreto industrial (información confidencial).',
    lente: 'Virtudes: respetar el trabajo y la inversión de otros.',
    falta: { tipo: 'infraccion', explicacion: 'Usar una marca que se confunde con otra registrada es una infracción en materia de propiedad industrial: el titular puede pedir al IMPI que se retire y reclamar daños.' },
    fundamentos: ['lfppi', 'lfda-software', 'lfda-5-13'],
  });

  // ── Ransomware y cooperación internacional ─────────────────────────────────
  registrar({
    id: 'INV-19',
    unidad: 'III',
    titulo: 'El rescate',
    tema: 'Ransomware, denuncia y cooperación internacional',
    resumen: 'Ernesto Salas, director de finanzas, pagó en secreto con criptomonedas el rescate que exigía un grupo criminal extranjero que cifró los servidores de la tienda, aunque había respaldos, y no denunció ni avisó a los clientes.',
    culpable: 'ernesto',
    zona: 'servidores',
    marca: 'pago_rescate',
    pistas: [
      {
        id: 'rescate-nota',
        donde: { objeto: 'servidores' },
        titulo: 'La nota del ataque',
        texto: 'En la consola de los servidores de la tienda sigue la nota del ataque: «Sus archivos están cifrados. Paguen el equivalente a 2 millones de pesos en criptomonedas o publicaremos los datos de sus clientes». El grupo opera desde el extranjero.',
      },
      {
        id: 'rescate-respaldo',
        donde: { persona: 'karla' },
        requiere: ['rescate-nota'],
        titulo: 'Los respaldos',
        texto: '—Teníamos respaldos fuera de línea de un día antes; podía restaurar todo en unas horas. Cuando fui a hacerlo, la tienda ya estaba «liberada». Alguien pagó.',
      },
      {
        id: 'rescate-pago',
        donde: { objeto: 'archivero' },
        requiere: ['rescate-respaldo'],
        titulo: 'El comprobante',
        texto: 'Comprobante de compra de criptomonedas por 2 millones de pesos desde la cuenta de la empresa, enviadas al monedero que aparece en la nota del ataque. Autorizó: E. Salas. Concepto: «gastos extraordinarios».',
      },
      {
        id: 'rescate-denuncia',
        donde: { persona: 'lucia' },
        requiere: ['rescate-respaldo'],
        titulo: 'Lo que dice Lucía',
        texto: '—Nadie presentó denuncia ni avisó a los clientes. Y como el grupo está en otro país, la denuncia es la única forma de que las autoridades pidan cooperación internacional para investigar.',
      },
      {
        id: 'rescate-ley',
        donde: { objeto: 'leyes' },
        requiere: ['rescate-pago', 'rescate-denuncia'],
        titulo: 'Delitos informáticos y cooperación',
        texto: 'Alguien marcó: el Código Penal Federal sanciona el acceso ilícito y el daño a sistemas; el Convenio de Budapest y la Convención de la ONU contra la Ciberdelincuencia sirven para que los países cooperen e intercambien evidencia; y la ley de datos personales obliga a informar las vulneraciones a las personas afectadas.',
      },
      {
        id: 'rescate-celular',
        donde: { objeto: 'libro-visitas' },
        invasiva: true,
        descripcion: 'En el sofá de la recepción quedó el celular personal de Ernesto, desbloqueado.',
        verbo: 'Revisar sus mensajes',
        alternativa: 'Dejarlo ahí',
        titulo: 'Mensajes personales de Ernesto',
        texto: '«Ya pagué; si alguien pregunta, fue una falla técnica». Lo dejas: no era tuyo.',
      },
    ],
    coartadas: {
      karla: '—Yo iba a restaurar los respaldos; cuando llegué, alguien ya había pagado.',
      sofia: '—Yo solo atendí las quejas de los clientes por la caída de la tienda.',
      diego: '—A mí me dijeron que había sido una falla técnica.',
    },
    confrontacion: {
      apertura: 'Ernesto cierra una hoja de cálculo. —¿Qué pasa? La tienda ya funciona.',
      afirmaciones: [
        {
          dice: '—¿Ataque? Fue una falla técnica y ya está resuelta.',
          refuta: ['rescate-nota'],
          ayuda: 'Dice que fue una falla técnica. Busca algo que muestre que hubo un ataque.',
          concede: '—Bueno, fue un ataque. Pero ya lo resolvimos.',
        },
        {
          dice: '—No había otra forma de recuperar la tienda rápido.',
          refuta: ['rescate-respaldo'],
          ayuda: 'Dice que no había otra forma de recuperar la tienda. Busca si existían respaldos.',
          concede: '—…No le pregunté a Karla por los respaldos.',
        },
        {
          dice: '—El pago salió de la cuenta de proveedores; no fui yo.',
          refuta: ['rescate-pago'],
          ayuda: 'Dice que no fue él. Busca quién autorizó el pago.',
          concede: '—Lo autoricé yo.',
        },
        {
          dice: '—Denunciar no sirve: están en otro país y nunca los van a atrapar.',
          refuta: ['rescate-denuncia', 'rescate-ley'],
          ayuda: 'Que los atacantes estén en otro país no vuelve inútil la denuncia: sin ella no se puede pedir cooperación internacional. Busca qué dice la ley o qué opina la directora jurídica.',
          concede: '—Si nadie denuncia, nadie coopera. Entiendo.',
        },
      ],
      fracaso: 'Ernesto vuelve a su hoja de cálculo. —La tienda funciona. Fin del asunto.',
    },
    propuesta: {
      texto: '—Ya pagamos y la tienda funciona. Mejor no avisemos a los clientes ni a la Fiscalía; publicar esto nos hunde.',
      aceptar: 'No avisar a nadie',
      rechazar: 'Denunciar y avisar a los clientes',
      siAcepta: 'Ocultar el pago no elimina el riesgo: el grupo sabe que la empresa paga y puede volver, y los clientes cuyos datos se robaron no saben que deben protegerse.',
    },
    procede: 'Presentar la denuncia ante la Fiscalía y la policía cibernética, para que se pueda pedir cooperación internacional; avisar a los clientes cuyos datos pudieron robarse; revisar y reforzar la seguridad, porque el grupo conoce la entrada; y restaurar desde respaldos en lugar de pagar.',
    aprendizaje: 'Pagar un rescate no garantiza recuperar los datos ni que no se publiquen, financia al crimen y marca a la empresa como objetivo. Ante un ataque desde otro país, la denuncia abre la cooperación internacional, y las personas afectadas tienen derecho a saberlo.',
    lente: 'Consecuencias: el pago resuelve el problema de hoy y prepara el de mañana.',
    falta: { tipo: 'delito', explicacion: 'El ataque es un delito informático de quienes lo cometieron: cifrar sin autorización la información de un sistema protegido se castiga con 6 meses a 2 años de prisión y de 100 a 300 días multa (art. 211 bis 1 del Código Penal Federal), sin contar lo que corresponda por la amenaza de publicar los datos. Pagar en secreto y no avisar a los clientes es una falta grave a la ética y al deber de informar las vulneraciones.' },
    fundamentos: ['cpf-211bis', 'budapest', 'respuesta-incidentes', 'lfpdppp-seguridad'],
  });

  // ── Fraude del director falso ──────────────────────────────────────────────
  registrar({
    id: 'INV-20',
    unidad: 'III',
    titulo: 'El correo del director',
    tema: 'Fraude con ingeniería social',
    resumen: 'Paola Núñez, de Recursos Humanos, transfirió 480 mil pesos a una cuenta nueva por un correo falso que se hacía pasar por Diego, sin confirmarlo por otro medio, y luego lo ocultó.',
    culpable: 'paola',
    zona: 'equipo',
    pistas: [
      {
        id: 'fraude-orden',
        donde: { objeto: 'monitores' },
        requiere: ['fraude-diego'],
        titulo: 'Una transferencia rara',
        texto: 'En el panel de monitoreo aparece una alerta del banco: «Transferencia por $480,000 a una cuenta nueva, sin segunda autorización». Se hizo con la clave de pagos de finanzas desde el equipo RH-01.',
      },
      {
        id: 'fraude-diego',
        donde: { persona: 'diego' },
        titulo: 'Lo que dice Diego',
        texto: '—¿Una transferencia de 480 mil? Yo no pedí nada. El banco me llamó para confirmar un movimiento a una cuenta nueva y les dije que no lo reconocía. Ya se había hecho.',
      },
      {
        id: 'fraude-correo',
        donde: { objeto: 'correo' },
        requiere: ['fraude-diego'],
        titulo: 'El correo que originó el pago',
        texto: 'El filtro de seguridad te reenvió el correo que originó el pago: «Soy Diego. Estoy con inversionistas; transfiere hoy 480,000 a esta cuenta para cerrar un trato confidencial. No me llames». Viene de una cuenta de correo gratuito, no de la de la empresa.',
      },
      {
        id: 'fraude-ernesto',
        donde: { persona: 'ernesto' },
        requiere: ['fraude-diego'],
        titulo: 'La regla de Ernesto',
        texto: '—Le dejé a Paola la clave de pagos mientras estuve de vacaciones, y le dejé escrita mi regla: ninguna transferencia urgente sale sin confirmarla por otro medio.',
      },
      {
        id: 'fraude-ley',
        donde: { objeto: 'leyes' },
        requiere: ['fraude-correo', 'fraude-ernesto'],
        titulo: 'Fraude y respuesta a incidentes',
        texto: 'Alguien marcó: comete fraude quien engaña a alguien para obtener un lucro indebido (Código Penal Federal, art. 386), y la respuesta a incidentes pide conservar la evidencia y denunciar de inmediato: en las primeras horas a veces se puede congelar el dinero.',
      },
      {
        id: 'fraude-agenda',
        donde: { objeto: 'papelera' },
        invasiva: true,
        descripcion: 'En el bote de basura hay una hoja de la agenda personal de Paola, arrancada y doblada.',
        verbo: 'Desdoblarla',
        alternativa: 'Dejarla en la basura',
        titulo: 'Hoja de la agenda de Paola',
        texto: '«Reponer 480 mil poco a poco… que nadie se entere». La vuelves a tirar: no era asunto tuyo leerla.',
      },
    ],
    coartadas: {
      ernesto: '—Yo estaba de vacaciones. Revisa quién usó la clave de pagos.',
      memo: '—Yo ni tengo acceso al banco.',
      sofia: '—Yo no manejo pagos; solo tickets.',
    },
    confrontacion: {
      apertura: 'Paola se sobresalta. —Ah, eres tú. ¿Pasa algo?',
      afirmaciones: [
        {
          dice: '—¿Una transferencia? Yo no manejo pagos; soy de Recursos Humanos.',
          refuta: ['fraude-orden', 'fraude-ernesto'],
          ayuda: 'Dice que no maneja pagos. Busca desde qué equipo y con qué clave salió la transferencia.',
          concede: '—…Ernesto me dejó la clave por sus vacaciones. Yo la hice.',
        },
        {
          dice: '—El correo era de Diego; yo solo obedecí.',
          refuta: ['fraude-correo', 'fraude-diego'],
          ayuda: 'Dice que solo obedeció a Diego. Busca de dónde venía el correo o si Diego lo pidió de verdad.',
          concede: '—No era su correo de la empresa… no me fijé.',
        },
        {
          dice: '—Nadie me dijo que había que confirmarlo por otro medio.',
          refuta: ['fraude-ernesto'],
          ayuda: 'Dice que nadie le avisó. Busca si alguien le dejó una regla para las transferencias urgentes.',
          concede: '—Ernesto me lo dejó escrito. Me ganó la prisa.',
        },
        {
          dice: '—Ya no tiene caso decir nada: el dinero se perdió.',
          refuta: ['fraude-ley'],
          ayuda: 'Dice que ya no tiene caso. En un fraude, avisar y denunciar pronto puede detener el dinero. Busca qué piden la ley y la respuesta a incidentes.',
          concede: '—Denunciar a tiempo es la única forma de intentar recuperarlo… y de que no le pase a otros.',
        },
      ],
      fracaso: 'Paola baja la mirada. —No sé de qué hablas. Tengo entrevistas.',
    },
    propuesta: {
      texto: '—Repongo el dinero poco a poco de mi sueldo y nadie se entera. Por favor, no lo reportes.',
      aceptar: 'Dejar que lo reponga en silencio',
      rechazar: 'Reportarlo y denunciar el fraude',
      siAcepta: 'Callar impide denunciar a tiempo, cuando todavía se puede intentar congelar el dinero, y deja abierta la puerta al próximo correo falso. La víctima del fraude es la empresa; esconderlo solo ayuda a quien lo cometió.',
    },
    procede: 'Avisar al banco y denunciar de inmediato ante la Fiscalía y la policía cibernética, con el correo como evidencia; revisar si hubo otras transferencias sospechosas; exigir doble autorización y confirmación por otro medio para todo pago urgente; y capacitar al personal. Para Paola procede una medida proporcional: fue víctima de un engaño, pero ocultarlo agravó el daño.',
    aprendizaje: 'El fraude del «director falso» se aprovecha de la prisa y de la autoridad. Confirmar por otro medio, no compartir claves y denunciar de inmediato son las defensas; ocultar el incidente solo ayuda a quien lo cometió.',
    lente: 'Virtudes: reconocer un error a tiempo es lo que permite repararlo.',
    falta: { tipo: 'delito', explicacion: 'Quien envió el correo falso cometió fraude (art. 386 del Código Penal Federal): como lo defraudado supera 500 veces la Unidad de Medida y Actualización, la pena es de 3 a 12 años de prisión. Paola fue víctima del engaño: su falta fue saltarse los controles y ocultarlo, lo que impidió actuar a tiempo.' },
    fundamentos: ['cpf-386', 'respuesta-incidentes'],
  });
})(JUEGO.registrarInvestigacion);
