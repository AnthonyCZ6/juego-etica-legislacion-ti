/*
 * Motor del juego: funciones puras que reciben un estado y devuelven uno nuevo.
 * No toca el DOM; la interfaz (js/ui, js/app.js) solo lee el estado y llama a estas funciones.
 *
 * Fases: portada → intro-acto → caso → retroalimentacion → (caso…) → resumen-acto → … → final
 *        Si un indicador llega a 0 al avanzar: crisis → reintentarActo → intro-acto.
 */
/* global JUEGO */
JUEGO.motor = (function (config) {
  'use strict';

  const IDS_INDICADORES = config.indicadores.map(function (indicador) { return indicador.id; });

  /**
   * @typedef {{ legalidad: number, reputacion: number, confianza: number, finanzas: number }} Indicadores
   * @typedef {{ casoId: string, unidad: string, calificacion: 'etica'|'parcial'|'riesgosa' }} Registro
   */

  function limitar(valor) {
    return Math.min(config.maximo, Math.max(config.minimo, valor));
  }

  function unirSinRepetir(lista, nuevos) {
    const resultado = lista.slice();
    (nuevos || []).forEach(function (elemento) {
      if (!resultado.includes(elemento)) resultado.push(elemento);
    });
    return resultado;
  }

  function multiplicarEfectos(efectos, veces) {
    return Object.fromEntries(Object.entries(efectos || {}).map(function (par) { return [par[0], par[1] * veces]; }));
  }

  function sumarEfectos(a, b) {
    return Object.fromEntries(IDS_INDICADORES.map(function (id) {
      return [id, ((a && a[id]) || 0) + ((b && b[id]) || 0)];
    }));
  }

  function exigirFase(estado, fase) {
    if (estado.fase !== fase) {
      throw new Error('Acción no válida en la fase "' + estado.fase + '" (se esperaba "' + fase + '")');
    }
  }

  /** @returns {Indicadores} */
  function indicadoresIniciales() {
    return Object.fromEntries(IDS_INDICADORES.map(function (id) { return [id, config.valorInicial]; }));
  }

  /**
   * Suma efectos a los indicadores y los limita al rango permitido.
   * @param {Indicadores} indicadores
   * @param {Partial<Indicadores>} efectos
   * @returns {Indicadores}
   */
  function aplicarEfectos(indicadores, efectos) {
    return Object.fromEntries(Object.entries(indicadores).map(function (par) {
      return [par[0], limitar(par[1] + ((efectos && efectos[par[0]]) || 0))];
    }));
  }

  function crearEstado() {
    return {
      fase: 'portada',
      actoIdx: 0,
      casoIdx: 0,
      indicadores: indicadoresIniciales(),
      marcas: [],
      historial: [],
      fundamentosVistos: [],
      ultimoResultado: null,
      ajusteActo: null,
      inicioActo: null,
      rescates: 0,
    };
  }

  function comenzar(estado) {
    exigirFase(estado, 'portada');
    return Object.assign({}, estado, { fase: 'intro-acto' });
  }

  function esVisible(caso, marcas) {
    return !caso.condicion || marcas.includes(caso.condicion.marca);
  }

  function indiceVisible(acto, desde, marcas) {
    for (let i = desde; i < acto.casos.length; i += 1) {
      if (esVisible(acto.casos[i], marcas)) return i;
    }
    return -1;
  }

  function casoActual(estado, actos) {
    return actos[estado.actoIdx].casos[estado.casoIdx];
  }

  function iniciarActo(estado, actos) {
    exigirFase(estado, 'intro-acto');
    const acto = actos[estado.actoIdx];
    const primero = indiceVisible(acto, 0, estado.marcas);
    if (primero === -1) throw new Error('El acto ' + acto.numero + ' no tiene casos visibles');
    const inicioActo = Object.assign({}, estado, { inicioActo: null });
    return Object.assign({}, estado, { fase: 'caso', casoIdx: primero, inicioActo: inicioActo, ultimoResultado: null, ajusteActo: null });
  }

  /** Registra el resultado de un caso y pasa a la retroalimentación. */
  function registrarResultado(estado, caso, resultado) {
    const historial = resultado.calificacion
      ? estado.historial.concat([{ casoId: caso.id, unidad: caso.unidad, calificacion: resultado.calificacion }])
      : estado.historial;
    return Object.assign({}, estado, {
      fase: 'retroalimentacion',
      indicadores: aplicarEfectos(estado.indicadores, resultado.efectos),
      historial: historial,
      marcas: resultado.marca ? unirSinRepetir(estado.marcas, [resultado.marca]) : estado.marcas,
      fundamentosVistos: unirSinRepetir(estado.fundamentosVistos, resultado.fundamentos),
      ultimoResultado: Object.assign({ casoId: caso.id, tipo: caso.tipo }, resultado.detalle),
    });
  }

  function elegirOpcion(estado, caso, opcionId) {
    exigirFase(estado, 'caso');
    const opcion = caso.opciones.find(function (o) { return o.id === opcionId; });
    if (!opcion) throw new Error('Opción desconocida: ' + opcionId);
    return registrarResultado(estado, caso, {
      calificacion: opcion.calificacion,
      efectos: opcion.efectos,
      marca: opcion.marca,
      fundamentos: opcion.fundamentos,
      detalle: { opcionId: opcion.id, calificacion: opcion.calificacion, efectos: opcion.efectos },
    });
  }

  /** @param {Record<string, string>} respuestas  id del elemento → id de la categoría elegida */
  function resolverClasificacion(estado, caso, respuestas) {
    exigirFase(estado, 'caso');
    const faltantes = caso.elementos.filter(function (e) { return !respuestas[e.id]; });
    if (faltantes.length > 0) throw new Error('Faltan ' + faltantes.length + ' elementos por clasificar');

    const total = caso.elementos.length;
    const aciertos = caso.elementos.filter(function (e) { return respuestas[e.id] === e.correcta; }).length;
    const proporcion = aciertos / total;
    let calificacion = 'riesgosa';
    if (proporcion === 1) calificacion = 'etica';
    else if (proporcion >= 0.5) calificacion = 'parcial';

    const efectos = sumarEfectos(
      multiplicarEfectos(caso.efectoPorAcierto, aciertos),
      multiplicarEfectos(caso.efectoPorError, total - aciertos)
    );
    return registrarResultado(estado, caso, {
      calificacion: calificacion,
      efectos: efectos,
      fundamentos: caso.elementos.reduce(function (lista, e) { return lista.concat(e.fundamentos); }, []),
      detalle: { calificacion: calificacion, efectos: efectos, aciertos: aciertos, total: total, respuestas: Object.assign({}, respuestas) },
    });
  }

  function reconocerEvento(estado, caso) {
    exigirFase(estado, 'caso');
    return registrarResultado(estado, caso, {
      calificacion: null,
      efectos: caso.efectos,
      fundamentos: caso.fundamentos,
      detalle: { efectos: caso.efectos },
    });
  }

  function indicadorEnCrisis(indicadores) {
    return IDS_INDICADORES.find(function (id) { return indicadores[id] <= config.minimo; }) || null;
  }

  function cerrarActo(estado) {
    const reglas = config.ingresosPorConfianza;
    const ajuste = { finanzas: Math.round((estado.indicadores.confianza - reglas.referencia) / reglas.divisor) };
    return Object.assign({}, estado, {
      fase: 'resumen-acto',
      indicadores: aplicarEfectos(estado.indicadores, ajuste),
      ajusteActo: ajuste,
    });
  }

  function avanzar(estado, actos) {
    if (estado.fase !== 'retroalimentacion' && estado.fase !== 'resumen-acto') {
      throw new Error('No se puede avanzar desde la fase "' + estado.fase + '"');
    }
    if (indicadorEnCrisis(estado.indicadores)) {
      return Object.assign({}, estado, { fase: 'crisis' });
    }
    if (estado.fase === 'resumen-acto') {
      const hayOtroActo = estado.actoIdx + 1 < actos.length;
      return hayOtroActo
        ? Object.assign({}, estado, { fase: 'intro-acto', actoIdx: estado.actoIdx + 1, casoIdx: 0, ajusteActo: null })
        : Object.assign({}, estado, { fase: 'final' });
    }
    const siguiente = indiceVisible(actos[estado.actoIdx], estado.casoIdx + 1, estado.marcas);
    return siguiente === -1
      ? cerrarActo(estado)
      : Object.assign({}, estado, { fase: 'caso', casoIdx: siguiente, ultimoResultado: null });
  }

  /**
   * Vuelve al inicio del acto tras una crisis. Los indicadores por debajo del umbral de rescate
   * suben hasta él; sin esto, un acto que empieza con un indicador casi en 0 sería imposible de superar.
   * Los fundamentos descubiertos en el intento fallido se conservan para que el jugador pueda repasarlos.
   */
  function reintentarActo(estado) {
    exigirFase(estado, 'crisis');
    const base = estado.inicioActo;
    const indicadores = Object.fromEntries(Object.entries(base.indicadores).map(function (par) {
      return [par[0], Math.max(par[1], config.umbralRescate)];
    }));
    return Object.assign({}, base, {
      fase: 'intro-acto',
      inicioActo: null,
      indicadores: indicadores,
      fundamentosVistos: estado.fundamentosVistos,
      rescates: (estado.rescates || 0) + 1,
    });
  }

  function progreso(estado, actos) {
    const acto = actos[estado.actoIdx];
    const visibles = acto.casos.filter(function (caso) { return esVisible(caso, estado.marcas); });
    const actual = acto.casos[estado.casoIdx];
    return {
      acto: estado.actoIdx + 1,
      totalActos: actos.length,
      caso: Math.max(1, visibles.indexOf(actual) + 1),
      totalCasos: visibles.length,
    };
  }

  function puntaje(calificacion) {
    return config.calificaciones[calificacion].puntaje;
  }

  /** @param {Registro[]} historial */
  function indiceIntegridad(historial) {
    if (historial.length === 0) return 0;
    const suma = historial.reduce(function (total, r) { return total + puntaje(r.calificacion); }, 0);
    return Math.round((suma / historial.length) * 100);
  }

  /** @param {Registro[]} historial */
  function reportePorUnidad(historial) {
    return Object.fromEntries(Object.keys(config.unidades).map(function (unidad) {
      const registros = historial.filter(function (r) { return r.unidad === unidad; });
      const contar = function (c) { return registros.filter(function (r) { return r.calificacion === c; }).length; };
      return [unidad, {
        total: registros.length,
        etica: contar('etica'),
        parcial: contar('parcial'),
        riesgosa: contar('riesgosa'),
        porcentaje: registros.length ? indiceIntegridad(registros) : null,
      }];
    }));
  }

  function calcularFinal(estado) {
    const integridad = indiceIntegridad(estado.historial);
    const minimo = Math.min.apply(null, IDS_INDICADORES.map(function (id) { return estado.indicadores[id]; }));
    const rescates = estado.rescates || 0;
    return config.finales.find(function (final) {
      const rescatesPermitidos = final.maxRescates === undefined || rescates <= final.maxRescates;
      return integridad >= final.minIntegridad && minimo >= final.minIndicador && rescatesPermitidos;
    });
  }

  return Object.freeze({
    crearEstado: crearEstado,
    comenzar: comenzar,
    iniciarActo: iniciarActo,
    casoActual: casoActual,
    elegirOpcion: elegirOpcion,
    resolverClasificacion: resolverClasificacion,
    reconocerEvento: reconocerEvento,
    avanzar: avanzar,
    reintentarActo: reintentarActo,
    aplicarEfectos: aplicarEfectos,
    indicadorEnCrisis: indicadorEnCrisis,
    progreso: progreso,
    indiceIntegridad: indiceIntegridad,
    reportePorUnidad: reportePorUnidad,
    calcularFinal: calcularFinal,
  });
})(JUEGO.config);
