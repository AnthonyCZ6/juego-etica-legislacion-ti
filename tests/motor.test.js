'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const JUEGO = cargarJuego();
const motor = JUEGO.motor;

/* Actos sintéticos para probar el motor sin depender del contenido real. */
const opcion = (id, calificacion, efectos, extra = {}) => ({
  id, texto: id, calificacion, efectos, explicacion: 'x', lente: 'x', fundamentos: ['f1'], ...extra,
});

const ACTOS = [
  {
    numero: 1, unidad: 'I', titulo: 'A1', casos: [
      {
        id: 'c1', unidad: 'I', tipo: 'decision', opciones: [
          opcion('a', 'etica', { legalidad: 10, finanzas: -5 }),
          opcion('b', 'riesgosa', { legalidad: -60 }, { marca: 'mala' }),
          opcion('c', 'parcial', { confianza: 30 }),
        ],
      },
      { id: 'e1', unidad: 'I', tipo: 'evento', condicion: { marca: 'mala' }, efectos: { reputacion: -20 }, fundamentos: ['f2'] },
      {
        id: 'k1', unidad: 'I', tipo: 'clasificacion',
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
  {
    numero: 2, unidad: 'II', titulo: 'A2', casos: [
      { id: 'c2', unidad: 'II', tipo: 'decision', opciones: [opcion('a', 'etica', { legalidad: 5 }), opcion('b', 'riesgosa', {}), opcion('c', 'parcial', {})] },
    ],
  },
];

function enCaso() {
  return motor.iniciarActo(motor.comenzar(motor.crearEstado()), ACTOS);
}

test('crearEstado inicia en la portada con indicadores en 50 y sin historial', () => {
  const estado = plano(motor.crearEstado());
  assert.equal(estado.fase, 'portada');
  assert.deepEqual(estado.indicadores, { legalidad: 50, reputacion: 50, confianza: 50, finanzas: 50 });
  assert.deepEqual(estado.historial, []);
  assert.deepEqual(estado.marcas, []);
  assert.equal(estado.rescates, 0);
});

test('aplicarEfectos suma, limita entre 0 y 100 y no modifica el original', () => {
  const original = { legalidad: 95, reputacion: 5, confianza: 50, finanzas: 50 };
  const resultado = plano(motor.aplicarEfectos(original, { legalidad: 20, reputacion: -10, confianza: 3 }));
  assert.deepEqual(resultado, { legalidad: 100, reputacion: 0, confianza: 53, finanzas: 50 });
  assert.equal(original.legalidad, 95);
});

test('iniciarActo muestra el primer caso visible y guarda una copia para reintentar', () => {
  const estado = enCaso();
  assert.equal(estado.fase, 'caso');
  assert.equal(motor.casoActual(estado, ACTOS).id, 'c1');
  assert.equal(estado.inicioActo.fase, 'intro-acto');
});

test('elegirOpcion aplica efectos, registra historial, marca y fundamentos sin mutar el estado', () => {
  const antes = enCaso();
  const despues = motor.elegirOpcion(antes, motor.casoActual(antes, ACTOS), 'b');
  assert.equal(despues.fase, 'retroalimentacion');
  assert.equal(despues.indicadores.legalidad, 0);
  assert.deepEqual(plano(despues.historial), [{ casoId: 'c1', unidad: 'I', calificacion: 'riesgosa' }]);
  assert.deepEqual(plano(despues.marcas), ['mala']);
  assert.deepEqual(plano(despues.fundamentosVistos), ['f1']);
  assert.equal(despues.ultimoResultado.opcionId, 'b');
  assert.equal(antes.indicadores.legalidad, 50);
  assert.equal(antes.historial.length, 0);
});

test('elegirOpcion rechaza opciones inexistentes y fases incorrectas', () => {
  const estado = enCaso();
  const caso = motor.casoActual(estado, ACTOS);
  assert.throws(() => motor.elegirOpcion(estado, caso, 'z'), /Opción desconocida/);
  assert.throws(() => motor.elegirOpcion(motor.crearEstado(), caso, 'a'), /fase/);
});

test('avanzar salta el evento condicionado si no existe su marca', () => {
  let estado = enCaso();
  estado = motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'a');
  estado = motor.avanzar(estado, ACTOS);
  assert.equal(estado.fase, 'caso');
  assert.equal(motor.casoActual(estado, ACTOS).id, 'k1');
});

test('avanzar muestra el evento cuando la marca existe y reconocerEvento no cuenta en el historial', () => {
  let estado = enCaso();
  estado = motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'c');
  estado = { ...estado, marcas: ['mala'] };
  estado = motor.avanzar(estado, ACTOS);
  const evento = motor.casoActual(estado, ACTOS);
  assert.equal(evento.id, 'e1');
  estado = motor.reconocerEvento(estado, evento);
  assert.equal(estado.indicadores.reputacion, 30);
  assert.equal(estado.historial.length, 1);
  assert.deepEqual(plano(estado.fundamentosVistos), ['f1', 'f2']);
});

test('avanzar entra en crisis si un indicador llega a 0 y reintentarActo restaura el inicio del acto', () => {
  let estado = enCaso();
  estado = motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'b');
  estado = motor.avanzar(estado, ACTOS);
  assert.equal(estado.fase, 'crisis');
  assert.equal(motor.indicadorEnCrisis(estado.indicadores), 'legalidad');
  const reintento = motor.reintentarActo(estado);
  assert.equal(reintento.fase, 'intro-acto');
  assert.equal(reintento.indicadores.legalidad, 50);
  assert.equal(reintento.historial.length, 0);
  assert.equal(reintento.marcas.length, 0);
  assert.equal(reintento.rescates, 1);
});

test('reintentarActo eleva al umbral de rescate los indicadores bajos para evitar un ciclo sin salida', () => {
  const inicioActo = { ...motor.crearEstado(), fase: 'intro-acto', indicadores: { legalidad: 1, reputacion: 80, confianza: 12, finanzas: 50 } };
  const enCrisis = { ...inicioActo, fase: 'crisis', indicadores: { legalidad: 0, reputacion: 70, confianza: 5, finanzas: 40 }, inicioActo, rescates: 2 };
  const reintento = motor.reintentarActo(enCrisis);
  assert.deepEqual(plano(reintento.indicadores), { legalidad: 30, reputacion: 80, confianza: 30, finanzas: 50 });
  assert.equal(reintento.rescates, 3);
  assert.equal(reintento.inicioActo, null);
});

test('reintentarActo conserva los fundamentos descubiertos durante el intento fallido', () => {
  let estado = enCaso();
  estado = motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'b');
  estado = motor.avanzar(estado, ACTOS);
  assert.equal(estado.fase, 'crisis');
  assert.deepEqual(plano(motor.reintentarActo(estado).fundamentosVistos), ['f1']);
});

test('resolverClasificacion califica según la proporción de aciertos', () => {
  let estado = enCaso();
  estado = motor.avanzar(motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'a'), ACTOS);
  const caso = motor.casoActual(estado, ACTOS);

  const perfecto = motor.resolverClasificacion(estado, caso, { u1: 'x', u2: 'y', u3: 'x', u4: 'y' });
  assert.equal(perfecto.ultimoResultado.calificacion, 'etica');
  assert.equal(perfecto.ultimoResultado.aciertos, 4);
  assert.equal(perfecto.indicadores.legalidad, 68);
  assert.deepEqual(plano(perfecto.fundamentosVistos), ['f1', 'f3', 'f4']);

  const mitad = motor.resolverClasificacion(estado, caso, { u1: 'x', u2: 'y', u3: 'y', u4: 'x' });
  assert.equal(mitad.ultimoResultado.calificacion, 'parcial');
  assert.equal(mitad.indicadores.legalidad, 58);

  const mal = motor.resolverClasificacion(estado, caso, { u1: 'y', u2: 'x', u3: 'y', u4: 'y' });
  assert.equal(mal.ultimoResultado.calificacion, 'riesgosa');

  assert.throws(() => motor.resolverClasificacion(estado, caso, { u1: 'x' }), /Faltan/);
});

test('al terminar un acto se ajustan las finanzas según la confianza y luego sigue el próximo acto', () => {
  let estado = enCaso();
  estado = motor.avanzar(motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'c'), ACTOS);
  estado = motor.resolverClasificacion(estado, motor.casoActual(estado, ACTOS), { u1: 'x', u2: 'y', u3: 'x', u4: 'y' });
  estado = motor.avanzar(estado, ACTOS);
  assert.equal(estado.fase, 'resumen-acto');
  assert.equal(estado.ajusteActo.finanzas, 15);
  assert.equal(estado.indicadores.finanzas, 65);

  estado = motor.avanzar(estado, ACTOS);
  assert.equal(estado.fase, 'intro-acto');
  assert.equal(estado.actoIdx, 1);
});

test('después del último acto la partida termina', () => {
  let estado = { ...motor.crearEstado(), fase: 'intro-acto', actoIdx: 1 };
  estado = motor.iniciarActo(estado, ACTOS);
  estado = motor.avanzar(motor.elegirOpcion(estado, motor.casoActual(estado, ACTOS), 'a'), ACTOS);
  assert.equal(estado.fase, 'resumen-acto');
  estado = motor.avanzar(estado, ACTOS);
  assert.equal(estado.fase, 'final');
});

test('progreso cuenta solo los casos visibles del acto', () => {
  const estado = enCaso();
  assert.deepEqual(plano(motor.progreso(estado, ACTOS)), { acto: 1, totalActos: 2, caso: 1, totalCasos: 2 });
  const conMarca = { ...estado, marcas: ['mala'] };
  assert.equal(motor.progreso(conMarca, ACTOS).totalCasos, 3);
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
