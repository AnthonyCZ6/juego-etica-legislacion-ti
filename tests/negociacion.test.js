'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const JUEGO = cargarJuego();
const { motor, negociacion, config } = JUEGO;
const reglas = config.negociaciones;

/* Un cliente sintético: dos peticiones, cada una se responde con un fundamento. */
const resultado = (efectos, fundamentos) => ({ efectos, explicacion: 'x', lente: 'x', fundamentos });
const CLIENTE = {
  id: 'cl1', nivel: 1, unidad: 'II', tipo: 'negociacion', canal: 'cliente', remitente: 'Cliente',
  peticiones: [
    { pide: 'uno', refuta: ['f-uno'], concede: 'ok uno' },
    { pide: 'dos', refuta: ['f-dos', 'f-dos-bis'], concede: 'ok dos' },
  ],
  distractores: ['f-distractor'],
  resultados: {
    etica: resultado({ reputacion: 6 }, ['f-uno', 'f-dos']),
    parcial: resultado({ reputacion: 1 }, ['f-uno']),
    riesgosa: { ...resultado({ legalidad: -10, finanzas: 8 }, ['f-uno']), texto: 'Hacerlo como lo pide' },
  },
  abandono: 'se fue',
};
const ACTOS = [{ numero: 1, unidad: 'I', titulo: 'A', casos: [] }];
const contenido = motor.crearContenido(ACTOS, [CLIENTE], []);

/** Una partida con el cliente esperando en la sala de juntas y la reunión abierta. */
function enReunion() {
  const oficina = { ...motor.entrarOficina(motor.comenzar(motor.crearEstado()), contenido), fase: 'oficina', clienteEnEspera: 'cl1' };
  return motor.abrirCaso(oficina, contenido, 'cl1');
}

test('los argumentos disponibles son los del expediente, los necesarios y los distractores, sin repetir', () => {
  assert.deepEqual(plano(negociacion.argumentos(CLIENTE, ['otro', 'f-uno'])), ['otro', 'f-uno', 'f-dos', 'f-dos-bis', 'f-distractor']);
});

test('abrir la reunión con un cliente empieza la negociación en la primera petición', () => {
  const estado = enReunion();
  assert.equal(estado.fase, 'caso');
  assert.deepEqual(plano(estado.negociacion), { casoId: 'cl1', paso: 0, transcripcion: [], respuesta: null });
  assert.equal(motor.volverOficina(estado).negociacion, null, 'salir de la reunión la cierra (el cliente sigue esperando)');
});

test('responder todas las peticiones con el fundamento correcto cierra un acuerdo ético que paga', () => {
  let estado = motor.argumentar(enReunion(), contenido, 'f-uno', 'juntas');
  assert.equal(estado.negociacion.paso, 1);
  assert.equal(estado.negociacion.respuesta.tipo, 'acierto');
  estado = motor.argumentar(estado, contenido, 'f-dos-bis', 'juntas');
  assert.equal(estado.fase, 'retroalimentacion');
  assert.equal(estado.ultimoResultado.calificacion, 'etica');
  assert.equal(estado.ultimoResultado.motivo, 'acuerdo');
  assert.equal(estado.monedas, config.economia.pagoClientes[1].etica);
  assert.deepEqual(plano(estado.clientesAtendidos), ['cl1']);
  assert.equal(estado.clienteEnEspera, null);
  assert.ok(estado.fundamentosVistos.includes('f-dos'));
  assert.equal(estado.negociacion, null);
});

test('un argumento que no responde cuenta como error y no avanza; los errores se recuerdan al salir', () => {
  const fallido = motor.argumentar(enReunion(), contenido, 'f-distractor', 'juntas');
  assert.equal(fallido.negociacion.paso, 0);
  assert.equal(fallido.negociacion.respuesta.tipo, 'error');
  assert.equal(fallido.erroresNegociacion.cl1, 1);
  const otraVez = motor.abrirCaso(motor.volverOficina(fallido), contenido, 'cl1');
  assert.equal(otraVez.erroresNegociacion.cl1, 1);
  assert.throws(() => motor.argumentar(enReunion(), contenido, 'no-existe', 'juntas'), /no está disponible/);
});

test('con varios errores el acuerdo queda parcial; con demasiados, el cliente se va (parcial, sin contrato)', () => {
  let estado = enReunion();
  for (let i = 0; i < reglas.erroresParaParcial; i += 1) estado = motor.argumentar(estado, contenido, 'f-distractor', 'juntas');
  estado = motor.argumentar(motor.argumentar(estado, contenido, 'f-uno', 'juntas'), contenido, 'f-dos', 'juntas');
  assert.equal(estado.ultimoResultado.calificacion, 'parcial');

  let seVa = enReunion();
  for (let i = 0; i <= reglas.erroresPermitidos; i += 1) seVa = motor.argumentar(seVa, contenido, 'f-distractor', 'juntas');
  assert.equal(seVa.fase, 'retroalimentacion');
  assert.equal(seVa.ultimoResultado.calificacion, 'parcial');
  assert.equal(seVa.ultimoResultado.motivo, 'abandono');
  assert.equal(seVa.oficinas.juntas.dano, 0, 'irse sin contrato no deteriora la oficina');
});

test('aceptar lo que pide el cliente es riesgoso: no paga monedas y deteriora la sala de juntas', () => {
  const estado = motor.aceptarPeticiones(enReunion(), contenido, 'juntas');
  assert.equal(estado.ultimoResultado.calificacion, 'riesgosa');
  assert.equal(estado.ultimoResultado.motivo, 'acepto');
  assert.equal(estado.monedas, 0);
  assert.equal(estado.oficinas.juntas.dano, 1);
  assert.equal(estado.indicadores.legalidad, config.valorInicial - 10);
});

test('argumentar o aceptar fuera de una reunión con cliente falla', () => {
  const oficina = motor.entrarOficina(motor.comenzar(motor.crearEstado()), contenido);
  assert.throws(() => motor.argumentar(oficina, contenido, 'f-uno', 'juntas'), /fase/);
  assert.throws(() => motor.aceptarPeticiones(oficina, contenido, 'juntas'), /fase/);
});

test('calificar resume las reglas de la negociación', () => {
  assert.equal(negociacion.calificar(0, {}), 'etica');
  assert.equal(negociacion.calificar(reglas.erroresParaParcial, {}), 'parcial');
  assert.equal(negociacion.calificar(0, { abandono: true }), 'parcial');
  assert.equal(negociacion.calificar(0, { acepto: true }), 'riesgosa');
});

test('un argumento que no convence se explica: qué presentaste, por qué no sirve y qué pide en realidad', () => {
  const fundamento = { titulo: 'Ley X', referencia: 'Art. 1', resumen: 'r' };
  const conAyuda = { ...CLIENTE, peticiones: [{ ...CLIENTE.peticiones[0], ayuda: 'Piensa en la finalidad.' }, CLIENTE.peticiones[1]] };
  assert.deepEqual(plano(negociacion.explicarError(conAyuda, 0, fundamento)), {
    presentado: 'Art. 1 · Ley X',
    motivo: reglas.explicaciones.error,
    ayuda: 'Piensa en la finalidad.',
  });
  assert.equal(negociacion.explicarError(CLIENTE, 1, fundamento).ayuda, reglas.explicaciones.ayuda, 'sin ayuda propia se usa la general');
});

test('tras un argumento que no convence, la reunión recuerda cuál fue para poder explicarlo', () => {
  const estado = motor.argumentar(enReunion(), contenido, 'f-distractor', 'juntas');
  assert.deepEqual(plano(estado.negociacion.respuesta), { tipo: 'error', fundamentoId: 'f-distractor' });
  assert.equal(estado.negociacion.paso, 0);
});
