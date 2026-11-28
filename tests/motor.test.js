'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const JUEGO = cargarJuego();
const { motor, economia } = JUEGO;
const reglas = JUEGO.config.economia;

/* Contenido sintético para probar el motor sin depender de los casos reales. */
const opcion = (id, calificacion, efectos, extra = {}) => ({
  id, texto: id, calificacion, efectos, explicacion: 'x', lente: 'x', fundamentos: ['f1'], ...extra,
});
const decisionSimple = (id, unidad = 'II') => ({
  id, unidad, tipo: 'decision', canal: 'correo',
  opciones: [opcion('a', 'etica', { legalidad: 1 }), opcion('b', 'riesgosa', {}), opcion('c', 'parcial', {})],
});

const ACTOS = [
  {
    numero: 1, unidad: 'I', titulo: 'A1', casos: [
      {
        id: 'c1', unidad: 'I', tipo: 'decision', canal: 'correo', opciones: [
          opcion('a', 'etica', { legalidad: 10, finanzas: -5 }),
          opcion('b', 'riesgosa', { legalidad: -60 }, { marca: 'mala' }),
          opcion('c', 'parcial', { confianza: 30 }),
        ],
      },
      { id: 'e1', unidad: 'I', tipo: 'evento', canal: 'correo', condicion: { marca: 'mala' }, efectos: { reputacion: -20 }, fundamentos: ['f2'] },
      {
        id: 'k1', unidad: 'I', tipo: 'clasificacion', canal: 'reunion',
        categorias: [{ id: 'x', nombre: 'X' }, { id: 'y', nombre: 'Y' }],
        elementos: [
          { id: 'u1', texto: 'u1', correcta: 'x', explicacion: 'x', fundamentos: ['f3'] },
          { id: 'u2', texto: 'u2', correcta: 'y', explicacion: 'x', fundamentos: ['f3'] },
          { id: 'u3', texto: 'u3', correcta: 'x', explicacion: 'x', fundamentos: ['f4'] },
          { id: 'u4', texto: 'u4', correcta: 'y', explicacion: 'x', fundamentos: ['f4'] },
        ],
        efectoPorAcierto: { legalidad: 2 },
        efectoPorError: { legalidad: -3 },
      },
    ],
  },
  { numero: 2, unidad: 'II', titulo: 'A2', casos: Array.from({ length: 8 }, (_, i) => decisionSimple('d' + (i + 1))) },
];

const clienteSimple = (id, nivel) => ({
  id, nivel, unidad: 'II', tipo: 'decision', canal: 'cliente',
  opciones: [opcion('a', 'etica', { reputacion: 5 }), opcion('b', 'riesgosa', { legalidad: -5 }), opcion('c', 'parcial', {})],
});
const CLIENTES = [clienteSimple('cl1', 1), clienteSimple('cl2', 2)];

const contenido = motor.crearContenido(ACTOS, CLIENTES);
const enOficina = () => motor.entrarOficina(motor.comenzar(motor.crearEstado()), contenido);
const ids = (casos) => plano(casos.map((c) => c.id));

/** Abre un caso pendiente y elige una opción; deja el estado en la retroalimentación. */
function resolver(estado, id, opcionId = 'a', zona = 'cumplimiento') {
  const abierto = motor.abrirCaso(estado, contenido, id);
  return motor.elegirOpcion(abierto, motor.casoAbierto(abierto, contenido), opcionId, zona);
}

/** Resuelve varios casos seguidos (con la opción ética) y regresa a la oficina después de cada uno. */
function resolverVarios(estado, lista) {
  return lista.reduce((actual, id) => motor.avanzar(resolver(actual, id), contenido), estado);
}

test('crearEstado inicia en la portada con indicadores en 50, sin monedas y con las oficinas sin mejorar', () => {
  const estado = plano(motor.crearEstado());
  assert.equal(estado.fase, 'portada');
  assert.deepEqual(estado.indicadores, { legalidad: 50, reputacion: 50, confianza: 50, finanzas: 50 });
  assert.deepEqual(estado.historial, []);
  assert.deepEqual(estado.marcas, []);
  assert.deepEqual(estado.resueltos, []);
  assert.equal(estado.rescates, 0);
  assert.equal(estado.monedas, 0);
  assert.deepEqual(estado.oficinas, plano(economia.oficinasIniciales()));
});

test('aplicarEfectos suma, limita entre 0 y 100 y no modifica el original', () => {
  const original = { legalidad: 95, reputacion: 5, confianza: 50, finanzas: 50 };
  const resultado = plano(motor.aplicarEfectos(original, { legalidad: 20, reputacion: -10, confianza: 3 }));
  assert.deepEqual(resultado, { legalidad: 100, reputacion: 0, confianza: 53, finanzas: 50 });
  assert.equal(original.legalidad, 95);
});

test('comenzar lleva a la introducción y entrarOficina deja explorar la oficina', () => {
  const intro = motor.comenzar(motor.crearEstado());
  assert.equal(intro.fase, 'intro');
  assert.equal(motor.entrarOficina(intro, contenido).fase, 'oficina');
  assert.deepEqual(plano(intro.fundamentosVistos), plano(JUEGO.config.fundamentosIniciales), 'el modelo de decisión queda en el expediente desde la introducción');
  assert.throws(() => motor.entrarOficina(motor.crearEstado(), contenido), /fase/);
});

test('casosPendientes ofrece a la vez todos los casos visibles sin resolver, con las consecuencias primero', () => {
  assert.deepEqual(ids(motor.casosPendientes(enOficina(), contenido)), ['c1', 'k1', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8']);
  const conMarca = { ...enOficina(), marcas: ['mala'] };
  assert.equal(motor.casosPendientes(conMarca, contenido)[0].id, 'e1', 'el evento aparece cuando existe su marca');
});

test('abrirCaso solo abre casos pendientes desde la oficina y volverOficina regresa sin resolverlo', () => {
  const abierto = motor.abrirCaso(enOficina(), contenido, 'd3');
  assert.equal(abierto.fase, 'caso');
  assert.equal(motor.casoAbierto(abierto, contenido).id, 'd3');
  const deVuelta = motor.volverOficina(abierto);
  assert.equal(deVuelta.fase, 'oficina');
  assert.ok(ids(motor.casosPendientes(deVuelta, contenido)).includes('d3'));
  assert.throws(() => motor.abrirCaso(enOficina(), contenido, 'e1'), /no está pendiente/);
  assert.throws(() => motor.abrirCaso(motor.crearEstado(), contenido, 'd3'), /fase/);
});

test('elegirOpcion aplica efectos, registra historial, marca, fundamentos y caso resuelto sin mutar el estado', () => {
  const antes = motor.abrirCaso(enOficina(), contenido, 'c1');
  const despues = motor.elegirOpcion(antes, motor.casoAbierto(antes, contenido), 'b', 'cumplimiento');
  assert.equal(despues.fase, 'retroalimentacion');
  assert.equal(despues.indicadores.legalidad, 0);
  assert.deepEqual(plano(despues.historial), [{ casoId: 'c1', unidad: 'I', calificacion: 'riesgosa' }]);
  assert.deepEqual(plano(despues.marcas), ['mala']);
  assert.deepEqual(plano(despues.fundamentosVistos), [...plano(JUEGO.config.fundamentosIniciales), 'f1']);
  assert.deepEqual(plano(despues.resueltos), ['c1']);
  assert.equal(despues.ultimoResultado.opcionId, 'b');
  assert.equal(antes.indicadores.legalidad, 50);
  assert.equal(antes.historial.length, 0);
});

test('cada buena decisión gana monedas; una riesgosa no gana nada', () => {
  const etica = resolver(enOficina(), 'c1', 'a');
  assert.equal(etica.monedas, reglas.monedasPorCalificacion.etica);
  assert.equal(etica.ultimoResultado.monedas, reglas.monedasPorCalificacion.etica);
  assert.equal(resolver(enOficina(), 'd1', 'b').monedas, 0);
});

test('elegirOpcion rechaza opciones inexistentes, fases incorrectas y casos que no son el abierto', () => {
  const abierto = motor.abrirCaso(enOficina(), contenido, 'd1');
  const caso = motor.casoAbierto(abierto, contenido);
  assert.throws(() => motor.elegirOpcion(abierto, caso, 'z', 'cumplimiento'), /Opción desconocida/);
  assert.throws(() => motor.elegirOpcion(motor.crearEstado(), caso, 'a', 'cumplimiento'), /fase/);
  assert.throws(() => motor.elegirOpcion(abierto, contenido.casos.find((c) => c.id === 'd2'), 'a', 'cumplimiento'), /no es el caso abierto/);
});

test('una decisión riesgosa daña la oficina donde ocurrió; una ética no la daña', () => {
  const riesgosa = resolver(enOficina(), 'd1', 'b', 'soporte');
  assert.equal(riesgosa.oficinas.soporte.dano, 1);
  assert.equal(riesgosa.ultimoResultado.dano, 'soporte');
  const etica = resolver(enOficina(), 'd1', 'a', 'soporte');
  assert.equal(etica.oficinas.soporte.dano, 0);
  assert.equal(etica.ultimoResultado.dano, null);
  assert.equal(resolver(enOficina(), 'd1', 'b', 'pasillo').ultimoResultado.dano, null, 'el pasillo no es una oficina');
});

test('avanzar regresa a la oficina y el caso resuelto ya no está pendiente', () => {
  const estado = motor.avanzar(resolver(enOficina(), 'c1', 'a'), contenido);
  assert.equal(estado.fase, 'oficina');
  assert.equal(estado.casoAbiertoId, null);
  assert.ok(!ids(motor.casosPendientes(estado, contenido)).includes('c1'));
});

test('reconocer una consecuencia no cuenta en el historial ni da monedas', () => {
  const abierto = motor.abrirCaso({ ...enOficina(), marcas: ['mala'] }, contenido, 'e1');
  const estado = motor.reconocerEvento(abierto, motor.casoAbierto(abierto, contenido));
  assert.equal(estado.indicadores.reputacion, 30);
  assert.equal(estado.historial.length, 0);
  assert.equal(estado.monedas, 0);
  assert.deepEqual(plano(estado.fundamentosVistos), [...plano(JUEGO.config.fundamentosIniciales), 'f2']);
  assert.deepEqual(plano(estado.resueltos), ['e1']);
});

test('avanzar entra en crisis si un indicador llega a 0 y rescatar permite seguir con los indicadores bajos en el umbral', () => {
  const crisis = motor.avanzar(resolver(enOficina(), 'c1', 'b'), contenido);
  assert.equal(crisis.fase, 'crisis');
  assert.equal(motor.indicadorEnCrisis(crisis.indicadores), 'legalidad');
  const rescate = motor.rescatar(crisis, contenido);
  assert.equal(rescate.fase, 'oficina');
  assert.equal(rescate.indicadores.legalidad, JUEGO.config.umbralRescate);
  assert.equal(rescate.rescates, 1);
  assert.equal(rescate.historial.length, 1, 'las decisiones tomadas se conservan');
  assert.deepEqual(plano(rescate.marcas), ['mala']);
});

test('rescatar eleva al umbral solo los indicadores bajos', () => {
  const enCrisis = { ...enOficina(), fase: 'crisis', indicadores: { legalidad: 0, reputacion: 70, confianza: 5, finanzas: 40 }, rescates: 2 };
  const rescate = motor.rescatar(enCrisis, contenido);
  assert.deepEqual(plano(rescate.indicadores), { legalidad: 30, reputacion: 70, confianza: 30, finanzas: 40 });
  assert.equal(rescate.rescates, 3);
  assert.throws(() => motor.rescatar(enOficina(), contenido), /fase/);
});

test('resolverClasificacion califica según la proporción de aciertos', () => {
  const abierto = motor.abrirCaso(enOficina(), contenido, 'k1');
  const caso = motor.casoAbierto(abierto, contenido);

  const perfecto = motor.resolverClasificacion(abierto, caso, { u1: 'x', u2: 'y', u3: 'x', u4: 'y' }, 'juntas');
  assert.equal(perfecto.ultimoResultado.calificacion, 'etica');
  assert.equal(perfecto.ultimoResultado.aciertos, 4);
  assert.equal(perfecto.indicadores.legalidad, 58);
  assert.deepEqual(plano(perfecto.fundamentosVistos), [...plano(JUEGO.config.fundamentosIniciales), 'f3', 'f4']);
  assert.equal(perfecto.monedas, reglas.monedasPorCalificacion.etica);

  const mitad = motor.resolverClasificacion(abierto, caso, { u1: 'x', u2: 'y', u3: 'y', u4: 'x' }, 'juntas');
  assert.equal(mitad.ultimoResultado.calificacion, 'parcial');
  assert.equal(mitad.indicadores.legalidad, 48);

  const mal = motor.resolverClasificacion(abierto, caso, { u1: 'y', u2: 'x', u3: 'y', u4: 'y' }, 'juntas');
  assert.equal(mal.ultimoResultado.calificacion, 'riesgosa');
  assert.equal(mal.oficinas.juntas.dano, 1);

  assert.throws(() => motor.resolverClasificacion(abierto, caso, { u1: 'x' }, 'juntas'), /Faltan/);
});

test('cada cierto número de casos llega el cierre de mes: las finanzas se ajustan según la confianza', () => {
  let estado = motor.avanzar(resolver(enOficina(), 'c1', 'c'), contenido); // confianza 80
  const resto = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'].slice(0, reglas.casosPorCierre - 2);
  estado = resolverVarios(estado, resto);
  assert.equal(estado.fase, 'oficina', 'todavía no toca el cierre');
  estado = motor.avanzar(resolver(estado, 'd8'), contenido);
  assert.equal(estado.fase, 'cierre');
  assert.equal(estado.cierre.ajuste.finanzas, 15);
  assert.equal(estado.indicadores.finanzas, 65);
  const siguiente = motor.entrarOficina(estado, contenido);
  assert.equal(siguiente.fase, 'oficina');
  assert.equal(siguiente.cierre, null);
});

test('cada cierto número de casos llega un cliente; su nivel depende del prestigio de la oficina', () => {
  const primeros = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].slice(0, reglas.casosPorCliente);
  const conCliente = resolverVarios(enOficina(), primeros);
  assert.equal(conCliente.clienteEnEspera, 'cl1');
  const pendientes = ids(motor.casosPendientes(conCliente, contenido));
  assert.equal(pendientes[pendientes.length - 1], 'cl1', 'el cliente espera en la sala de juntas');

  const atendido = resolver(conCliente, 'cl1', 'a', 'juntas');
  assert.equal(atendido.monedas, conCliente.monedas + economia.recompensa(CLIENTES[0], 'etica'));
  assert.deepEqual(plano(atendido.clientesAtendidos), ['cl1']);
  assert.equal(atendido.clienteEnEspera, null);

  const prestigioso = { ...enOficina(), oficinas: { ...economia.oficinasIniciales(), recepcion: { nivel: reglas.prestigioPorNivelCliente[1], dano: 0 } } };
  assert.equal(resolverVarios(prestigioso, primeros).clienteEnEspera, 'cl2', 'con más prestigio llega un mejor cliente');
});

test('comprarMejora cobra monedas y sube el nivel de la oficina; sin saldo falla', () => {
  const rico = { ...enOficina(), monedas: 1000 };
  const mejorado = motor.comprarMejora(rico, 'recepcion');
  assert.equal(mejorado.oficinas.recepcion.nivel, 1);
  assert.equal(mejorado.monedas, 1000 - reglas.costoMejora[0]);
  assert.throws(() => motor.comprarMejora({ ...enOficina(), monedas: 0 }, 'recepcion'), /monedas/);
  assert.throws(() => motor.comprarMejora(motor.crearEstado(), 'recepcion'), /fase/);
});

test('repararOficina cobra la reparación y quita un daño', () => {
  const danado = { ...enOficina(), monedas: 100, oficinas: { ...economia.oficinasIniciales(), soporte: { nivel: 1, dano: 2 } } };
  const reparado = motor.repararOficina(danado, 'soporte');
  assert.equal(reparado.oficinas.soporte.dano, 1);
  assert.equal(reparado.monedas, 100 - reglas.costoReparacion);
  assert.throws(() => motor.repararOficina({ ...danado, monedas: 0 }, 'soporte'), /monedas/);
  assert.throws(() => motor.repararOficina(enOficina(), 'soporte'), /no tiene daños/);
});

test('la partida termina cuando ya no quedan casos pendientes', () => {
  const unico = motor.crearContenido([{ numero: 1, unidad: 'I', titulo: 'U', casos: [decisionSimple('solo', 'I')] }], []);
  let estado = motor.entrarOficina(motor.comenzar(motor.crearEstado()), unico);
  estado = motor.abrirCaso(estado, unico, 'solo');
  estado = motor.elegirOpcion(estado, motor.casoAbierto(estado, unico), 'a', 'cumplimiento');
  assert.equal(motor.avanzar(estado, unico).fase, 'final');
});

test('progreso cuenta los casos visibles y los ya resueltos', () => {
  assert.deepEqual(plano(motor.progreso(enOficina(), contenido)), { resueltos: 0, total: 10 });
  assert.equal(motor.progreso({ ...enOficina(), marcas: ['mala'] }, contenido).total, 11);
  const unoResuelto = motor.avanzar(resolver(enOficina(), 'c1', 'a'), contenido);
  assert.equal(motor.progreso(unoResuelto, contenido).resueltos, 1);
});

test('reportePorUnidad e indiceIntegridad resumen el desempeño', () => {
  const historial = [
    { casoId: '1', unidad: 'I', calificacion: 'etica' },
    { casoId: '2', unidad: 'I', calificacion: 'parcial' },
    { casoId: '3', unidad: 'II', calificacion: 'riesgosa' },
    { casoId: '4', unidad: 'II', calificacion: 'etica' },
  ];
  const reporte = plano(motor.reportePorUnidad(historial));
  assert.deepEqual(reporte.I, { total: 2, etica: 1, parcial: 1, riesgosa: 0, porcentaje: 75 });
  assert.deepEqual(reporte.II, { total: 2, etica: 1, parcial: 0, riesgosa: 1, porcentaje: 50 });
  assert.equal(reporte.III.porcentaje, null);
  assert.equal(motor.indiceIntegridad(historial), 63);
  assert.equal(motor.indiceIntegridad([]), 0);
});

test('calcularFinal elige el primer final cuyas condiciones se cumplen', () => {
  const eticas = Array.from({ length: 10 }, (_, i) => ({ casoId: String(i), unidad: 'I', calificacion: 'etica' }));
  const base = { ...motor.crearEstado(), historial: eticas };
  assert.equal(motor.calcularFinal(base).id, 'referente');

  const finanzasBajas = { ...base, indicadores: { ...base.indicadores, finanzas: 20 } };
  assert.equal(motor.calcularFinal(finanzasBajas).id, 'responsable');

  const riesgosas = eticas.map((h) => ({ ...h, calificacion: 'riesgosa' }));
  assert.equal(motor.calcularFinal({ ...base, historial: riesgosas }).id, 'escandalo');

  assert.equal(motor.calcularFinal({ ...base, rescates: 1 }).id, 'responsable');
});
