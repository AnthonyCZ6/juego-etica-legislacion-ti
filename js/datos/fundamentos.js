/*
 * Catálogo de fundamentos legales y éticos que citan los casos.
 * Es el ÚNICO lugar donde están las citas: verifícalas aquí contra las fuentes oficiales
 * (DOF, portal de leyes federales vigentes de la Cámara de Diputados, EUR-Lex, UNESCO).
 *
 * Forma: id → { categoria: 'mexico'|'internacional'|'etica', titulo, referencia, resumen }
 */
/* global JUEGO */
JUEGO.fundamentos = JUEGO.congelar({
  // ── Ética y buenas prácticas ──────────────────────────────────────────────
  'conceptos-moral-etica-derecho': {
    categoria: 'etica',
    titulo: 'Moral, ética y derecho',
    referencia: 'Conceptos fundamentales',
    resumen: 'La moral es el conjunto de normas y costumbres que un grupo considera buenas. Los valores son las cualidades que orientan la conducta, como la honestidad, el respeto, la responsabilidad, la justicia y la confidencialidad. La ética es la reflexión racional y crítica sobre esas normas y valores. El derecho son normas obligatorias cuyo incumplimiento sanciona el Estado. Algo legal no siempre es ético, y algo inmoral no siempre es delito.',
  },
  'modelo-decision': {
    categoria: 'etica',
    titulo: 'Modelo de toma de decisiones éticas',
    referencia: 'Identificar · Determinar · Evaluar · Actuar',
    resumen: 'Identificar los hechos y a las partes interesadas; determinar las normas y valores en juego; evaluar las opciones con tres lentes (consecuencias, deberes y virtudes); actuar con transparencia y revisar el resultado.',
  },
  'codigo-acm-ieee': {
    categoria: 'etica',
    titulo: 'Código de Ética y Práctica Profesional de la Ingeniería de Software (ACM/IEEE-CS)',
    referencia: 'Principios 1 (Público) y 3 (Producto)',
    resumen: 'Quienes desarrollan software deben actuar de forma coherente con el interés público y asegurar que sus productos cumplan los estándares profesionales más altos posibles, sin ocultar riesgos conocidos.',
  },
  'codigo-acm-2018': {
    categoria: 'etica',
    titulo: 'Código de Ética y Conducta Profesional de la ACM (2018)',
    referencia: 'Principios 1.2 (Evitar daño), 1.4 (Ser justo y no discriminar) y 1.6 (Respetar la privacidad)',
    resumen: 'Las y los profesionales de la computación deben evitar consecuencias dañinas, actuar con justicia sin discriminar y respetar la privacidad de las personas.',
  },
  'investigacion-interna': {
    categoria: 'etica',
    titulo: 'Buenas prácticas de investigación interna',
    referencia: 'Debido proceso y presunción de inocencia (CPEUM, art. 20, apartado B, fr. I)',
    resumen: 'Una investigación interna debe ser objetiva, confidencial y basada en evidencia: se acusa con pruebas, no con sospechas. Hay que respetar la presunción de inocencia y el derecho de la persona señalada a dar su versión, y usar fuentes legítimas de la empresa (bitácoras, inventarios, registros), sin invadir su vida privada.',
  },
  'respuesta-incidentes': {
    categoria: 'etica',
    titulo: 'Respuesta a incidentes de seguridad (NIST SP 800-61)',
    referencia: 'Buenas prácticas',
    resumen: 'Prepararse, detectar y analizar, contener, erradicar, recuperar y aprender del incidente. Incluye preservar la evidencia digital y denunciar ante la Fiscalía y la policía cibernética.',
  },
  'iso-26000': {
    categoria: 'etica',
    titulo: 'ISO 26000: Guía de responsabilidad social',
    referencia: 'Norma internacional (guía, no certificable)',
    resumen: 'Orienta a las organizaciones a responder por los impactos de sus decisiones en la sociedad y el medio ambiente: derechos humanos, prácticas laborales, medio ambiente, prácticas justas de operación y asuntos de consumidores.',
  },
  belmont: {
    categoria: 'etica',
    titulo: 'Informe Belmont (1979)',
    referencia: 'Principios éticos para la investigación con personas',
    resumen: 'Respeto por las personas (consentimiento informado), beneficencia (no dañar y maximizar beneficios) y justicia (repartir con equidad cargas y beneficios de la investigación).',
  },
  aoir: {
    categoria: 'etica',
    titulo: 'Lineamientos éticos de la AoIR para la investigación en internet (3.0, 2019)',
    referencia: 'Association of Internet Researchers',
    resumen: 'Que un dato sea visible en internet no significa que pueda usarse sin más: hay que considerar la expectativa de privacidad de las personas, la sensibilidad del tema y el riesgo de reidentificación, por ejemplo, por citas textuales.',
  },

  // ── Constitución y leyes mexicanas ───────────────────────────────────────
  'cpeum-1': {
    categoria: 'mexico',
    titulo: 'Constitución Política de los Estados Unidos Mexicanos',
    referencia: 'Art. 1, último párrafo',
    resumen: 'Prohíbe toda discriminación motivada por origen étnico o nacional, género, edad, discapacidad, condición social, condiciones de salud, religión, opiniones, preferencias sexuales, estado civil o cualquier otra que atente contra la dignidad humana.',
  },
  'cpeum-6-7': {
    categoria: 'mexico',
    titulo: 'Constitución Política de los Estados Unidos Mexicanos',
    referencia: 'Arts. 6 y 7',
    resumen: 'Garantizan la libre manifestación de las ideas, la libertad de difundirlas por cualquier medio y el derecho a la información, incluido el acceso a las TIC e internet. Sus límites son el ataque a la moral, la vida privada o los derechos de terceros, provocar algún delito o perturbar el orden público.',
  },
  'cpeum-8': {
    categoria: 'mexico',
    titulo: 'Constitución Política de los Estados Unidos Mexicanos',
    referencia: 'Art. 8 (derecho de petición)',
    resumen: 'Los servidores públicos deben respetar el derecho de petición formulado por escrito, de manera pacífica y respetuosa. A toda petición debe recaer un acuerdo escrito de la autoridad, que debe darse a conocer en breve término a quien la hizo.',
  },
  'cpeum-16': {
    categoria: 'mexico',
    titulo: 'Constitución Política de los Estados Unidos Mexicanos',
    referencia: 'Art. 16, segundo párrafo',
    resumen: 'Toda persona tiene derecho a la protección de sus datos personales, al acceso, rectificación y cancelación de los mismos, así como a manifestar su oposición (derechos ARCO).',
  },
  'cpeum-16-comunicaciones': {
    categoria: 'mexico',
    titulo: 'Constitución Política de los Estados Unidos Mexicanos',
    referencia: 'Art. 16 (inviolabilidad de las comunicaciones privadas)',
    resumen: 'Las comunicaciones privadas son inviolables y la ley sanciona penalmente cualquier acto que atente contra su libertad y privacía, salvo cuando las aporta voluntariamente alguna de las personas que participan en ellas. Revisar sin permiso el celular, el correo o las pertenencias personales de alguien no produce una prueba válida: es otra falta.',
  },
  'lfpdppp-principios': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20-03-2025)',
    referencia: 'Principios y aviso de privacidad',
    resumen: 'Quien trata datos personales debe respetar los principios de licitud, finalidad, lealtad, consentimiento, calidad, proporcionalidad, información y responsabilidad, y poner a disposición de las personas un aviso de privacidad. Con la nueva ley de 2025, que abrogó la de 2010, la autoridad en la materia es la Secretaría Anticorrupción y Buen Gobierno (antes INAI).',
  },
  'lfpdppp-sensibles': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares',
    referencia: 'Art. 8 (datos personales sensibles)',
    resumen: 'Los datos que revelan aspectos íntimos o cuyo mal uso puede discriminar, como el estado de salud, el origen étnico, las creencias o la preferencia sexual, requieren consentimiento expreso y por escrito (firma autógrafa, firma electrónica u otro mecanismo de autenticación) y medidas de protección reforzadas. No pueden crearse bases con datos sensibles sin una finalidad legítima y concreta.',
  },
  'lfpdppp-transferencias': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares',
    referencia: 'Transferencias de datos',
    resumen: 'Compartir o vender datos personales a terceros requiere, por regla general, el consentimiento de la persona titular y debe estar informado en el aviso de privacidad. Usar los datos para una finalidad distinta viola el principio de finalidad.',
  },
  'lfpdppp-arco': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares',
    referencia: 'Derechos ARCO',
    resumen: 'El responsable debe atender las solicitudes de acceso, rectificación, cancelación u oposición en los plazos que fija la ley, previa acreditación de la identidad de la persona titular. Si no responde, la persona puede acudir a la autoridad.',
  },
  'lfpdppp-seguridad': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares',
    referencia: 'Deber de seguridad y vulneraciones',
    resumen: 'El responsable debe aplicar medidas de seguridad administrativas, técnicas y físicas, e informar a las personas titulares sobre las vulneraciones que afecten de forma significativa sus derechos. Al terminar la finalidad, los datos deben suprimirse de forma segura.',
  },
  'lfpdppp-sanciones': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares',
    referencia: 'Infracciones y sanciones; delitos (arts. 62 a 64)',
    resumen: 'El incumplimiento de la ley se sanciona con multas administrativas. Además, es delito: de 3 meses a 3 años de prisión para quien, autorizado para tratar datos personales, con ánimo de lucro provoque una vulneración de seguridad de las bases bajo su custodia (art. 62); de 6 meses a 5 años para quien, para obtener un lucro indebido, trate datos mediante engaño (art. 63). Si son datos sensibles, las penas se duplican (art. 64).',
  },
  'lfda-5-13': {
    categoria: 'mexico',
    titulo: 'Ley Federal del Derecho de Autor',
    referencia: 'Arts. 5 y 13',
    resumen: 'Las obras se protegen desde que se fijan en un soporte material, sin necesidad de registro. Entre las ramas protegidas están las obras literarias, musicales, audiovisuales, de diseño y los programas de cómputo.',
  },
  'lfda-21': {
    categoria: 'mexico',
    titulo: 'Ley Federal del Derecho de Autor',
    referencia: 'Arts. 19 y 21 (derechos morales)',
    resumen: 'El autor puede exigir siempre que se reconozca su calidad de autor. Los derechos morales son perpetuos, inalienables, imprescriptibles e irrenunciables: presentar como propia la obra ajena (plagio) los viola. Publicar una obra sustituyendo el nombre de su autor por otro es, además, delito: de 3 a 7 años de prisión (art. 427 del Código Penal Federal).',
  },
  'lfda-148': {
    categoria: 'mexico',
    titulo: 'Ley Federal del Derecho de Autor',
    referencia: 'Art. 148 (limitaciones: derecho de cita)',
    resumen: 'Se permite citar textos sin autorización, siempre que la cantidad tomada no sea una reproducción simulada y sustancial de la obra, se cite invariablemente la fuente y no se altere la obra.',
  },
  'lfda-software': {
    categoria: 'mexico',
    titulo: 'Ley Federal del Derecho de Autor',
    referencia: 'Arts. 101 a 106 (programas de computación)',
    resumen: 'El software se protege como obra literaria. Salvo pacto en contrario, el creado por personas empleadas en sus funciones pertenece al empleador (art. 103), y el titular autoriza o prohíbe su reproducción, distribución, modificación y descompilación (art. 106).',
  },
  lfppi: {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección a la Propiedad Industrial (2020)',
    referencia: 'Patentes, marcas y secretos industriales (IMPI)',
    resumen: 'Ante el IMPI se protegen las patentes (invenciones nuevas, con actividad inventiva y aplicación industrial; 20 años improrrogables) y las marcas (signos que distinguen productos o servicios; 10 años renovables). Los secretos industriales se protegen mientras se mantengan confidenciales. Los programas de cómputo como tales no son invenciones patentables.',
  },
  'cpf-211bis': {
    categoria: 'mexico',
    titulo: 'Código Penal Federal',
    referencia: 'Arts. 211 bis 1 a 211 bis 7 (acceso ilícito a sistemas)',
    resumen: 'Sanciona a quien, sin autorización, modifique, destruya o provoque la pérdida de información en sistemas o equipos de informática protegidos por algún mecanismo de seguridad: de 6 meses a 2 años de prisión y de 100 a 300 días multa; a quien solo la conozca o copie, de 3 meses a 1 año (art. 211 bis 1). Las penas aumentan si los sistemas son del Estado o del sistema financiero (arts. 211 bis 2 a 211 bis 5).',
  },
  'cpf-386': {
    categoria: 'mexico',
    titulo: 'Código Penal Federal',
    referencia: 'Art. 386 (fraude)',
    resumen: 'Comete fraude quien, engañando a alguien o aprovechándose del error en que se encuentra, se hace ilícitamente de alguna cosa o alcanza un lucro indebido. La pena depende del monto: de 3 días a 6 meses de prisión si no excede 10 veces el salario; de 6 meses a 3 años hasta 500 veces, y de 3 a 12 años si es mayor (hoy esas cantidades se calculan en Unidades de Medida y Actualización).',
  },
  'cpf-424bis': {
    categoria: 'mexico',
    titulo: 'Código Penal Federal',
    referencia: 'Arts. 424, 424 bis y 427 Bis (delitos en materia de derechos de autor; reforma DOF 13-11-2026)',
    resumen: 'Castiga a quien, a escala comercial y sin autorización, use obras protegidas por la Ley Federal del Derecho de Autor (3 a 7 años de prisión, art. 424, fr. III), las reproduzca, distribuya o venda (4 a 10 años y de 2 mil a 20 mil días multa, art. 424 bis) o eluda sus medidas tecnológicas de protección, como la activación de un programa (3 a 7 años, art. 427 Bis).',
  },
  'cpf-199octies': {
    categoria: 'mexico',
    titulo: 'Código Penal Federal',
    referencia: 'Art. 199 Octies (violación a la intimidad sexual)',
    resumen: 'Comete este delito quien difunda, comparta o publique imágenes, audios o videos de contenido íntimo sexual de una persona sin su consentimiento. Se castiga con 3 a 6 años de prisión y multa.',
  },
  'violencia-digital': {
    categoria: 'mexico',
    titulo: 'Ley General de Acceso de las Mujeres a una Vida Libre de Violencia ("Ley Olimpia")',
    referencia: 'Violencia digital',
    resumen: 'Reconoce como violencia digital los actos realizados mediante tecnologías de la información que exponen, difunden o acosan a una persona y atentan contra su integridad, dignidad o vida privada.',
  },
  'nom-035': {
    categoria: 'mexico',
    titulo: 'NOM-035-STPS-2018',
    referencia: 'Factores de riesgo psicosocial en el trabajo',
    resumen: 'Obliga a los centros de trabajo a identificar y prevenir los factores de riesgo psicosocial y la violencia laboral, a promover un entorno organizacional favorable y a contar con una política y mecanismos para recibir quejas.',
  },
  'ccf-1916': {
    categoria: 'mexico',
    titulo: 'Código Civil Federal',
    referencia: 'Art. 1916 (daño moral)',
    resumen: 'Quien afecte a una persona en sus sentimientos, honor, reputación, vida privada, imagen o en la consideración que de ella tienen los demás, está obligado a reparar el daño mediante una indemnización.',
  },
  lfped: {
    categoria: 'mexico',
    titulo: 'Ley Federal para Prevenir y Eliminar la Discriminación',
    referencia: 'Prohibición de prácticas discriminatorias (CONAPRED)',
    resumen: 'Prohíbe negar, excluir o restringir derechos, como el acceso al empleo o al crédito, por motivos como el sexo, el origen étnico, la lengua, la edad o la condición social o económica.',
  },
  'lfpc-7': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección al Consumidor',
    referencia: 'Arts. 7 y 7 Bis',
    resumen: 'El proveedor debe informar y respetar los precios, garantías y condiciones ofrecidas, y exhibir de forma notoria el monto total a pagar por un bien o servicio.',
  },
  'lfpc-32': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección al Consumidor',
    referencia: 'Art. 32 (publicidad)',
    resumen: 'La información y la publicidad deben ser veraces, comprobables y libres de textos, imágenes u omisiones que induzcan o puedan inducir a error o confusión por engañosas o abusivas.',
  },
  'lfpc-76bis': {
    categoria: 'mexico',
    titulo: 'Ley Federal de Protección al Consumidor',
    referencia: 'Art. 76 Bis (comercio electrónico)',
    resumen: 'En las transacciones por medios electrónicos, el proveedor debe dar a conocer su domicilio y medios de contacto, proteger la información del consumidor, informar con claridad términos, condiciones y costos, y evitar prácticas comerciales engañosas. La PROFECO vigila su cumplimiento.',
  },
  'mx-ia': {
    categoria: 'mexico',
    titulo: 'Regulación de la inteligencia artificial en México',
    referencia: 'Marco aplicable',
    resumen: 'A noviembre de 2026, México no cuenta con una ley general de IA en vigor: hay iniciativas en el Congreso, incluida una reforma constitucional para facultarlo a legislar en la materia. Los sistemas de IA deben cumplir las leyes vigentes: protección de datos personales, no discriminación, protección al consumidor y derechos de autor.',
  },
  lgpgir: {
    categoria: 'mexico',
    titulo: 'Ley General para la Prevención y Gestión Integral de los Residuos',
    referencia: 'Residuos de manejo especial (tecnológicos)',
    resumen: 'Los residuos tecnológicos de la industria informática y los equipos electrónicos al final de su vida útil son residuos de manejo especial: deben gestionarse mediante planes de manejo y empresas autorizadas, no en la basura común.',
  },

  // ── Marcos internacionales ───────────────────────────────────────────────
  'ue-ia': {
    categoria: 'internacional',
    titulo: 'Reglamento (UE) 2024/1689 de Inteligencia Artificial',
    referencia: 'Sistemas de alto riesgo (Anexo III)',
    resumen: 'Clasifica la IA por niveles de riesgo. Los sistemas para seleccionar personal o evaluar la solvencia crediticia son de alto riesgo: exigen gestión de riesgos, datos de calidad, documentación, transparencia y supervisión humana. Aplica a quien ofrezca IA en la Unión Europea, aunque esté en otro país.',
  },
  'unesco-ia': {
    categoria: 'internacional',
    titulo: 'Recomendación sobre la Ética de la Inteligencia Artificial (UNESCO, 2021)',
    referencia: 'Adoptada por los Estados miembros, incluido México',
    resumen: 'Pide proporcionalidad y no causar daño, equidad y no discriminación, privacidad y protección de datos, transparencia y explicabilidad, y supervisión y responsabilidad humanas.',
  },
  budapest: {
    categoria: 'internacional',
    titulo: 'Convenio de Budapest sobre la Ciberdelincuencia (2001) y Convención de la ONU contra la Ciberdelincuencia (2024)',
    referencia: 'Cooperación internacional',
    resumen: 'Instrumentos para tipificar los delitos informáticos y cooperar entre países en investigaciones y en el intercambio de evidencia digital. México no ha ratificado el Convenio de Budapest; la Convención de la ONU fue adoptada por la Asamblea General en diciembre de 2024.',
  },
  basilea: {
    categoria: 'internacional',
    titulo: 'Convenio de Basilea',
    referencia: 'Movimientos transfronterizos de desechos peligrosos',
    resumen: 'Controla la exportación e importación de desechos peligrosos, incluidos muchos residuos electrónicos, para evitar que se trasladen a países sin capacidad de manejarlos.',
  },
  'creative-commons': {
    categoria: 'internacional',
    titulo: 'Licencias Creative Commons',
    referencia: 'BY · SA · NC · ND',
    resumen: 'Permiten compartir obras (no software) con condiciones: atribución al autor (BY), compartir igual (SA), no comercial (NC) y sin obras derivadas (ND). CC BY permite incluso el uso comercial si se da crédito.',
  },
  'licencias-software': {
    categoria: 'internacional',
    titulo: 'Licencias de software libre y de código abierto',
    referencia: 'Copyright, copyleft y licencias permisivas',
    resumen: 'Sin licencia, todos los derechos quedan reservados al autor (copyright). Las licencias permisivas (MIT, Apache 2.0) permiten reutilizar el código incluso en software cerrado, conservando el aviso de autoría. Las licencias copyleft (GPL-3.0) exigen que las obras derivadas que se distribuyan conserven la misma licencia y entreguen el código fuente.',
  },
});
