/*
 * La oficina de Ajolote Labs en 2D: mapa en cuadrícula, personas, objetos con los que se
 * puede interactuar, el lugar donde ocurre cada caso y la búsqueda de rutas.
 * Solo datos y funciones puras (sin DOM): se prueba con Node en tests/oficina.test.js.
 */
/* global JUEGO */
JUEGO.oficina = (function (congelar) {
  'use strict';

  /** Tamaño de cada casilla en píxeles de pixel art. */
  const TAM = 16;

  /*
   * Cada letra es una casilla. Habitaciones: sala de juntas (arriba a la izquierda), área de equipo,
   * cuarto de servidores, recepción con la entrada (abajo a la izquierda), tu oficina de Cumplimiento
   * (con la computadora de indicadores, "I"), dirección y soporte. El pasillo las une.
   * El equipo tiene una impresora ("R") y soporte, un bote de basura ("U").
   */
  const MAPA = [
    '###ppp###WWWWWWWWW########',
    '#,,,,,,,#P.......H#SSSSS:#',
    '#,TTTTT,#.bd.bd.bd#::::::#',
    '#,TTTTT,#.........#:MMM::#',
    '#,,,,,,,#.cd.cd.HP#::::::#',
    '#P,,,,,P#........R#::::SS#',
    '###--##########--###--####',
    '#P----------------------P#',
    '#------------------------#',
    '##----####-#####--####--##',
    '#P____P#H...P#......#K...#',
    '#AA____#.cd.t#bd..db#LLL.#',
    '#______#.....#......#....#',
    '#FF____#P...I#cd..HH#H..P#',
    '#______#.....#......#...U#',
    '###EE#####################',
  ];

  const LEYENDA = {
    '#': { nombre: 'pared', solida: true, muro: true },
    W: { nombre: 'ventana', solida: true, muro: true },
    p: { nombre: 'pizarrón', solida: true, muro: true },
    '-': { nombre: 'pasillo', piso: true },
    '.': { nombre: 'alfombra', piso: true },
    ',': { nombre: 'piso de madera', piso: true },
    ':': { nombre: 'piso técnico', piso: true },
    _: { nombre: 'piso de recepción', piso: true },
    E: { nombre: 'entrada' },
    c: { nombre: 'escritorio con computadora', solida: true },
    b: { nombre: 'escritorio con monitor de espaldas', solida: true },
    d: { nombre: 'escritorio', solida: true },
    T: { nombre: 'mesa de juntas', solida: true },
    S: { nombre: 'rack de servidores', solida: true },
    M: { nombre: 'monitores de seguridad', solida: true },
    P: { nombre: 'planta', solida: true },
    A: { nombre: 'acuario', solida: true },
    F: { nombre: 'sofá', solida: true },
    K: { nombre: 'cafetera', solida: true },
    H: { nombre: 'librero', solida: true },
    L: { nombre: 'mostrador de soporte', solida: true },
    t: { nombre: 'teléfono', solida: true },
    I: { nombre: 'computadora de indicadores', solida: true },
    R: { nombre: 'impresora', solida: true },
    U: { nombre: 'bote de basura', solida: true },
  };

  const ANCHO = MAPA[0].length;
  const ALTO = MAPA.length;

  const DIRECCIONES = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] };

  /** Donde aparece la persona jugadora: recién llegada por la puerta de recepción. */
  const INICIO = { x: 3, y: 14, dir: 'arriba' };

  /** Lugar de quien convoca una reunión: frente al pizarrón, a la cabeza de la mesa. */
  const CABECERA = { x: 4, y: 1, dir: 'abajo' };

  /** Silla de tu escritorio (las demás sillas son el lugar de cada persona). */
  const SILLA_PROPIA = { x: 9, y: 12, dir: 'arriba' };

  /*
   * Personas de Ajolote Labs. "nombre" debe coincidir con el inicio del remitente de sus casos
   * (js/datos/actoN.js) para que los chats y reuniones ocurran con ellas.
   */
  const PERSONAS = [
    {
      id: 'lucia', nombre: 'Lucía Robles', zona: 'la dirección', x: 14, y: 14, dir: 'arriba', escritorio: [[14, 13], [15, 13]],
      apariencia: { cabello: 'chongo', colorCabello: '#2a2320', piel: '#c68a5e', camisa: '#6b2d3a', acento: '#e6c46a', pantalon: '#2b2f36', lentes: true },
      saludo: 'Recuerda el modelo: identifica a las personas afectadas, revisa normas y valores, evalúa con tres lentes y actúa con transparencia.',
    },
    {
      id: 'diego', nombre: 'Diego Fernández', zona: 'la dirección', x: 14, y: 10, dir: 'abajo', escritorio: [[14, 11], [15, 11]],
      apariencia: { cabello: 'corto', colorCabello: '#1d1d1f', piel: '#e0b48a', camisa: '#eeeae0', acento: '#c0563f', pantalon: '#2e3a40' },
      saludo: 'Quiero que crezcamos rápido… pero sin escándalos. Para eso te contratamos.',
    },
    {
      id: 'ernesto', nombre: 'Ernesto Salas', zona: 'la dirección', x: 19, y: 10, dir: 'abajo', escritorio: [[18, 11], [19, 11]],
      apariencia: { cabello: 'corto', colorCabello: '#9a9a9a', piel: '#c99068', camisa: '#34495e', acento: '#e6dccb', pantalon: '#232b33' },
      saludo: 'Mi regla de oro: ninguna transferencia urgente sale sin confirmarla por otro medio.',
    },
    {
      id: 'karla', nombre: 'Karla Méndez', zona: 'el área de equipo', x: 10, y: 1, dir: 'abajo', escritorio: [[10, 2], [11, 2]],
      apariencia: { cabello: 'largo', colorCabello: '#5a2d1a', piel: '#b97a50', camisa: '#3f8f5a', acento: '#2f6e45', pantalon: '#2e3a40' },
      saludo: 'Antes de copiar código de internet, revisa su licencia. Lo aprendí por las malas.',
    },
    {
      id: 'ivan', nombre: 'Iván Torres', zona: 'el área de equipo', x: 13, y: 1, dir: 'abajo', escritorio: [[13, 2], [14, 2]],
      apariencia: { cabello: 'corto', colorCabello: '#2b2b2b', piel: '#a86c45', camisa: '#5b4b9a', acento: '#8f80d0', pantalon: '#2b2f36', lentes: true },
      saludo: 'Un modelo aprende lo que hay en los datos… incluidos sus sesgos.',
    },
    {
      id: 'memo', nombre: 'Memo Ortiz', zona: 'el área de equipo', x: 16, y: 1, dir: 'abajo', escritorio: [[16, 2], [17, 2]],
      apariencia: { cabello: 'corto', colorCabello: '#6b4226', piel: '#e3b98f', camisa: '#e8a93c', acento: '#fdfaf3', pantalon: '#3b4f6b' },
      saludo: '¡Hola! Ya aprendí a citar mis fuentes… casi siempre.',
    },
    {
      id: 'oscar', nombre: 'Óscar Ruiz', zona: 'el área de equipo', x: 10, y: 5, dir: 'arriba', escritorio: [[10, 4], [11, 4]],
      apariencia: { cabello: 'corto', colorCabello: '#c9a15b', piel: '#e8c39e', camisa: '#c0563f', acento: '#f5e7c8', pantalon: '#2e3a40' },
      saludo: 'La mejor campaña es un producto en el que la gente confía.',
    },
    {
      id: 'paola', nombre: 'Paola Núñez', zona: 'el área de equipo', x: 13, y: 5, dir: 'arriba', escritorio: [[13, 4], [14, 4]],
      apariencia: { cabello: 'largo', colorCabello: '#1a1a1a', piel: '#d19a70', camisa: '#7fb5a5', acento: '#fdfaf3', pantalon: '#3a3f4a' },
      saludo: 'Ante un caso de acoso, lo primero es escuchar, proteger a la persona y documentar.',
    },
    {
      id: 'sofia', nombre: 'Sofía Lara', zona: 'soporte', x: 22, y: 12, dir: 'arriba', escritorio: [[21, 11], [22, 11], [23, 11]],
      apariencia: { cabello: 'chongo', colorCabello: '#8b3a2b', piel: '#f0c8a0', camisa: '#2f80a0', acento: '#1d2a30', pantalon: '#2b2f36' },
      saludo: 'Cada ticket es una persona esperando respuesta.',
    },
  ];

  /** Objetos con los que se puede interactuar (mirándolos y pulsando E, o con clic). */
  const OBJETOS = [
    { id: 'expediente', area: [[8, 10]], accion: 'expediente', texto: 'Tu librero: aquí guardas el expediente legal con cada fundamento que descubres.' },
    { id: 'indicadores', area: [[12, 13]], accion: 'indicadores', texto: 'Tu computadora de indicadores: cumplimiento legal, reputación, confianza de usuarios y finanzas de Ajolote Labs.' },
    { id: 'acuario', nombre: 'Acuario de la recepción', area: [[1, 11], [2, 11]], texto: 'Un ajolote nada tranquilo. Llegó de un criadero autorizado: hasta la mascota de la oficina cumple la ley.' },
    { id: 'cafetera', nombre: 'Cafetera de soporte', area: [[21, 10]], texto: 'Un café antes de decidir: las decisiones éticas no se toman con prisa.' },
    { id: 'pizarron', nombre: 'Pizarrón de la sala de juntas', area: [[3, 0], [4, 0], [5, 0]], texto: 'En el pizarrón: «Identificar → Normas y valores → Tres lentes → Actuar y revisar».' },
    { id: 'leyes', nombre: 'Códigos y leyes', area: [[18, 13]], texto: 'Códigos y leyes: la Constitución, la LFPDPPP, la Ley Federal del Derecho de Autor y la Ley Federal de Protección a la Propiedad Industrial.' },
    { id: 'manuales', nombre: 'Librero de manuales', area: [[16, 4]], texto: 'Manuales de programación y una copia impresa del Código de Ética de la ACM.' },
    { id: 'laptops', nombre: 'Laptops viejas', area: [[21, 13]], texto: 'Laptops viejas esperando destino. Tirarlas a la basura no es opción: son residuos electrónicos.' },
    { id: 'servidores', nombre: 'Consola de los servidores', area: [[19, 1], [20, 1], [21, 1], [22, 1], [23, 1], [23, 5], [24, 5]], texto: 'Los servidores zumban. Aquí viven los datos de miles de pacientes de CitaSana.' },
    /* Lugares donde puede haber pistas de las investigaciones ocultas (js/datos/investigaciones1.js y investigaciones2.js). */
    { id: 'monitores', nombre: 'Panel de monitoreo', area: [[20, 3], [21, 3], [22, 3]], texto: 'Las pantallas de monitoreo muestran el tráfico de la red, los accesos y las exportaciones de datos. Todo parece en orden.' },
    { id: 'archivero', nombre: 'Archivero de dirección', area: [[19, 13]], texto: 'El archivero de dirección: contratos, facturas e inventarios, bien acomodados.' },
    { id: 'impresora', nombre: 'Impresora del equipo', area: [[17, 5]], texto: 'La impresora del equipo. La charola está vacía.' },
    { id: 'papelera', nombre: 'Bote de basura', area: [[24, 14]], texto: 'El bote de basura de soporte: vasos de café y envolturas de galletas.' },
    { id: 'libro-visitas', nombre: 'Libro de visitas', area: [[1, 13], [2, 13]], texto: 'El sofá de las visitas. En la mesita está el libro donde se anota quién entra y sale de la oficina.' },
    { id: 'laptop-juntas', nombre: 'Mesa de juntas', area: [[3, 2]], texto: 'Una laptop sobre la mesa de juntas, con la tapa cerrada.' },
    { id: 'telefono', nombre: 'Tu teléfono', area: [[12, 11]], texto: 'Tu teléfono. No hay mensajes nuevos en el buzón de voz.' },
    { id: 'correo', nombre: 'Tu computadora', area: [[9, 11], [10, 11]], texto: 'Tu computadora. La bandeja de entrada está al día.' },
    /* La puerta de la recepción: por ahí se termina la jornada (lo no resuelto queda revelado al final). */
    { id: 'salida', nombre: 'Salida', area: [[3, 15], [4, 15]], accion: 'terminar', texto: 'La salida de la oficina.' },
  ];

  /** Lugares fijos donde ocurren los casos. "marca" es la casilla donde aparece el signo de aviso. */
  const LUGARES = {
    escritorio: { area: [[9, 11], [10, 11]], marca: [9, 11] },
    telefono: { area: [[12, 11]], marca: [12, 11] },
    juntas: { area: [[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3]], marca: [4, 2] },
    monitoreo: { area: [[20, 3], [21, 3], [22, 3]], marca: [21, 3] },
    soporte: { area: [[21, 11], [22, 11], [23, 11]], marca: [22, 11] },
    /* El cliente se sienta frente a la mesa de juntas, del lado de la ventana; se le habla ahí. */
    clientes: { area: [[4, 4]], marca: [4, 4], asiento: { x: 4, y: 4, dir: 'arriba' } },
  };

  /** Qué lugar corresponde a cada canal y qué texto ve la persona jugadora. */
  const CANALES = {
    correo: { lugar: 'escritorio', instruccion: 'Lee el correo en la computadora de tu escritorio, en la oficina de Cumplimiento.', verbo: 'Leer el correo' },
    chat: { lugar: 'escritorio', instruccion: 'Lee el chat en la computadora de tu escritorio.', verbo: 'Leer el chat' },
    llamada: { lugar: 'telefono', instruccion: 'Contesta el teléfono de tu oficina.', verbo: 'Contestar el teléfono' },
    ticket: { lugar: 'soporte', instruccion: 'Atiende el ticket en la mesa de soporte.', verbo: 'Atender el ticket' },
    alerta: { lugar: 'monitoreo', instruccion: 'Revisa la alerta en los monitores del cuarto de servidores.', verbo: 'Revisar la alerta' },
    reunion: { lugar: 'juntas', instruccion: 'Ve a la sala de juntas.', verbo: 'Entrar a la reunión' },
    cliente: { lugar: 'clientes', instruccion: 'Un cliente te espera en la sala de juntas.', verbo: 'Atender al cliente' },
  };

  /** Rótulos de cada habitación (posición en casillas; x es el centro del texto). */
  const LETREROS = [
    { texto: 'SALA DE JUNTAS', x: 7.1, y: 6 },
    { texto: 'EQUIPO', x: 12, y: 6 },
    { texto: 'SERVIDORES', x: 23.6, y: 6 },
    { texto: 'CUMPLIMIENTO', x: 7.9, y: 9 },
    { texto: 'DIRECCIÓN', x: 13.4, y: 9 },
    { texto: 'SOPORTE', x: 20, y: 9 },
  ];

  // ── Consultas del mapa ─────────────────────────────────────────────────────
  function letra(x, y) {
    if (y < 0 || y >= ALTO || x < 0 || x >= ANCHO) return '#';
    return MAPA[y][x];
  }

  function esTransitable(x, y) {
    return !LEYENDA[letra(x, y)].solida;
  }

  function clave(x, y) {
    return x + ',' + y;
  }

  function vecinos(x, y) {
    return Object.values(DIRECCIONES).map(function (d) { return [x + d[0], y + d[1]]; });
  }

  /**
   * Casillas transitables junto a un área (arriba, abajo o a los lados), sin repetir.
   * Ahí se para la persona jugadora para interactuar con lo que ocupa el área.
   * @param {Array<[number, number]>} area
   * @returns {Array<[number, number]>}
   */
  function paradasDe(area) {
    const enArea = new Set(area.map(function (c) { return clave(c[0], c[1]); }));
    const vistas = new Set();
    const paradas = [];
    area.forEach(function (casilla) {
      vecinos(casilla[0], casilla[1]).forEach(function (v) {
        const k = clave(v[0], v[1]);
        if (enArea.has(k) || vistas.has(k) || !esTransitable(v[0], v[1])) return;
        vistas.add(k);
        paradas.push(v);
      });
    });
    return paradas;
  }

  /**
   * Ruta más corta (búsqueda en anchura) desde el origen hasta cualquiera de los destinos.
   * @param {[number, number]} origen
   * @param {Array<[number, number]>} destinos
   * @param {(x: number, y: number) => boolean} [ocupada]  casillas transitables pero bloqueadas (p. ej., por personas)
   * @returns {Array<[number, number]>|null}  pasos sin incluir el origen; [] si ya está en un destino; null si no hay ruta
   */
  function buscarRuta(origen, destinos, ocupada) {
    const metas = new Set(destinos.map(function (c) { return clave(c[0], c[1]); }));
    if (metas.has(clave(origen[0], origen[1]))) return [];
    const previo = new Map([[clave(origen[0], origen[1]), null]]);
    const cola = [origen];
    for (let i = 0; i < cola.length; i += 1) {
      const actual = cola[i];
      const siguientes = vecinos(actual[0], actual[1]);
      for (let j = 0; j < siguientes.length; j += 1) {
        const v = siguientes[j];
        const k = clave(v[0], v[1]);
        if (previo.has(k) || !esTransitable(v[0], v[1]) || (ocupada && ocupada(v[0], v[1]))) continue;
        previo.set(k, actual);
        if (metas.has(k)) return reconstruirRuta(previo, v);
        cola.push(v);
      }
    }
    return null;
  }

  function reconstruirRuta(previo, fin) {
    const ruta = [];
    for (let paso = fin; paso; paso = previo.get(clave(paso[0], paso[1]))) ruta.unshift(paso);
    return ruta.slice(1);
  }

  /** Dirección dominante para mirar desde una casilla hacia otra. */
  function direccionHacia(desde, hacia) {
    const dx = hacia[0] - desde[0];
    const dy = hacia[1] - desde[1];
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'derecha' : 'izquierda';
    return dy < 0 ? 'arriba' : 'abajo';
  }

  function objetoEn(x, y) {
    return OBJETOS.find(function (o) {
      return o.area.some(function (c) { return c[0] === x && c[1] === y; });
    }) || null;
  }

  function personaDe(remitente) {
    return PERSONAS.find(function (p) { return remitente.indexOf(p.nombre) === 0; }) || null;
  }

  function primerNombre(persona) {
    return persona.nombre.split(' ')[0];
  }

  /**
   * Dónde ocurre un caso dentro de la oficina.
   * - Chats de alguien de la empresa: se habla en persona, en su lugar.
   * - Reuniones convocadas por alguien de la empresa: esa persona camina a la cabecera de la sala de juntas.
   * - Reuniones con clientes: el cliente (visitante) se sienta en la sala de juntas.
   * - Lo demás (y remitentes externos): el lugar fijo del canal.
   * @returns {{ lugar: string, area: Array<[number, number]>, marca: [number, number], personaId: string|null,
   *   reubicar: { persona: string, x: number, y: number, dir: string }|null, visitante: { x: number, y: number, dir: string }|null,
   *   urgente: boolean, instruccion: string, verbo: string }}
   */
  function destinoDeCaso(caso) {
    const canal = CANALES[caso.canal];
    if (!canal) throw new Error('Canal sin lugar en la oficina: ' + caso.canal);
    const persona = personaDe(caso.remitente);
    const urgente = caso.tipo === 'evento' || caso.canal === 'alerta';

    if (caso.canal === 'chat' && persona) {
      return congelar({
        lugar: persona.id,
        area: [[persona.x, persona.y]].concat(persona.escritorio),
        marca: [persona.x, persona.y],
        personaId: persona.id,
        reubicar: null,
        visitante: null,
        urgente: urgente,
        instruccion: 'Ve a hablar con ' + persona.nombre + ' en ' + persona.zona + '.',
        verbo: 'Hablar con ' + primerNombre(persona),
      });
    }
    if (caso.canal === 'reunion' && persona) {
      return congelar({
        lugar: 'juntas',
        area: LUGARES.juntas.area.concat([[CABECERA.x, CABECERA.y]]),
        marca: [CABECERA.x, CABECERA.y],
        personaId: persona.id,
        reubicar: { persona: persona.id, x: CABECERA.x, y: CABECERA.y, dir: CABECERA.dir },
        visitante: null,
        urgente: urgente,
        instruccion: 'Ve a la sala de juntas: ' + persona.nombre + ' te espera.',
        verbo: canal.verbo,
      });
    }
    const lugar = LUGARES[canal.lugar];
    const empresa = caso.cliente && caso.cliente.empresa;
    return congelar({
      lugar: canal.lugar,
      area: lugar.area,
      marca: lugar.marca,
      personaId: null,
      reubicar: null,
      visitante: lugar.asiento || null,
      urgente: urgente,
      instruccion: empresa ? 'Ve a la sala de juntas: ' + empresa + ' te espera.' : canal.instruccion,
      verbo: canal.verbo,
    });
  }

  return congelar({
    TAM: TAM,
    ANCHO: ANCHO,
    ALTO: ALTO,
    MAPA: MAPA,
    LEYENDA: LEYENDA,
    DIRECCIONES: DIRECCIONES,
    INICIO: INICIO,
    CABECERA: CABECERA,
    SILLA_PROPIA: SILLA_PROPIA,
    PERSONAS: PERSONAS,
    OBJETOS: OBJETOS,
    LUGARES: LUGARES,
    LETREROS: LETREROS,
    letra: letra,
    esTransitable: esTransitable,
    paradasDe: paradasDe,
    buscarRuta: buscarRuta,
    direccionHacia: direccionHacia,
    objetoEn: objetoEn,
    personaDe: personaDe,
    destinoDeCaso: destinoDeCaso,
  });
})(JUEGO.congelar);
