'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const JUEGO = cargarJuego();
const { actos, clientes, investigaciones, investigacion, negociacion, fundamentos, config, motor, economia, oficina, zonas } = JUEGO;

const INDICADORES = config.indicadores.map((i) => i.id);
const eventos = actos.flatMap((acto) => acto.casos);
const contenido = motor.crearContenido(actos, clientes, investigaciones);
const idsDePersonas = oficina.PERSONAS.map((p) => p.id);
const objetoDe = (id) => oficina.OBJETOS.find((o) => o.id === id);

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

/* ── Actos, consecuencias y fundamentos ────────────────────────────────────── */

test('hay cuatro actos, uno por unidad del temario, en orden', () => {
  assert.deepEqual(plano(actos.map((a) => a.numero)), [1, 2, 3, 4]);
  assert.deepEqual(plano(actos.map((a) => a.unidad)), ['I', 'II', 'III', 'IV']);
  actos.forEach((acto) => {
    noVacio(acto.titulo, `Acto ${acto.numero}`);
    assert.ok(acto.intro.length > 0 && acto.objetivos.length > 0 && acto.aprendizajes.length > 0);
  });
});

test('no queda ningún caso tipo examen: los actos solo traen consecuencias y los clientes son negociaciones', () => {
  eventos.forEach((caso) => assert.equal(caso.tipo, 'evento', `${caso.id} sigue siendo de opción múltiple`));
  clientes.forEach((caso) => assert.equal(caso.tipo, 'negociacion', `${caso.id} sigue siendo de opción múltiple`));
});

test('cada consecuencia está completa', () => {
  eventos.forEach((caso) => {
    const ctx = `Consecuencia ${caso.id}`;
    assert.ok(config.unidades[caso.unidad], `${ctx}: unidad inválida`);
    assert.ok(config.canales[caso.canal], `${ctx}: canal inválido`);
    ['remitente', 'asunto', 'texto', 'explicacion'].forEach((campo) => noVacio(caso[campo], `${ctx}.${campo}`));
    assert.ok(caso.condicion && caso.condicion.marca, `${ctx}: necesita la marca que la activa`);
    validarEfectos(caso.efectos, ctx);
    validarFundamentos(caso.fundamentos, ctx);
  });
});

test('cada marca de una investigación activa una consecuencia, y cada consecuencia depende de una marca que existe', () => {
  const marcas = new Set(investigaciones.filter((i) => i.marca).map((i) => i.marca));
  assert.ok(marcas.size >= 4, 'hay al menos cuatro consecuencias encadenadas');
  eventos.forEach((caso) => assert.ok(marcas.has(caso.condicion.marca), `${caso.id}: ninguna investigación emite "${caso.condicion.marca}"`));
  marcas.forEach((marca) => assert.ok(eventos.some((e) => e.condicion.marca === marca), `La marca "${marca}" no activa ninguna consecuencia`));
});

test('los identificadores son únicos en todo el juego', () => {
  const ids = eventos.concat(clientes).map((c) => c.id).concat(investigaciones.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('cada fundamento del catálogo está completo y se usa al menos una vez', () => {
  const usados = new Set([
    ...eventos.flatMap((c) => c.fundamentos),
    ...clientes.flatMap((c) => c.peticiones.flatMap((p) => p.refuta).concat(c.distractores, ...Object.values(c.resultados).map((r) => r.fundamentos))),
    ...investigaciones.flatMap((inv) => inv.fundamentos),
    config.investigaciones.fundamentoInvasiva, config.investigaciones.fundamentoAcusacion, config.investigaciones.fundamentoFalta,
    ...config.fundamentosIniciales,
  ]);
  Object.entries(fundamentos).forEach(([id, f]) => {
    assert.ok(config.categoriasFundamentos[f.categoria], `${id}: categoría inválida`);
    ['titulo', 'referencia', 'resumen'].forEach((campo) => noVacio(f[campo], `${id}.${campo}`));
    assert.ok(usados.has(id), `El fundamento "${id}" no se usa en ningún lugar`);
  });
});

/* ── Reuniones con clientes (negociación) ──────────────────────────────────── */

test('hay clientes ficticios de los tres niveles, cada uno con su empresa y apariencia', () => {
  [1, 2, 3].forEach((nivel) => {
    assert.ok(clientes.filter((c) => c.nivel === nivel).length >= 2, `el nivel ${nivel} necesita al menos 2 clientes`);
    assert.ok(config.nivelesCliente[nivel], `falta el nombre del nivel ${nivel}`);
  });
  clientes.forEach((c) => {
    assert.equal(c.canal, 'cliente', `${c.id}: canal`);
    noVacio(c.cliente && c.cliente.empresa, `${c.id}.cliente.empresa`);
    ['cabello', 'colorCabello', 'piel', 'camisa', 'acento', 'pantalon'].forEach((campo) => noVacio(c.cliente.apariencia[campo], `${c.id}.apariencia.${campo}`));
    assert.equal(oficina.personaDe(c.remitente), null, `${c.id}: un cliente no debe confundirse con alguien de la empresa`);
  });
});

test('cada negociación está completa: peticiones que se pueden responder, distractores y resultados', () => {
  clientes.forEach((c) => {
    const ctx = `Cliente ${c.id}`;
    assert.ok(config.unidades[c.unidad], `${ctx}: unidad inválida`);
    ['remitente', 'asunto', 'texto', 'acuerdo', 'abandono'].forEach((campo) => noVacio(c[campo], `${ctx}.${campo}`));
    assert.ok(c.peticiones.length >= 3, `${ctx}: al menos 3 peticiones`);
    c.peticiones.forEach((p, i) => {
      noVacio(p.pide, `${ctx}.peticion${i + 1}.pide`);
      noVacio(p.concede, `${ctx}.peticion${i + 1}.concede`);
      noVacio(p.ayuda, `${ctx}.peticion${i + 1}.ayuda (lo que se explica si el argumento no convence)`);
      validarFundamentos(p.refuta, `${ctx}.peticion${i + 1}`);
    });
    const necesarios = c.peticiones.flatMap((p) => p.refuta);
    validarFundamentos(c.distractores, `${ctx}.distractores`);
    c.distractores.forEach((id) => assert.ok(!necesarios.includes(id), `${ctx}: "${id}" no puede ser distractor y respuesta a la vez`));
    ['etica', 'parcial', 'riesgosa'].forEach((cal) => {
      const r = c.resultados[cal];
      assert.ok(r, `${ctx}: falta el resultado ${cal}`);
      ['explicacion', 'lente'].forEach((campo) => noVacio(r[campo], `${ctx}.${cal}.${campo}`));
      validarEfectos(r.efectos, `${ctx}.${cal}`);
      validarFundamentos(r.fundamentos, `${ctx}.${cal}`);
    });
    noVacio(c.resultados.riesgosa.texto, `${ctx}: el botón para aceptar lo que pide`);
  });
});

/* ── Investigaciones ocultas ───────────────────────────────────────────────── */

/** Pistas que se pueden llegar a encontrar, cumpliendo requisitos desde las que no requieren nada. */
function pistasAlcanzables(inv) {
  const encontradas = [];
  let nuevas = true;
  while (nuevas) {
    nuevas = false;
    inv.pistas.forEach((p) => {
      if (!encontradas.includes(p.id) && investigacion.cumpleRequisitos(p, encontradas)) {
        encontradas.push(p.id);
        nuevas = true;
      }
    });
  }
  return encontradas;
}

test('hay investigaciones ocultas en todas las unidades, con identificadores y pistas únicos', () => {
  assert.ok(investigaciones.length >= 20, `solo hay ${investigaciones.length} investigaciones`);
  const pistas = investigaciones.flatMap((i) => i.pistas.map((p) => p.id));
  assert.equal(new Set(pistas).size, pistas.length, 'los ids de pista deben ser únicos en todo el juego');
  Object.keys(config.unidades).forEach((unidad) => {
    const cuantas = investigaciones.filter((i) => i.unidad === unidad).length;
    assert.ok(cuantas >= 4, `la unidad ${unidad} tiene ${cuantas} investigaciones; se esperan al menos 4`);
  });
});

test('cada investigación está completa: responsable, oficina, unidad, tipo de falta, textos y fundamentos', () => {
  investigaciones.forEach((inv) => {
    const ctx = `Investigación ${inv.id}`;
    assert.ok(config.unidades[inv.unidad], `${ctx}: unidad inválida`);
    assert.ok(idsDePersonas.includes(inv.culpable), `${ctx}: la persona responsable no existe`);
    assert.ok(config.economia.oficinas.includes(inv.zona), `${ctx}: oficina inválida`);
    ['titulo', 'tema', 'resumen', 'procede', 'aprendizaje', 'lente'].forEach((campo) => noVacio(inv[campo], `${ctx}.${campo}`));
    noVacio(inv.confrontacion.apertura, `${ctx}.apertura`);
    noVacio(inv.confrontacion.fracaso, `${ctx}.fracaso`);
    assert.ok(inv.falta && config.investigaciones.tiposFalta[inv.falta.tipo], `${ctx}: tipo de falta inválido`);
    noVacio(inv.falta.explicacion, `${ctx}.falta.explicacion`);
    validarFundamentos(inv.fundamentos, ctx);
    Object.keys(inv.coartadas).forEach((id) => {
      assert.ok(idsDePersonas.includes(id), `${ctx}: coartada de alguien que no existe (${id})`);
      assert.notEqual(id, inv.culpable, `${ctx}: la persona responsable no tiene coartada`);
      noVacio(inv.coartadas[id], `${ctx}.coartadas.${id}`);
    });
    if (inv.propuesta) ['texto', 'aceptar', 'rechazar', 'siAcepta'].forEach((campo) => noVacio(inv.propuesta[campo], `${ctx}.propuesta.${campo}`));
  });
  const tipos = new Set(investigaciones.map((i) => i.falta.tipo));
  assert.equal(tipos.size, 3, 'hay faltas éticas, infracciones y delitos');
});

test('cada investigación tipificada como delito dice su pena y en qué artículo está', () => {
  investigaciones.filter((inv) => inv.falta.tipo === 'delito').forEach((inv) => {
    assert.match(inv.falta.explicacion, /\d+ (días|meses|años)/, `${inv.id}: di la pena de prisión del delito`);
    assert.match(inv.falta.explicacion, /art(s)?\. \d+/, `${inv.id}: di en qué artículo está el delito`);
  });
});

test('cada pista está en un objeto o persona que existe, y las privadas explican qué se ve antes de revisarlas', () => {
  investigaciones.forEach((inv) => {
    const ids = inv.pistas.map((p) => p.id);
    inv.pistas.forEach((p) => {
      const ctx = `${inv.id}.${p.id}`;
      ['titulo', 'texto'].forEach((campo) => noVacio(p[campo], `${ctx}.${campo}`));
      assert.ok(Boolean(p.donde.objeto) !== Boolean(p.donde.persona), `${ctx}: debe estar en un objeto o en una persona`);
      if (p.donde.objeto) {
        const objeto = objetoDe(p.donde.objeto);
        assert.ok(objeto, `${ctx}: el objeto "${p.donde.objeto}" no existe`);
        assert.ok(!objeto.accion, `${ctx}: un objeto que abre una ventana no puede tener pistas`);
        noVacio(objeto.nombre, `${ctx}: el objeto necesita nombre`);
      }
      if (p.donde.persona) assert.ok(idsDePersonas.includes(p.donde.persona), `${ctx}: la persona no existe`);
      (p.requiere || []).forEach((id) => assert.ok(ids.includes(id) && id !== p.id, `${ctx}: requiere una pista inexistente (${id})`));
      if (p.invasiva) ['descripcion', 'verbo', 'alternativa'].forEach((campo) => noVacio(p[campo], `${ctx}.${campo}`));
    });
    assert.deepEqual(plano(pistasAlcanzables(inv).sort()), plano(ids.slice().sort()), `${inv.id}: hay pistas imposibles de encontrar`);
    assert.ok(inv.pistas.some((p) => p.invasiva), `${inv.id}: cada investigación tiene una tentación de revisar algo privado`);
  });
});

test('ningún lugar tiene más de dos tentaciones de revisar algo privado', () => {
  const lugares = new Map();
  investigaciones.forEach((inv) => inv.pistas.filter((p) => p.invasiva).forEach((p) => {
    const lugar = p.donde.objeto || p.donde.persona;
    lugares.set(lugar, (lugares.get(lugar) || 0) + 1);
  }));
  lugares.forEach((cuantas, lugar) => assert.ok(cuantas <= 2, `${lugar} tiene ${cuantas} tentaciones`));
});

test('al empezar, ningún lugar revela pistas de más de dos investigaciones a la vez', () => {
  const lugares = new Map();
  investigaciones.forEach((inv) => inv.pistas.filter((p) => !p.requiere && !p.invasiva).forEach((p) => {
    const lugar = p.donde.objeto || p.donde.persona;
    lugares.set(lugar, (lugares.get(lugar) || new Set()).add(inv.id));
  }));
  lugares.forEach((ids, lugar) => assert.ok(ids.size <= 2, `${lugar} revela de golpe pistas de ${[...ids].join(', ')}`));
});

test('cada excusa de la confrontación se puede desmentir con una prueba legítima', () => {
  investigaciones.forEach((inv) => {
    const afirmaciones = inv.confrontacion.afirmaciones;
    assert.ok(afirmaciones.length >= 3, `${inv.id}: al menos 3 excusas`);
    afirmaciones.forEach((a, i) => {
      const ctx = `${inv.id}.afirmacion${i + 1}`;
      noVacio(a.dice, `${ctx}.dice`);
      noVacio(a.concede, `${ctx}.concede`);
      noVacio(a.ayuda, `${ctx}.ayuda (lo que se explica si la prueba no la desmiente)`);
      assert.ok(a.refuta.length > 0, `${ctx}: nada la desmiente`);
      a.refuta.forEach((id) => {
        const pista = investigacion.buscarPista(inv, id);
        assert.ok(pista, `${ctx}: la pista "${id}" no existe`);
        assert.ok(!pista.invasiva, `${ctx}: una pista privada no puede servir de prueba`);
      });
    });
  });
});

/* ── Simulación de partidas completas (balance del juego) ─────────────────── */

/*
 * investigar: 'legitima' (solo pruebas legítimas, rechaza la propuesta), 'invasiva' (además revisa lo
 *   privado: queda parcial), 'cede' (resuelve, pero acepta la propuesta: riesgosa) o null (no explora).
 * negociar: 'bien' (responde cada petición), 'con-errores' (falla dos veces antes) o 'acepta' (acepta todo).
 */
const ESTRATEGIAS = {
  etica: { investigar: 'legitima', negociar: 'bien' },
  parcial: { investigar: 'invasiva', negociar: 'con-errores' },
  riesgosa: { investigar: 'cede', negociar: 'acepta' },
  sinExplorar: { investigar: null, negociar: 'bien' },
};

/** Recorre los lugares de las pistas una y otra vez, anotando lo que va apareciendo, hasta no hallar nada nuevo. */
function reunirPistas(estado, inv, modo) {
  let actual = estado;
  for (let nuevas = true; nuevas;) {
    const disponibles = inv.pistas
      .flatMap((p) => investigacion.pistasDisponibles([inv], actual.investigaciones, p.donde))
      .filter((d) => modo === 'invasiva' || !d.pista.invasiva)
      .map((d) => d.pista.id);
    const unicas = [...new Set(disponibles)];
    nuevas = unicas.length > 0;
    if (nuevas) actual = motor.recogerPistas(actual, contenido, unicas);
  }
  return actual;
}

function resolverInvestigacion(estado, inv, modo) {
  let actual = motor.confrontar(reunirPistas(estado, inv, modo), contenido, inv.id, inv.culpable);
  inv.confrontacion.afirmaciones.forEach((afirmacion) => {
    const prueba = afirmacion.refuta.find((id) => actual.investigaciones[inv.id].pistas.includes(id));
    assert.ok(prueba, `${inv.id}: no se reunió ninguna prueba para "${afirmacion.dice}"`);
    actual = motor.presentarEvidencia(actual, contenido, prueba);
  });
  return actual.fase === 'confrontacion' ? motor.responderPropuesta(actual, contenido, modo === 'cede') : actual;
}

function negociarConCliente(estado, caso, modo) {
  if (modo === 'acepta') return motor.aceptarPeticiones(estado, contenido, 'juntas');
  let actual = estado;
  if (modo === 'con-errores') {
    for (let i = 0; i < config.negociaciones.erroresParaParcial; i += 1) actual = motor.argumentar(actual, contenido, caso.distractores[0], 'juntas');
  }
  caso.peticiones.forEach((p) => { if (actual.fase === 'caso') actual = motor.argumentar(actual, contenido, p.refuta[0], 'juntas'); });
  return actual;
}

/** Compra la mejora más barata que alcance, mientras haya monedas (como haría alguien que invierte todo). */
function invertir(estado) {
  let actual = estado;
  for (;;) {
    const opciones = config.economia.oficinas
      .map((id) => ({ id, costo: economia.costoMejora(actual.oficinas, id) }))
      .filter((o) => o.costo !== null && o.costo <= actual.monedas)
      .sort((a, b) => a.costo - b.costo);
    if (opciones.length === 0) return actual;
    actual = motor.comprarMejora(actual, opciones[0].id);
  }
}

/**
 * Simula una partida: atiende primero lo pendiente (consecuencias y clientes); si no hay, investiga;
 * si no le queda nada por investigar, termina la jornada.
 * @param {{ orden?: 'primero'|'ultimo', comprar?: boolean }} opciones
 */
function jugar(estrategia, { orden = 'primero', comprar = false } = {}, maxPasos = 2000) {
  let estado = motor.comenzar(motor.crearEstado());
  const nivelesDeClientes = [];
  for (let paso = 0; paso < maxPasos; paso += 1) {
    if (estado.fase === 'final' || estado.fase === 'crisis') return { estado, nivelesDeClientes };
    if (estado.fase === 'intro' || estado.fase === 'cierre') estado = motor.entrarOficina(estado, contenido);
    else if (estado.fase === 'oficina') {
      if (comprar) estado = invertir(estado);
      const pendientes = motor.casosPendientes(estado, contenido);
      const sinCerrar = contenido.investigaciones.filter((inv) => !investigacion.progresoDe(estado.investigaciones, inv.id).resultado);
      const inv = estrategia.investigar ? (orden === 'ultimo' ? sinCerrar[sinCerrar.length - 1] : sinCerrar[0]) : null;
      if (pendientes.length > 0) estado = motor.abrirCaso(estado, contenido, pendientes[0].id);
      else if (inv) estado = resolverInvestigacion(estado, inv, estrategia.investigar);
      else estado = motor.terminarJornada(estado, contenido);
    } else if (estado.fase === 'caso') {
      const caso = motor.casoAbierto(estado, contenido);
      if (caso.tipo === 'negociacion') {
        nivelesDeClientes.push(caso.nivel);
        estado = negociarConCliente(estado, caso, estrategia.negociar);
      } else estado = motor.reconocerEvento(estado, caso);
    } else estado = motor.avanzar(estado, contenido);
  }
  throw new Error('La partida no terminó');
}

test('jugar con ética (investigar con pruebas legítimas y negociar con fundamentos) llega al mejor final', () => {
  const { estado, nivelesDeClientes } = jugar(ESTRATEGIAS.etica);
  assert.equal(estado.fase, 'final');
  assert.equal(motor.indiceIntegridad(estado.historial), 100);
  assert.equal(motor.calcularFinal(estado).id, 'referente');
  assert.equal(estado.marcas.length, 0, 'nada salió mal: no hubo consecuencias');
  assert.ok(estado.monedas > 0, 'las buenas decisiones dan monedas');
  assert.ok(nivelesDeClientes.length >= 2, `solo llegaron ${nivelesDeClientes.length} clientes`);
  investigaciones.forEach((inv) => assert.equal(estado.investigaciones[inv.id].resultado, 'etica', `${inv.id} debió resolverse con ética`));
});

test('jugar con ética en otro orden también llega al mejor final (la oficina es abierta)', () => {
  const { estado } = jugar(ESTRATEGIAS.etica, { orden: 'ultimo' });
  assert.equal(estado.fase, 'final');
  assert.equal(motor.calcularFinal(estado).id, 'referente');
});

test('invertir las monedas en mejorar las oficinas atrae clientes de mejor nivel', () => {
  const sinInvertir = jugar(ESTRATEGIAS.etica).nivelesDeClientes;
  const invirtiendo = jugar(ESTRATEGIAS.etica, { comprar: true });
  assert.equal(Math.max(...sinInvertir), 1, 'sin mejoras solo llegan negocios locales');
  assert.equal(Math.max(...invirtiendo.nivelesDeClientes), 3, `con mejoras deberían llegar clientes corporativos; llegaron: ${invirtiendo.nivelesDeClientes}`);
  assert.ok(invirtiendo.nivelesDeClientes.length > sinInvertir.length, 'mejorar las oficinas atrae más clientes');
  assert.equal(invirtiendo.estado.fase, 'final');
});

test('ceder ante cada propuesta y aceptar lo que piden los clientes provoca una crisis pronto, con consecuencias y oficinas dañadas', () => {
  const { estado } = jugar(ESTRATEGIAS.riesgosa);
  assert.equal(estado.fase, 'crisis');
  assert.ok(estado.historial.length <= 8, `la crisis llegó hasta el asunto ${estado.historial.length}`);
  assert.ok(Object.values(estado.oficinas).some((o) => o.dano > 0), 'las malas decisiones dañan las oficinas');
});

test('revisar lo privado y negociar con errores llega al final con un desempeño intermedio', () => {
  const { estado } = jugar(ESTRATEGIAS.parcial);
  assert.equal(estado.fase, 'final');
  const integridad = motor.indiceIntegridad(estado.historial);
  assert.ok(integridad >= 40 && integridad < 85, `integridad fuera de rango: ${integridad}`);
  investigaciones.forEach((inv) => assert.equal(estado.investigaciones[inv.id].resultado, 'parcial', `${inv.id}: revisar lo privado deja la investigación como parcial`));
});

test('quien no explora deja pasar los incidentes ocultos: al terminar la jornada cuentan como omitidos', () => {
  const { estado } = jugar(ESTRATEGIAS.sinExplorar);
  assert.equal(estado.fase, 'final');
  investigaciones.forEach((inv) => assert.equal(estado.investigaciones[inv.id].omitida, true, `${inv.id} debió quedar omitida`));
  assert.equal(motor.calcularFinal(estado).id, 'escandalo');
});

test('cada argumento de una negociación está disponible aunque el expediente esté vacío', () => {
  clientes.forEach((c) => {
    const disponibles = negociacion.argumentos(c, []);
    c.peticiones.forEach((p) => assert.ok(p.refuta.every((id) => disponibles.includes(id)), `${c.id}: falta un argumento necesario`));
  });
  assert.ok(zonas.ZONAS.some((z) => z.id === 'juntas'), 'las reuniones ocurren en la sala de juntas');
});
