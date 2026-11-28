'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const { oficina, actos } = cargarJuego();
const todosLosCasos = actos.flatMap((acto) => acto.casos);

function alcanzable(desde, area) {
  return oficina.buscarRuta(desde, oficina.paradasDe(area)) !== null;
}

test('el mapa es rectangular y solo usa letras de la leyenda', () => {
  assert.equal(oficina.MAPA.length, oficina.ALTO);
  oficina.MAPA.forEach((fila, y) => {
    assert.equal(fila.length, oficina.ANCHO, `la fila ${y} mide ${fila.length}`);
    [...fila].forEach((letra, x) => assert.ok(oficina.LEYENDA[letra], `letra desconocida "${letra}" en (${x}, ${y})`));
  });
});

test('el borde del mapa está cerrado: solo la entrada no es sólida', () => {
  for (let x = 0; x < oficina.ANCHO; x += 1) {
    [0, oficina.ALTO - 1].forEach((y) => {
      if (oficina.letra(x, y) !== 'E') assert.ok(!oficina.esTransitable(x, y), `hueco en el borde (${x}, ${y})`);
    });
  }
  for (let y = 0; y < oficina.ALTO; y += 1) {
    assert.ok(!oficina.esTransitable(0, y) && !oficina.esTransitable(oficina.ANCHO - 1, y), `hueco lateral en la fila ${y}`);
  }
  assert.ok(!oficina.esTransitable(-1, 3) && !oficina.esTransitable(3, oficina.ALTO), 'fuera del mapa no se camina');
});

test('el inicio, las sillas de cada persona y la cabecera de la sala de juntas son transitables', () => {
  const inicio = oficina.INICIO;
  assert.ok(oficina.esTransitable(inicio.x, inicio.y));
  assert.ok(oficina.esTransitable(oficina.CABECERA.x, oficina.CABECERA.y));
  oficina.PERSONAS.forEach((p) => {
    assert.ok(oficina.esTransitable(p.x, p.y), `${p.nombre} está sobre un mueble`);
    p.escritorio.forEach(([x, y]) => assert.ok(!oficina.esTransitable(x, y), `el escritorio de ${p.nombre} no es un mueble`));
    assert.ok(oficina.DIRECCIONES[p.dir], `${p.nombre}: dirección inválida`);
  });
});

test('las personas tienen identificador y lugar únicos', () => {
  const ids = oficina.PERSONAS.map((p) => p.id);
  const lugares = oficina.PERSONAS.map((p) => `${p.x},${p.y}`);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(lugares).size, lugares.length);
});

test('desde la entrada se llega a cada persona, cada objeto y cada lugar de casos', () => {
  const inicio = [oficina.INICIO.x, oficina.INICIO.y];
  oficina.PERSONAS.forEach((p) => assert.ok(alcanzable(inicio, [[p.x, p.y]].concat(p.escritorio)), `no se llega con ${p.nombre}`));
  oficina.OBJETOS.forEach((o) => assert.ok(alcanzable(inicio, o.area), `no se llega al objeto ${o.id}`));
  Object.entries(oficina.LUGARES).forEach(([id, lugar]) => assert.ok(alcanzable(inicio, lugar.area), `no se llega a ${id}`));
  assert.ok(oficina.buscarRuta(inicio, [[oficina.CABECERA.x, oficina.CABECERA.y]]), 'no se llega a la cabecera');
});

/** Las personas sentadas en su lugar también bloquean el paso. */
function ocupadaPorPersonas(excepto) {
  return (x, y) => oficina.PERSONAS.some((p) => p.id !== excepto && p.x === x && p.y === y);
}

test('con las personas sentadas en su lugar, cada objeto y cada lugar sigue teniendo una parada libre y alcanzable', () => {
  const inicio = [oficina.INICIO.x, oficina.INICIO.y];
  const ocupada = ocupadaPorPersonas(null);
  const libres = (area) => oficina.paradasDe(area).filter(([x, y]) => !ocupada(x, y));
  oficina.OBJETOS.forEach((o) => assert.ok(oficina.buscarRuta(inicio, libres(o.area), ocupada), `el objeto ${o.id} queda bloqueado por alguien sentado`));
  Object.entries(oficina.LUGARES).forEach(([id, lugar]) => assert.ok(oficina.buscarRuta(inicio, libres(lugar.area), ocupada), `el lugar ${id} queda bloqueado`));
  oficina.PERSONAS.forEach((p) => {
    const area = [[p.x, p.y]].concat(p.escritorio);
    assert.ok(oficina.buscarRuta(inicio, libres(area), ocupada), `no se puede llegar a hablar con ${p.nombre}`);
  });
});

test('quien convoca una reunión llega a la cabecera sin atravesar a otras personas', () => {
  oficina.PERSONAS.forEach((p) => {
    const ruta = oficina.buscarRuta([p.x, p.y], [[oficina.CABECERA.x, oficina.CABECERA.y]], ocupadaPorPersonas(p.id));
    assert.ok(ruta, `${p.nombre} no puede llegar a la sala de juntas sin atravesar a alguien`);
  });
});

test('cada caso del juego tiene un destino alcanzable con instrucciones', () => {
  const inicio = [oficina.INICIO.x, oficina.INICIO.y];
  todosLosCasos.forEach((caso) => {
    const destino = oficina.destinoDeCaso(caso);
    assert.ok(destino.area.length > 0, `${caso.id}: área vacía`);
    assert.ok(destino.instruccion.trim() && destino.verbo.trim(), `${caso.id}: faltan textos`);
    assert.ok(alcanzable(inicio, destino.area), `${caso.id}: destino inalcanzable`);
    assert.ok(destino.area.some(([x, y]) => x === destino.marca[0] && y === destino.marca[1]), `${caso.id}: la marca no está en el área`);
  });
});

test('los chats van con la persona remitente y las reuniones la llevan a la sala de juntas', () => {
  const chat = oficina.destinoDeCaso({ canal: 'chat', tipo: 'decision', remitente: 'Memo Ortiz, becario' });
  const memo = oficina.PERSONAS.find((p) => p.id === 'memo');
  assert.deepEqual(plano(chat.marca), [memo.x, memo.y]);
  assert.equal(chat.personaId, 'memo');
  assert.equal(chat.reubicar, null);

  const reunion = oficina.destinoDeCaso({ canal: 'reunion', tipo: 'clasificacion', remitente: 'Karla Méndez, líder de desarrollo' });
  assert.equal(reunion.lugar, 'juntas');
  assert.deepEqual(plano(reunion.reubicar), { persona: 'karla', x: oficina.CABECERA.x, y: oficina.CABECERA.y, dir: oficina.CABECERA.dir });
  assert.match(reunion.instruccion, /Karla Méndez/);
});

test('un remitente externo o un canal sin persona usa el lugar del canal', () => {
  const correo = oficina.destinoDeCaso({ canal: 'correo', tipo: 'evento', remitente: 'Sra. Martha Aguilar' });
  assert.equal(correo.lugar, 'escritorio');
  assert.equal(correo.urgente, true);
  assert.equal(correo.personaId, null);
  const llamada = oficina.destinoDeCaso({ canal: 'llamada', tipo: 'decision', remitente: 'Lic. Ramírez, Ayuntamiento' });
  assert.equal(llamada.lugar, 'telefono');
  assert.equal(llamada.urgente, false);
  assert.throws(() => oficina.destinoDeCaso({ canal: 'paloma', tipo: 'decision', remitente: 'X' }), /Canal sin lugar/);
});

test('buscarRuta encuentra el camino más corto, respeta casillas ocupadas y avisa si no hay ruta', () => {
  assert.deepEqual(plano(oficina.buscarRuta([3, 14], [[3, 14]])), []);
  assert.deepEqual(plano(oficina.buscarRuta([3, 14], [[5, 14]])), [[4, 14], [5, 14]]);
  const rodeo = oficina.buscarRuta([3, 14], [[5, 14]], (x, y) => x === 4 && y === 14);
  assert.equal(rodeo.length, 4, 'debe rodear la casilla ocupada');
  assert.deepEqual(plano(rodeo[rodeo.length - 1]), [5, 14]);
  assert.equal(oficina.buscarRuta([3, 14], [[0, 0]]), null, 'una pared no es destino');
  const ruta = oficina.buscarRuta([3, 14], [[22, 2]]);
  ruta.forEach(([x, y], i) => {
    const [px, py] = i === 0 ? [3, 14] : ruta[i - 1];
    assert.equal(Math.abs(x - px) + Math.abs(y - py), 1, 'cada paso avanza una casilla');
    assert.ok(oficina.esTransitable(x, y), `la ruta atraviesa un mueble en (${x}, ${y})`);
  });
});

test('paradasDe devuelve las casillas libres alrededor de un área, sin repetir', () => {
  const paradas = plano(oficina.paradasDe(oficina.LUGARES.telefono.area));
  assert.deepEqual(paradas.sort(), [[11, 11], [12, 12]]);
  const juntas = oficina.paradasDe(oficina.LUGARES.juntas.area);
  const claves = juntas.map(([x, y]) => `${x},${y}`);
  assert.equal(new Set(claves).size, claves.length);
  juntas.forEach(([x, y]) => assert.ok(oficina.esTransitable(x, y)));
});

test('los clientes se sientan en la sala de juntas, en una casilla libre y alcanzable', () => {
  const { clientes, zonas } = cargarJuego();
  const inicio = [oficina.INICIO.x, oficina.INICIO.y];
  clientes.forEach((caso) => {
    const destino = oficina.destinoDeCaso(caso);
    assert.equal(destino.lugar, 'clientes', `${caso.id}: lugar`);
    assert.ok(destino.visitante, `${caso.id}: el cliente necesita asiento`);
    assert.ok(oficina.esTransitable(destino.visitante.x, destino.visitante.y), 'el asiento no puede ser un mueble');
    assert.equal(zonas.zonaDeDestino(destino), 'juntas');
    assert.match(destino.instruccion, new RegExp(caso.cliente.empresa));
    assert.ok(oficina.buscarRuta(inicio, [[destino.visitante.x, destino.visitante.y]]), `${caso.id}: el cliente no puede llegar a su asiento`);
    assert.ok(alcanzable(inicio, destino.area), `${caso.id}: no se llega a hablar con el cliente`);
  });
  oficina.PERSONAS.forEach((p) => assert.ok(p.x !== oficina.LUGARES.clientes.asiento.x || p.y !== oficina.LUGARES.clientes.asiento.y, 'el asiento del cliente está ocupado'));
});

test('cada caso sabe en qué oficina ocurre (ahí se daña si la decisión es riesgosa)', () => {
  const { zonas } = cargarJuego();
  const ids = zonas.ZONAS.map((z) => z.id);
  todosLosCasos.forEach((caso) => assert.ok(ids.includes(zonas.zonaDeDestino(oficina.destinoDeCaso(caso))), `${caso.id}: sin oficina`));
});

test('la computadora de indicadores está en tu oficina de Cumplimiento y no estorba los lugares de casos', () => {
  const { zonas } = cargarJuego();
  const computadora = oficina.OBJETOS.find((o) => o.accion === 'indicadores');
  assert.ok(computadora, 'falta la computadora que muestra los indicadores');
  computadora.area.forEach(([x, y]) => {
    assert.equal(oficina.letra(x, y), 'I', `(${x}, ${y}) debe ser la computadora de indicadores`);
    assert.equal(zonas.ZONAS[zonas.zonaDe(x, y)].id, 'cumplimiento');
  });
  const lugaresDeCasos = Object.values(oficina.LUGARES).flatMap((l) => l.area).map(([x, y]) => `${x},${y}`);
  computadora.area.forEach(([x, y]) => assert.ok(!lugaresDeCasos.includes(`${x},${y}`), 'no debe ser el lugar de un caso'));
});

test('direccionHacia y objetoEn describen la relación entre casillas', () => {
  assert.equal(oficina.direccionHacia([5, 5], [5, 4]), 'arriba');
  assert.equal(oficina.direccionHacia([5, 5], [6, 5]), 'derecha');
  assert.equal(oficina.direccionHacia([5, 5], [5, 9]), 'abajo');
  assert.equal(oficina.direccionHacia([5, 5], [1, 6]), 'izquierda');
  assert.equal(oficina.objetoEn(8, 10).accion, 'expediente');
  assert.equal(oficina.objetoEn(9, 9), null);
});
