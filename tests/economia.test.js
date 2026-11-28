'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const { economia, config, zonas } = cargarJuego();
const reglas = config.economia;
const OFICINA = reglas.oficinas[0];

test('las oficinas mejorables existen en el mapa, empiezan en nivel 0 y sin daños', () => {
  const ids = zonas.ZONAS.map((z) => z.id);
  reglas.oficinas.forEach((id) => assert.ok(ids.includes(id), `la oficina "${id}" no es una zona del mapa`));
  const oficinas = economia.oficinasIniciales();
  assert.deepEqual(Object.keys(oficinas).sort(), [...reglas.oficinas].sort());
  Object.values(oficinas).forEach((o) => assert.deepEqual(plano(o), { nivel: 0, dano: 0 }));
});

test('el prestigio suma los niveles de mejora, resta los daños y no baja de 0', () => {
  const oficinas = economia.oficinasIniciales();
  assert.equal(economia.prestigio(oficinas), 0);
  const mejoradas = Object.assign({}, oficinas, { recepcion: { nivel: 2, dano: 0 }, juntas: { nivel: 1, dano: 1 } });
  assert.equal(economia.prestigio(mejoradas), 2);
  assert.equal(economia.prestigio(Object.assign({}, oficinas, { soporte: { nivel: 0, dano: 3 } })), 0);
});

test('el nivel de los clientes sube con el prestigio de la oficina', () => {
  const [, minimo2, minimo3] = reglas.prestigioPorNivelCliente;
  const conPrestigio = (puntos) => Object.assign(economia.oficinasIniciales(), { recepcion: { nivel: puntos, dano: 0 } });
  assert.equal(economia.nivelClientes(economia.oficinasIniciales()), 1);
  assert.equal(economia.nivelClientes(conPrestigio(minimo2 - 1)), 1);
  assert.equal(economia.nivelClientes(conPrestigio(minimo2)), 2);
  assert.equal(economia.nivelClientes(conPrestigio(minimo3)), 3);
});

test('las decisiones pagan monedas según su calificación; los clientes pagan según su nivel; los eventos no pagan', () => {
  const decision = { tipo: 'decision', canal: 'correo' };
  assert.equal(economia.recompensa(decision, 'etica'), reglas.monedasPorCalificacion.etica);
  assert.equal(economia.recompensa(decision, 'riesgosa'), 0);
  assert.ok(economia.recompensa(decision, 'parcial') < economia.recompensa(decision, 'etica'));
  const cliente = (nivel) => ({ tipo: 'decision', canal: 'cliente', nivel });
  assert.ok(economia.recompensa(cliente(3), 'etica') > economia.recompensa(cliente(2), 'etica'));
  assert.ok(economia.recompensa(cliente(2), 'etica') > economia.recompensa(cliente(1), 'etica'));
  assert.equal(economia.recompensa({ tipo: 'evento' }, null), 0);
});

test('mejorar sube un nivel hasta el máximo, cada nivel cuesta más y no modifica el original', () => {
  let oficinas = economia.oficinasIniciales();
  const costos = [];
  for (let nivel = 0; nivel < reglas.nivelMaximo; nivel += 1) {
    costos.push(economia.costoMejora(oficinas, OFICINA));
    const antes = oficinas;
    oficinas = economia.mejorar(oficinas, OFICINA);
    assert.equal(antes[OFICINA].nivel, nivel, 'no debe mutar');
    assert.equal(oficinas[OFICINA].nivel, nivel + 1);
  }
  costos.reduce((anterior, costo) => { assert.ok(costo > anterior, 'cada nivel cuesta más'); return costo; }, 0);
  assert.equal(economia.costoMejora(oficinas, OFICINA), null, 'en el nivel máximo ya no hay mejora');
  assert.throws(() => economia.mejorar(oficinas, OFICINA), /nivel máximo/);
  assert.throws(() => economia.mejorar(oficinas, 'pasillo'), /no se puede mejorar/);
});

test('el daño se acumula hasta el máximo y reparar lo quita de uno en uno', () => {
  let oficinas = economia.oficinasIniciales();
  for (let i = 0; i < reglas.danoMaximo + 2; i += 1) oficinas = economia.danar(oficinas, OFICINA);
  assert.equal(oficinas[OFICINA].dano, reglas.danoMaximo);
  oficinas = economia.reparar(oficinas, OFICINA);
  assert.equal(oficinas[OFICINA].dano, reglas.danoMaximo - 1);
  assert.equal(economia.danar(oficinas, 'pasillo'), oficinas, 'un lugar que no es oficina mejorable no se daña');
  assert.throws(() => economia.reparar(economia.oficinasIniciales(), OFICINA), /no tiene daños/);
});

test('elegirCliente toma al mejor cliente sin atender que permite la oficina y nunca uno de nivel superior', () => {
  const clientes = [
    { id: 'n1a', nivel: 1 }, { id: 'n1b', nivel: 1 }, { id: 'n2a', nivel: 2 }, { id: 'n3a', nivel: 3 },
  ];
  assert.equal(economia.elegirCliente(clientes, 1, []).id, 'n1a');
  assert.equal(economia.elegirCliente(clientes, 1, ['n1a']).id, 'n1b');
  assert.equal(economia.elegirCliente(clientes, 1, ['n1a', 'n1b']), null, 'sin mejoras no llegan clientes de nivel superior');
  assert.equal(economia.elegirCliente(clientes, 3, []).id, 'n3a', 'con prestigio, primero el mejor cliente');
  assert.equal(economia.elegirCliente(clientes, 3, ['n3a']).id, 'n2a', 'después, el siguiente mejor');
  assert.equal(economia.elegirCliente(clientes, 2, ['n1a', 'n1b', 'n2a', 'n3a']), null, 'sin clientes disponibles');
});
