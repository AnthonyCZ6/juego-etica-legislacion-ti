'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const JUEGO = cargarJuego();
const { motor, investigacion, config } = JUEGO;
const reglas = config.investigaciones;

/* Contenido sintético para probar las reglas sin depender de las investigaciones reales. */
const CASO = {
  id: 'c1', unidad: 'I', tipo: 'decision', canal: 'correo',
  opciones: [
    { id: 'a', texto: 'a', calificacion: 'etica', efectos: {}, explicacion: 'x', lente: 'x', fundamentos: ['f1'] },
    { id: 'b', texto: 'b', calificacion: 'riesgosa', efectos: {}, explicacion: 'x', lente: 'x', fundamentos: ['f1'] },
    { id: 'c', texto: 'c', calificacion: 'parcial', efectos: {}, explicacion: 'x', lente: 'x', fundamentos: ['f1'] },
  ],
};
const ACTOS = [{ numero: 1, unidad: 'I', titulo: 'A1', casos: [CASO] }];

const pista = (id, donde, extra = {}) => ({ id, donde, titulo: id.toUpperCase(), texto: id, ...extra });
const CON_PROPUESTA = {
  id: 'inv1', unidad: 'II', titulo: 'Fuga', tema: 't', resumen: 'r', culpable: 'sofia', zona: 'soporte',
  pistas: [
    pista('a', { objeto: 'monitores' }),
    pista('b', { objeto: 'papelera' }),
    pista('c', { persona: 'ivan' }, { requiere: ['a'] }),
    pista('p', { objeto: 'cafetera' }, { invasiva: true, descripcion: 'd', verbo: 'v', alternativa: 'x' }),
  ],
  coartadas: { ivan: 'Iván se defiende.' },
  confrontacion: {
    apertura: 'hola',
    afirmaciones: [
      { dice: 'uno', refuta: ['a'], concede: 'c1' },
      { dice: 'dos', refuta: ['b', 'c'], concede: 'c2' },
    ],
    fracaso: 'se fue',
  },
  propuesta: { texto: 'trato', aceptar: 'sí', rechazar: 'no', siAcepta: 'mal' },
  procede: 'p', aprendizaje: 'a', lente: 'l', fundamentos: ['lfpdppp-sensibles'],
};
const SIN_PROPUESTA = {
  id: 'inv2', unidad: 'III', titulo: 'Copias', tema: 't', resumen: 'r', culpable: 'memo', zona: 'equipo',
  pistas: [pista('x', { objeto: 'impresora' })],
  coartadas: {},
  confrontacion: { apertura: 'hola', afirmaciones: [{ dice: 'uno', refuta: ['x'], concede: 'c1' }], fracaso: 'f' },
  procede: 'p', aprendizaje: 'a', lente: 'l', fundamentos: ['lfda-software'],
};

const contenido = motor.crearContenido(ACTOS, [], [CON_PROPUESTA, SIN_PROPUESTA]);
const enOficina = () => motor.entrarOficina(motor.comenzar(motor.crearEstado()), contenido);
const idsDisponibles = (estado, lugar) => plano(investigacion.pistasDisponibles(contenido.investigaciones, estado.investigaciones, lugar).map((d) => d.pista.id));

/** Recoge pistas y confronta a la responsable de inv1. */
function confrontando(pistas = ['a', 'b']) {
  return motor.confrontar(motor.recogerPistas(enOficina(), contenido, pistas), contenido, 'inv1', 'sofia');
}

test('al inicio solo aparecen las pistas sin requisitos; las demás, al encontrar una de las que requieren', () => {
  const estado = enOficina();
  assert.deepEqual(idsDisponibles(estado, { objeto: 'monitores' }), ['a']);
  assert.deepEqual(idsDisponibles(estado, { persona: 'ivan' }), []);
  assert.deepEqual(idsDisponibles(estado, { objeto: 'cafetera' }), ['p'], 'lo privado también está a la vista');
  const conA = motor.recogerPistas(estado, contenido, ['a']);
  assert.deepEqual(idsDisponibles(conA, { persona: 'ivan' }), ['c']);
  assert.deepEqual(idsDisponibles(conA, { objeto: 'monitores' }), [], 'una pista encontrada ya no se vuelve a ofrecer');
});

test('objetosConPistas indica qué objetos tienen algo por descubrir (no personas)', () => {
  const estado = enOficina();
  assert.deepEqual(plano(investigacion.objetosConPistas(contenido.investigaciones, estado.investigaciones)).sort(), ['cafetera', 'impresora', 'monitores', 'papelera']);
  const conA = motor.recogerPistas(estado, contenido, ['a']);
  assert.ok(!investigacion.objetosConPistas(contenido.investigaciones, conA.investigaciones).includes('monitores'));
});

test('recogerPistas anota sin mutar el estado, descubre la investigación y rechaza pistas no disponibles', () => {
  const estado = enOficina();
  const copia = plano(estado);
  const conA = motor.recogerPistas(estado, contenido, ['a']);
  assert.deepEqual(plano(estado), copia, 'el estado original no cambia');
  assert.deepEqual(plano(conA.investigaciones.inv1.pistas), ['a']);
  assert.ok(investigacion.enCurso(investigacion.progresoDe(conA.investigaciones, 'inv1')));
  assert.equal(motor.investigacionesEnCurso(conA, contenido).length, 1);
  assert.throws(() => motor.recogerPistas(estado, contenido, ['c']), /no está disponible/, 'c requiere a');
  assert.throws(() => motor.recogerPistas(conA, contenido, ['a']), /no está disponible/, 'no se anota dos veces');
  assert.throws(() => motor.recogerPistas(estado, contenido, ['zzz']), /Pista desconocida/);
  assert.throws(() => motor.recogerPistas(motor.crearEstado(), contenido, ['a']), /fase/);
});

test('acusar a quien no es responsable resta de inmediato, queda registrado y no se castiga dos veces', () => {
  const estado = motor.recogerPistas(enOficina(), contenido, ['a']);
  const acusado = motor.confrontar(estado, contenido, 'inv1', 'ivan');
  assert.equal(acusado.fase, 'oficina');
  assert.deepEqual(plano(acusado.investigaciones.inv1.acusaciones), ['ivan']);
  Object.entries(reglas.efectosAcusacionFalsa).forEach(([id, efecto]) => assert.equal(acusado.indicadores[id], estado.indicadores[id] + efecto));
  assert.equal(motor.confrontar(acusado, contenido, 'inv1', 'ivan'), acusado, 'la misma acusación no vuelve a restar');
  assert.equal(investigacion.coartada(CON_PROPUESTA, 'ivan'), 'Iván se defiende.');
  assert.equal(investigacion.coartada(CON_PROPUESTA, 'memo'), reglas.respuestas.coartada);
});

test('no se puede confrontar por una investigación que no se ha descubierto', () => {
  assert.throws(() => motor.confrontar(enOficina(), contenido, 'inv1', 'sofia'), /no está en curso/);
  assert.throws(() => motor.confrontar(enOficina(), contenido, 'nada', 'sofia'), /desconocida/);
});

test('confrontar a la persona responsable abre la confrontación en la primera excusa', () => {
  const estado = confrontando();
  assert.equal(estado.fase, 'confrontacion');
  assert.deepEqual(plano(estado.confrontacion), { investigacionId: 'inv1', paso: 0, transcripcion: [], respuesta: null, propuesta: false });
  assert.equal(motor.investigacionConfrontada(estado, contenido).id, 'inv1');
});

test('una prueba que desmiente avanza; una equivocada o privada cuesta un error y no avanza', () => {
  const estado = confrontando(['a', 'b', 'p']);

  const equivocada = motor.presentarEvidencia(estado, contenido, 'b');
  assert.equal(equivocada.confrontacion.paso, 0);
  assert.equal(equivocada.confrontacion.respuesta.tipo, 'error');
  assert.equal(equivocada.investigaciones.inv1.errores, 1);

  const privada = motor.presentarEvidencia(estado, contenido, 'p');
  assert.equal(privada.confrontacion.respuesta.tipo, 'invasiva', 'lo privado nunca cuenta como prueba');
  assert.equal(privada.investigaciones.inv1.errores, 1);

  const correcta = motor.presentarEvidencia(estado, contenido, 'a');
  assert.equal(correcta.confrontacion.paso, 1);
  assert.deepEqual(plano(correcta.confrontacion.transcripcion), [{ paso: 0, pistaId: 'a' }]);
  assert.equal(correcta.confrontacion.respuesta.tipo, 'acierto');

  assert.throws(() => motor.presentarEvidencia(estado, contenido, 'c'), /no está en tu libreta/);
});

test('resolver con pruebas legítimas y rechazar la propuesta es ético: da monedas, historial y fundamentos', () => {
  let estado = confrontando();
  estado = motor.presentarEvidencia(estado, contenido, 'a');
  estado = motor.presentarEvidencia(estado, contenido, 'b');
  assert.equal(estado.fase, 'confrontacion');
  assert.equal(estado.confrontacion.propuesta, true, 'al desmentirlo todo llega la propuesta');
  assert.throws(() => motor.presentarEvidencia(estado, contenido, 'a'), /propuesta/);
  assert.throws(() => motor.retirarse(estado), /propuesta/);

  const cerrado = motor.responderPropuesta(estado, contenido, false);
  assert.equal(cerrado.fase, 'retroalimentacion');
  assert.equal(cerrado.ultimoResultado.tipo, 'investigacion');
  assert.equal(cerrado.ultimoResultado.calificacion, 'etica');
  assert.deepEqual(plano(cerrado.ultimoResultado.motivos), ['resuelta']);
  assert.equal(cerrado.monedas, reglas.monedas.etica);
  assert.deepEqual(plano(cerrado.historial), [{ casoId: 'inv1', unidad: 'II', calificacion: 'etica' }]);
  assert.ok(cerrado.fundamentosVistos.includes('lfpdppp-sensibles'));
  assert.equal(cerrado.investigaciones.inv1.resultado, 'etica');
  assert.equal(cerrado.confrontacion, null);
  assert.equal(motor.investigacionesEnCurso(cerrado, contenido).length, 0);
});

test('aceptar la propuesta es riesgoso y deteriora la oficina donde ocurrió', () => {
  let estado = confrontando();
  estado = motor.presentarEvidencia(estado, contenido, 'a');
  estado = motor.presentarEvidencia(estado, contenido, 'b');
  const cerrado = motor.responderPropuesta(estado, contenido, true);
  assert.equal(cerrado.ultimoResultado.calificacion, 'riesgosa');
  assert.ok(cerrado.ultimoResultado.motivos.includes('propuesta'));
  assert.equal(cerrado.oficinas.soporte.dano, 1);
  assert.equal(cerrado.ultimoResultado.dano, 'soporte');
  assert.equal(cerrado.monedas, 0);
});

test('revisar algo privado o acusar sin pruebas deja la investigación como parcial, con su fundamento', () => {
  const resolver = (estado) => {
    let actual = motor.confrontar(estado, contenido, 'inv1', 'sofia');
    actual = motor.presentarEvidencia(actual, contenido, 'a');
    actual = motor.presentarEvidencia(actual, contenido, 'b');
    return motor.responderPropuesta(actual, contenido, false);
  };
  const conPrivada = resolver(motor.recogerPistas(enOficina(), contenido, ['a', 'b', 'p']));
  assert.equal(conPrivada.ultimoResultado.calificacion, 'parcial');
  assert.ok(conPrivada.ultimoResultado.motivos.includes('invasiva'));
  assert.ok(conPrivada.fundamentosVistos.includes(reglas.fundamentoInvasiva));

  const conAcusacion = resolver(motor.confrontar(motor.recogerPistas(enOficina(), contenido, ['a', 'b']), contenido, 'inv1', 'ivan'));
  assert.equal(conAcusacion.ultimoResultado.calificacion, 'parcial');
  assert.ok(conAcusacion.fundamentosVistos.includes(reglas.fundamentoAcusacion));
});

test('con varios errores queda parcial; con demasiados, la confrontación fracasa y es riesgosa', () => {
  let estado = confrontando();
  for (let i = 0; i < reglas.erroresParaParcial; i += 1) estado = motor.presentarEvidencia(estado, contenido, 'b');
  estado = motor.presentarEvidencia(estado, contenido, 'a');
  estado = motor.presentarEvidencia(estado, contenido, 'b');
  assert.equal(motor.responderPropuesta(estado, contenido, false).ultimoResultado.calificacion, 'parcial');

  let fallida = confrontando();
  for (let i = 0; i <= reglas.erroresPermitidos; i += 1) fallida = motor.presentarEvidencia(fallida, contenido, 'b');
  assert.equal(fallida.fase, 'retroalimentacion');
  assert.equal(fallida.ultimoResultado.calificacion, 'riesgosa');
  assert.ok(fallida.ultimoResultado.motivos.includes('fallida'));
});

test('retirarse conserva los errores y permite volver a confrontar después', () => {
  const conError = motor.presentarEvidencia(confrontando(), contenido, 'b');
  const fuera = motor.retirarse(conError);
  assert.equal(fuera.fase, 'oficina');
  assert.equal(fuera.confrontacion, null);
  assert.equal(fuera.investigaciones.inv1.errores, 1);
  const otraVez = motor.confrontar(fuera, contenido, 'inv1', 'sofia');
  assert.equal(otraVez.confrontacion.paso, 0, 'la confrontación empieza de nuevo');
  assert.equal(otraVez.investigaciones.inv1.errores, 1, 'pero los errores se recuerdan');
});

test('sin propuesta, la investigación se cierra al desmentir la última excusa', () => {
  let estado = motor.recogerPistas(enOficina(), contenido, ['x']);
  estado = motor.confrontar(estado, contenido, 'inv2', 'memo');
  estado = motor.presentarEvidencia(estado, contenido, 'x');
  assert.equal(estado.fase, 'retroalimentacion');
  assert.equal(estado.ultimoResultado.calificacion, 'etica');
});

test('archivar una investigación la deja sin resolver: riesgosa y con su oficina deteriorada', () => {
  const estado = motor.recogerPistas(enOficina(), contenido, ['x']);
  const archivada = motor.archivarInvestigacion(estado, contenido, 'inv2');
  assert.equal(archivada.fase, 'retroalimentacion');
  assert.equal(archivada.ultimoResultado.calificacion, 'riesgosa');
  assert.deepEqual(plano(archivada.ultimoResultado.motivos), ['archivada']);
  assert.equal(archivada.oficinas.equipo.dano, 1);
  assert.throws(() => motor.archivarInvestigacion(enOficina(), contenido, 'inv2'), /no está en curso/);
});

test('la partida sigue mientras haya investigaciones sin cerrar; al terminar la jornada, cuentan como omitidas', () => {
  let estado = motor.recogerPistas(enOficina(), contenido, ['x']);
  estado = motor.abrirCaso(estado, contenido, 'c1');
  estado = motor.avanzar(motor.elegirOpcion(estado, motor.casoAbierto(estado, contenido), 'a', 'cumplimiento'), contenido);
  assert.equal(estado.fase, 'oficina', 'aunque no queden casos, inv2 sigue en curso');

  estado = motor.confrontar(estado, contenido, 'inv2', 'memo');
  estado = motor.avanzar(motor.presentarEvidencia(estado, contenido, 'x'), contenido);
  assert.equal(estado.fase, 'oficina', 'inv1 no se ha descubierto: la partida sigue hasta terminar la jornada');

  const final = motor.terminarJornada(estado, contenido);
  assert.equal(final.fase, 'final');
  assert.equal(final.investigaciones.inv1.omitida, true, 'inv1 nunca se descubrió');
  const omitida = final.historial.find((r) => r.casoId === 'inv1');
  assert.deepEqual(plano(omitida), { casoId: 'inv1', unidad: 'II', calificacion: 'riesgosa', omitida: true });
  assert.equal(motor.reportePorUnidad(final.historial).II.riesgosa, 1);
  assert.throws(() => motor.terminarJornada(final, contenido), /fase/);
});

test('cuando ya no queda nada por cerrar, la partida termina sola', () => {
  let estado = motor.recogerPistas(enOficina(), contenido, ['a', 'b', 'x']);
  estado = motor.abrirCaso(estado, contenido, 'c1');
  estado = motor.avanzar(motor.elegirOpcion(estado, motor.casoAbierto(estado, contenido), 'a', 'cumplimiento'), contenido);
  estado = motor.avanzar(motor.archivarInvestigacion(estado, contenido, 'inv1'), contenido);
  assert.equal(estado.fase, 'oficina');
  estado = motor.avanzar(motor.archivarInvestigacion(estado, contenido, 'inv2'), contenido);
  assert.equal(estado.fase, 'final');
});

test('una investigación que sale mal deja su marca (activa una consecuencia); una bien resuelta, no', () => {
  const conMarca = {
    ...SIN_PROPUESTA, id: 'inv3', marca: 'algo_salio_mal', pistas: [pista('m', { objeto: 'acuario' })],
    confrontacion: { ...SIN_PROPUESTA.confrontacion, afirmaciones: [{ dice: 'uno', refuta: ['m'], concede: 'c' }] },
  };
  const otro = motor.crearContenido(ACTOS, [], [conMarca]);
  const base = motor.recogerPistas(motor.entrarOficina(motor.comenzar(motor.crearEstado()), otro), otro, ['m']);
  assert.deepEqual(plano(motor.archivarInvestigacion(base, otro, 'inv3').marcas), ['algo_salio_mal']);
  const bien = motor.presentarEvidencia(motor.confrontar(base, otro, 'inv3', 'memo'), otro, 'm');
  assert.deepEqual(plano(bien.marcas), []);
});

test('las investigaciones cerradas cuentan en el progreso del día', () => {
  assert.deepEqual(plano(motor.progreso(enOficina(), contenido)), { resueltos: 0, total: 3 }, '1 caso y 2 investigaciones');
  const archivada = motor.archivarInvestigacion(motor.recogerPistas(enOficina(), contenido, ['x']), contenido, 'inv2');
  assert.equal(motor.progreso(archivada, contenido).resueltos, 1);
});

test('calificar resume las reglas: ética, parcial o riesgosa', () => {
  const limpio = { pistas: ['a'], errores: 0, acusaciones: [], resultado: null };
  assert.equal(investigacion.calificar(CON_PROPUESTA, limpio, { resuelta: true }), 'etica');
  assert.equal(investigacion.calificar(CON_PROPUESTA, { ...limpio, pistas: ['a', 'p'] }, { resuelta: true }), 'parcial');
  assert.equal(investigacion.calificar(CON_PROPUESTA, { ...limpio, errores: reglas.erroresParaParcial }, { resuelta: true }), 'parcial');
  assert.equal(investigacion.calificar(CON_PROPUESTA, limpio, { resuelta: true, aceptoPropuesta: true }), 'riesgosa');
  assert.equal(investigacion.calificar(CON_PROPUESTA, limpio, { resuelta: false, motivo: 'archivada' }), 'riesgosa');
  assert.ok(!investigacion.agotaErrores(reglas.erroresPermitidos));
  assert.ok(investigacion.agotaErrores(reglas.erroresPermitidos + 1));
});

test('una prueba equivocada se explica: qué presentaste, por qué no sirve y qué necesitas demostrar', () => {
  const afirmacion = { dice: 'uno', refuta: ['a'], concede: 'c1', ayuda: 'Demuestra que fue ella.' };
  assert.deepEqual(plano(investigacion.explicarError(CON_PROPUESTA, afirmacion, 'b')), {
    presentada: 'B',
    motivo: reglas.explicaciones.error,
    ayuda: 'Demuestra que fue ella.',
  });
});

test('presentar algo privado se explica con la inviolabilidad de las comunicaciones; sin ayuda propia se usa la general', () => {
  const explicacion = plano(investigacion.explicarError(CON_PROPUESTA, CON_PROPUESTA.confrontacion.afirmaciones[0], 'p'));
  assert.equal(explicacion.presentada, 'P');
  assert.equal(explicacion.motivo, reglas.explicaciones.invasiva);
  assert.match(explicacion.motivo, /art\. 16/, 'cita el fundamento constitucional');
  assert.equal(explicacion.ayuda, reglas.explicaciones.ayuda);
});

test('tras presentar una prueba equivocada, la confrontación recuerda cuál fue para poder explicarla', () => {
  const estado = motor.presentarEvidencia(confrontando(), contenido, 'b');
  assert.deepEqual(plano(estado.confrontacion.respuesta), { tipo: 'error', pistaId: 'b' });
  assert.equal(estado.confrontacion.paso, 0, 'la excusa sigue en pie');
});
