'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const JUEGO = cargarJuego();
const { actos, fundamentos, config, motor } = JUEGO;

const CALIFICACIONES = Object.keys(config.calificaciones);
const INDICADORES = config.indicadores.map((i) => i.id);
const TIPOS = ['decision', 'clasificacion', 'evento'];
const todosLosCasos = actos.flatMap((acto) => acto.casos.map((caso) => ({ acto, caso })));

function noVacio(valor, contexto) {
  assert.ok(typeof valor === 'string' && valor.trim().length > 0, `${contexto} no puede estar vacío`);
}

function validarEfectos(efectos, contexto) {
  Object.keys(efectos).forEach((id) => assert.ok(INDICADORES.includes(id), `${contexto}: indicador desconocido "${id}"`));
}

function validarFundamentos(ids, contexto) {
  assert.ok(Array.isArray(ids) && ids.length > 0, `${contexto}: debe citar al menos un fundamento`);
  ids.forEach((id) => assert.ok(fundamentos[id], `${contexto}: fundamento inexistente "${id}"`));
}

test('hay cuatro actos, uno por unidad del temario, en orden', () => {
  assert.deepEqual(plano(actos.map((a) => a.numero)), [1, 2, 3, 4]);
  assert.deepEqual(plano(actos.map((a) => a.unidad)), ['I', 'II', 'III', 'IV']);
  actos.forEach((acto) => {
    noVacio(acto.titulo, `Acto ${acto.numero}`);
    assert.ok(acto.intro.length > 0 && acto.objetivos.length > 0 && acto.aprendizajes.length > 0);
  });
});

test('los identificadores de caso son únicos', () => {
  const ids = todosLosCasos.map(({ caso }) => caso.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('cada caso tiene la estructura completa según su tipo', () => {
  todosLosCasos.forEach(({ caso }) => {
    const ctx = `Caso ${caso.id}`;
    assert.ok(TIPOS.includes(caso.tipo), `${ctx}: tipo inválido`);
    assert.ok(config.unidades[caso.unidad], `${ctx}: unidad inválida`);
    assert.ok(config.canales[caso.canal], `${ctx}: canal inválido`);
    ['remitente', 'asunto', 'texto'].forEach((campo) => noVacio(caso[campo], `${ctx}.${campo}`));

    if (caso.tipo === 'decision') {
      assert.equal(caso.opciones.length, 3, `${ctx}: debe tener 3 opciones`);
      assert.equal(new Set(caso.opciones.map((o) => o.id)).size, 3, `${ctx}: ids de opción repetidos`);
      assert.equal(caso.opciones.filter((o) => o.calificacion === 'etica').length, 1, `${ctx}: debe tener exactamente una opción ética`);
      caso.opciones.forEach((o) => {
        const c = `${ctx}.${o.id}`;
        assert.ok(CALIFICACIONES.includes(o.calificacion), `${c}: calificación inválida`);
        ['texto', 'explicacion', 'lente'].forEach((campo) => noVacio(o[campo], `${c}.${campo}`));
        validarEfectos(o.efectos, c);
        validarFundamentos(o.fundamentos, c);
      });
    }

    if (caso.tipo === 'clasificacion') {
      const categorias = caso.categorias.map((c) => c.id);
      assert.ok(categorias.length >= 2, `${ctx}: al menos 2 categorías`);
      assert.ok(caso.elementos.length >= 4, `${ctx}: al menos 4 elementos`);
      noVacio(caso.instruccion, `${ctx}.instruccion`);
      validarEfectos(caso.efectoPorAcierto, ctx);
      validarEfectos(caso.efectoPorError, ctx);
      caso.elementos.forEach((e) => {
        assert.ok(categorias.includes(e.correcta), `${ctx}.${e.id}: categoría correcta inexistente`);
        noVacio(e.explicacion, `${ctx}.${e.id}.explicacion`);
        validarFundamentos(e.fundamentos, `${ctx}.${e.id}`);
      });
      categorias.forEach((cat) => assert.ok(caso.elementos.some((e) => e.correcta === cat), `${ctx}: la categoría "${cat}" no tiene elementos`));
    }

    if (caso.tipo === 'evento') {
      assert.ok(caso.condicion && caso.condicion.marca, `${ctx}: un evento necesita condición`);
      noVacio(caso.explicacion, `${ctx}.explicacion`);
      validarEfectos(caso.efectos, ctx);
      validarFundamentos(caso.fundamentos, ctx);
    }
  });
});

test('cada marca activa un evento de un acto posterior, y cada evento depende de una marca existente', () => {
  const marcasEmitidas = new Map();
  actos.forEach((acto) => acto.casos
    .filter((c) => c.tipo === 'decision')
    .forEach((c) => c.opciones.filter((o) => o.marca).forEach((o) => marcasEmitidas.set(o.marca, acto.numero))));

  const eventos = todosLosCasos.filter(({ caso }) => caso.tipo === 'evento');
  eventos.forEach(({ acto, caso }) => {
    const origen = marcasEmitidas.get(caso.condicion.marca);
    assert.ok(origen, `${caso.id}: la marca "${caso.condicion.marca}" nunca se emite`);
    assert.ok(origen < acto.numero, `${caso.id}: debe aparecer en un acto posterior al de su marca`);
  });
  marcasEmitidas.forEach((_, marca) => assert.ok(
    eventos.some(({ caso }) => caso.condicion.marca === marca),
    `La marca "${marca}" no activa ningún evento`
  ));
});

test('cada fundamento del catálogo está completo y se usa al menos una vez', () => {
  const usados = new Set(todosLosCasos.flatMap(({ caso }) => [
    ...(caso.fundamentos || []),
    ...(caso.opciones || []).flatMap((o) => o.fundamentos),
    ...(caso.elementos || []).flatMap((e) => e.fundamentos),
  ]));
  Object.entries(fundamentos).forEach(([id, f]) => {
    assert.ok(config.categoriasFundamentos[f.categoria], `${id}: categoría inválida`);
    ['titulo', 'referencia', 'resumen'].forEach((campo) => noVacio(f[campo], `${id}.${campo}`));
    assert.ok(usados.has(id), `El fundamento "${id}" no se usa en ningún caso`);
  });
});

test('cada unidad tiene al menos cinco casos calificables', () => {
  Object.keys(config.unidades).forEach((unidad) => {
    const calificables = todosLosCasos.filter(({ caso }) => caso.unidad === unidad && caso.tipo !== 'evento');
    assert.ok(calificables.length >= 5, `La unidad ${unidad} solo tiene ${calificables.length} casos`);
  });
});

/* ── Simulación de partidas completas (balance del juego) ─────────────────── */

const ESTRATEGIAS = {
  etica: {
    opcion: (caso) => caso.opciones.find((o) => o.calificacion === 'etica').id,
    clasificar: (caso) => Object.fromEntries(caso.elementos.map((e) => [e.id, e.correcta])),
  },
  riesgosa: {
    opcion: (caso) => caso.opciones.find((o) => o.calificacion === 'riesgosa').id,
    clasificar: (caso) => Object.fromEntries(caso.elementos.map((e) => [e.id, caso.categorias.find((c) => c.id !== e.correcta).id])),
  },
  parcial: {
    opcion: (caso) => caso.opciones.find((o) => o.calificacion === 'parcial').id,
    clasificar: (caso) => Object.fromEntries(caso.elementos.map((e, i) => [e.id, i % 2 === 0 ? e.correcta : caso.categorias.find((c) => c.id !== e.correcta).id])),
  },
};

function jugar(estrategia, maxPasos = 500) {
  let estado = motor.comenzar(motor.crearEstado());
  const fasesVistas = new Set();
  for (let paso = 0; paso < maxPasos; paso += 1) {
    fasesVistas.add(estado.fase);
    if (estado.fase === 'final' || estado.fase === 'crisis') return { estado, fasesVistas };
    if (estado.fase === 'intro-acto') estado = motor.iniciarActo(estado, actos);
    else if (estado.fase === 'caso') {
      const caso = motor.casoActual(estado, actos);
      if (caso.tipo === 'decision') estado = motor.elegirOpcion(estado, caso, estrategia.opcion(caso));
      else if (caso.tipo === 'clasificacion') estado = motor.resolverClasificacion(estado, caso, estrategia.clasificar(caso));
      else estado = motor.reconocerEvento(estado, caso);
    } else estado = motor.avanzar(estado, actos);
  }
  throw new Error('La partida no terminó');
}

test('jugar siempre con ética termina sin crisis y con el mejor final', () => {
  const { estado } = jugar(ESTRATEGIAS.etica);
  assert.equal(estado.fase, 'final');
  assert.equal(motor.indiceIntegridad(estado.historial), 100);
  assert.equal(motor.calcularFinal(estado).id, 'referente');
  assert.equal(estado.marcas.length, 0);
});

test('jugar siempre de forma riesgosa provoca una crisis en el primer acto', () => {
  const { estado } = jugar(ESTRATEGIAS.riesgosa);
  assert.equal(estado.fase, 'crisis');
  assert.equal(estado.actoIdx, 0);
});

test('jugar con respuestas parciales llega al final con un desempeño intermedio', () => {
  const { estado } = jugar(ESTRATEGIAS.parcial);
  assert.equal(estado.fase, 'final');
  const integridad = motor.indiceIntegridad(estado.historial);
  assert.ok(integridad >= 40 && integridad < 85, `integridad fuera de rango: ${integridad}`);
});
