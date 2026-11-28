/*
 * Motor del juego: funciones puras que reciben un estado y devuelven uno nuevo.
 * No toca el DOM; la interfaz (js/ui, js/app.js) solo lee el estado y llama a estas funciones.
 *
 * La oficina es abierta: todos los casos visibles están pendientes a la vez y el jugador decide
 * cuál atender. Fases:
 *   portada → intro → oficina ⇄ caso → retroalimentacion → oficina | cierre (de mes) | crisis | final
 *   oficina ⇄ confrontacion → retroalimentacion   (investigaciones ocultas)
 *   crisis → rescatar → oficina.
 * La partida termina cuando ya no quedan casos pendientes ni investigaciones en curso; las que nunca
 * se descubrieron cuentan como omitidas en el reporte.
 * Las monedas, las mejoras y los daños de cada oficina viven en js/economia.js, y las reglas de las
 * investigaciones (pistas, calificación) en js/investigacion.js.
 */
/* global JUEGO */
JUEGO.motor = (function (config, economia, investigacion, negociacion) {
  'use strict';

  const IDS_INDICADORES = config.indicadores.map(function (indicador) { return indicador.id; });
  const reglas = config.economia;
  const reglasInvestigacion = config.investigaciones;

  /**
   * @typedef {{ legalidad: number, reputacion: number, confianza: number, finanzas: number }} Indicadores
   * @typedef {{ casoId: string, unidad: string, calificacion: 'etica'|'parcial'|'riesgosa', omitida?: boolean }} Registro
   * @typedef {{ casos: object[], clientes: object[], investigaciones: object[] }} Contenido
   *   casos de la empresa (de los actos), reuniones con clientes e investigaciones ocultas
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
    const permitidas = Array.isArray(fase) ? fase : [fase];
    if (!permitidas.includes(estado.fase)) {
      throw new Error('Acción no válida en la fase "' + estado.fase + '" (se esperaba "' + permitidas.join('" o "') + '")');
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

  // ── Contenido ──────────────────────────────────────────────────────────────
  /** Junta los casos de todos los actos (en orden), las reuniones con clientes y las investigaciones. @returns {Contenido} */
  function crearContenido(actos, clientes, investigaciones) {
    return Object.freeze({
      casos: Object.freeze(actos.flatMap(function (acto) { return acto.casos; })),
      clientes: Object.freeze((clientes || []).slice()),
      investigaciones: Object.freeze((investigaciones || []).slice()),
    });
  }

  function buscarInvestigacion(contenido, id) {
    return contenido.investigaciones.find(function (i) { return i.id === id; }) || null;
  }

  function buscarCaso(contenido, id) {
    return contenido.casos.find(function (c) { return c.id === id; })
      || contenido.clientes.find(function (c) { return c.id === id; })
      || null;
  }

  function esVisible(caso, marcas) {
    return !caso.condicion || marcas.includes(caso.condicion.marca);
  }

  function esDeLaEmpresa(contenido, id) {
    return contenido.casos.some(function (c) { return c.id === id; });
  }

  // ── Estado y flujo ─────────────────────────────────────────────────────────
  function crearEstado() {
    return {
      fase: 'portada',
      indicadores: indicadoresIniciales(),
      marcas: [],
      historial: [],
      fundamentosVistos: [],
      resueltos: [],
      casoAbiertoId: null,
      ultimoResultado: null,
      rescates: 0,
      monedas: 0,
      oficinas: economia.oficinasIniciales(),
      clienteEnEspera: null,
      clientesAtendidos: [],
      resueltosDesdeCierre: 0,
      mes: 1,
      cierre: null,
      investigaciones: {}, // id → progreso (solo las descubiertas); ver js/investigacion.js
      confrontacion: null,
      negociacion: null, // reunión con un cliente en curso: { casoId, paso, transcripcion, respuesta }
      erroresNegociacion: {}, // casoId → argumentos fallidos (se recuerdan aunque se salga de la reunión)
    };
  }

  /** De la portada a la introducción, donde se presenta el modelo de decisión (ya queda en el expediente). */
  function comenzar(estado) {
    exigirFase(estado, 'portada');
    return Object.assign({}, estado, {
      fase: 'intro',
      fundamentosVistos: unirSinRepetir(estado.fundamentosVistos, config.fundamentosIniciales || []),
    });
  }

  /**
   * Casos que se pueden atender ahora: los visibles sin resolver (las consecuencias primero, luego
   * en el orden del contenido) y, al final, el cliente que espera en la sala de juntas.
   */
  function casosPendientes(estado, contenido) {
    const visibles = contenido.casos.filter(function (c) {
      return esVisible(c, estado.marcas) && !estado.resueltos.includes(c.id);
    });
    const eventos = visibles.filter(function (c) { return c.tipo === 'evento'; });
    const resto = visibles.filter(function (c) { return c.tipo !== 'evento'; });
    const cliente = estado.clienteEnEspera ? [buscarCaso(contenido, estado.clienteEnEspera)] : [];
    return eventos.concat(resto, cliente);
  }

  /** Investigaciones descubiertas que aún no se cierran. */
  function investigacionesEnCurso(estado, contenido) {
    return contenido.investigaciones.filter(function (i) {
      return investigacion.enCurso(investigacion.progresoDe(estado.investigaciones, i.id));
    });
  }

  /** Investigaciones que aún no se cierran (sin descubrir o en curso). */
  function investigacionesSinCerrar(estado, contenido) {
    return contenido.investigaciones.filter(function (i) {
      return !investigacion.progresoDe(estado.investigaciones, i.id).resultado;
    });
  }

  /** Cuántas investigaciones ya se cerraron (resueltas, fallidas o archivadas). */
  function investigacionesCerradas(estado, contenido) {
    return contenido.investigaciones.filter(function (i) {
      const progreso = investigacion.progresoDe(estado.investigaciones, i.id);
      return Boolean(progreso.resultado) && !progreso.omitida;
    }).length;
  }

  /**
   * Al terminar la partida, las investigaciones sin cerrar quedan como omitidas (las que nunca se
   * descubrieron y las que se dejaron a medias): el incidente siguió ocurriendo y cuenta como
   * riesgoso en el reporte de su unidad.
   */
  function cerrarOmitidas(estado, contenido) {
    const omitidas = contenido.investigaciones.filter(function (i) {
      return !investigacion.progresoDe(estado.investigaciones, i.id).resultado;
    });
    if (omitidas.length === 0) return estado;
    const progresos = Object.assign({}, estado.investigaciones);
    omitidas.forEach(function (i) {
      progresos[i.id] = Object.assign({}, investigacion.progresoDe(estado.investigaciones, i.id), { resultado: 'riesgosa', omitida: true });
    });
    return Object.assign({}, estado, {
      investigaciones: progresos,
      historial: estado.historial.concat(omitidas.map(function (i) {
        return { casoId: i.id, unidad: i.unidad, calificacion: 'riesgosa', omitida: true };
      })),
    });
  }

  /**
   * Regresa a explorar la oficina o, si ya no queda nada (ningún caso pendiente ni investigación sin
   * cerrar), termina la partida. Con investigaciones sin descubrir, la partida sigue hasta que la
   * persona jugadora decide terminar la jornada.
   */
  function aOficinaOFinal(estado, contenido) {
    const quedaAlgo = casosPendientes(estado, contenido).length > 0 || investigacionesSinCerrar(estado, contenido).length > 0;
    const siguiente = Object.assign({}, estado, {
      fase: quedaAlgo ? 'oficina' : 'final', casoAbiertoId: null, cierre: null, confrontacion: null, negociacion: null,
    });
    return quedaAlgo ? siguiente : cerrarOmitidas(siguiente, contenido);
  }

  /** La persona jugadora decide terminar la jornada: lo que no se cerró queda como omitido. */
  function terminarJornada(estado, contenido) {
    exigirFase(estado, 'oficina');
    return cerrarOmitidas(Object.assign({}, estado, { fase: 'final', casoAbiertoId: null, cierre: null }), contenido);
  }

  /** Desde la introducción o un cierre de mes, de vuelta a la oficina (el cierre puede provocar una crisis). */
  function entrarOficina(estado, contenido) {
    exigirFase(estado, ['intro', 'cierre']);
    if (estado.fase === 'cierre' && indicadorEnCrisis(estado.indicadores)) {
      return Object.assign({}, estado, { fase: 'crisis', cierre: null });
    }
    return aOficinaOFinal(estado, contenido);
  }

  function abrirCaso(estado, contenido, casoId) {
    exigirFase(estado, 'oficina');
    const pendiente = casosPendientes(estado, contenido).some(function (c) { return c.id === casoId; });
    if (!pendiente) throw new Error('El caso "' + casoId + '" no está pendiente');
    const esNegociacion = buscarCaso(contenido, casoId).tipo === 'negociacion';
    return Object.assign({}, estado, {
      fase: 'caso',
      casoAbiertoId: casoId,
      ultimoResultado: null,
      negociacion: esNegociacion ? { casoId: casoId, paso: 0, transcripcion: [], respuesta: null } : null,
    });
  }

  /** El caso abierto (también durante su retroalimentación). */
  function casoAbierto(estado, contenido) {
    return estado.casoAbiertoId ? buscarCaso(contenido, estado.casoAbiertoId) : null;
  }

  /** Cierra el caso sin resolverlo: sigue pendiente en su lugar de la oficina. */
  function volverOficina(estado) {
    exigirFase(estado, 'caso');
    return Object.assign({}, estado, { fase: 'oficina', casoAbiertoId: null, negociacion: null });
  }

  function exigirCasoAbierto(estado, caso) {
    exigirFase(estado, 'caso');
    if (caso.id !== estado.casoAbiertoId) throw new Error('"' + caso.id + '" no es el caso abierto');
  }

  /**
   * Registra el resultado de un caso y pasa a la retroalimentación: indicadores, historial, monedas
   * y, si la decisión fue riesgosa, un daño en la oficina donde ocurrió.
   */
  function registrarResultado(estado, caso, resultado, zona) {
    const historial = resultado.calificacion
      ? estado.historial.concat([{ casoId: caso.id, unidad: caso.unidad, calificacion: resultado.calificacion }])
      : estado.historial;
    const monedas = economia.recompensa(caso, resultado.calificacion);
    const oficinasDanadas = resultado.calificacion === 'riesgosa' && zona ? economia.danar(estado.oficinas, zona) : estado.oficinas;
    const esCliente = caso.canal === 'cliente';
    return Object.assign({}, estado, {
      fase: 'retroalimentacion',
      indicadores: aplicarEfectos(estado.indicadores, resultado.efectos),
      historial: historial,
      marcas: resultado.marca ? unirSinRepetir(estado.marcas, [resultado.marca]) : estado.marcas,
      fundamentosVistos: unirSinRepetir(estado.fundamentosVistos, resultado.fundamentos),
      resueltos: estado.resueltos.concat([caso.id]),
      monedas: estado.monedas + monedas,
      oficinas: oficinasDanadas,
      clienteEnEspera: esCliente ? null : estado.clienteEnEspera,
      clientesAtendidos: esCliente ? estado.clientesAtendidos.concat([caso.id]) : estado.clientesAtendidos,
      ultimoResultado: Object.assign({ casoId: caso.id, tipo: caso.tipo }, resultado.detalle, {
        monedas: monedas,
        dano: oficinasDanadas !== estado.oficinas ? zona : null,
      }),
    });
  }

  /** @param {string} [zona]  id de la oficina donde ocurrió el caso (se daña si la decisión es riesgosa) */
  function elegirOpcion(estado, caso, opcionId, zona) {
    exigirCasoAbierto(estado, caso);
    const opcion = caso.opciones.find(function (o) { return o.id === opcionId; });
    if (!opcion) throw new Error('Opción desconocida: ' + opcionId);
    return registrarResultado(estado, caso, {
      calificacion: opcion.calificacion,
      efectos: opcion.efectos,
      marca: opcion.marca,
      fundamentos: opcion.fundamentos,
      detalle: { opcionId: opcion.id, calificacion: opcion.calificacion, efectos: opcion.efectos },
    }, zona);
  }

  /** @param {Record<string, string>} respuestas  id del elemento → id de la categoría elegida */
  function resolverClasificacion(estado, caso, respuestas, zona) {
    exigirCasoAbierto(estado, caso);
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
    }, zona);
  }

  function reconocerEvento(estado, caso) {
    exigirCasoAbierto(estado, caso);
    return registrarResultado(estado, caso, {
      calificacion: null,
      efectos: caso.efectos,
      fundamentos: caso.fundamentos,
      detalle: { efectos: caso.efectos },
    }, null);
  }

  // ── Reuniones con clientes (negociación) ───────────────────────────────────
  function exigirNegociacion(estado, contenido) {
    exigirFase(estado, 'caso');
    const caso = casoAbierto(estado, contenido);
    if (!caso || caso.tipo !== 'negociacion' || !estado.negociacion) throw new Error('No hay ninguna reunión con un cliente en curso');
    return caso;
  }

  /** Cierra la reunión con el cliente y pasa a la retroalimentación. */
  function cerrarNegociacion(estado, caso, cierre, zona) {
    const errores = estado.erroresNegociacion[caso.id] || 0;
    const calificacion = negociacion.calificar(errores, cierre);
    const resultado = caso.resultados[calificacion];
    const motivo = cierre.acepto ? 'acepto' : (cierre.abandono ? 'abandono' : 'acuerdo');
    const siguiente = registrarResultado(Object.assign({}, estado, { negociacion: null }), caso, {
      calificacion: calificacion,
      efectos: resultado.efectos,
      fundamentos: negociacion.fundamentosDe(caso, calificacion),
      detalle: { calificacion: calificacion, efectos: resultado.efectos, motivo: motivo, errores: errores },
    }, zona);
    return Object.assign({}, siguiente, { negociacion: null });
  }

  /**
   * Responde a la petición en curso del cliente con un fundamento. Si la responde, sigue la siguiente
   * (al responderlas todas, se cierra el acuerdo); si no, cuenta como argumento fallido.
   * @param {string} [zona]  oficina donde ocurre la reunión (se daña si se acepta lo que pide el cliente)
   */
  function argumentar(estado, contenido, fundamentoId, zona) {
    const caso = exigirNegociacion(estado, contenido);
    const n = estado.negociacion;
    if (!negociacion.argumentos(caso, estado.fundamentosVistos).includes(fundamentoId)) {
      throw new Error('El fundamento "' + fundamentoId + '" no está disponible en esta reunión');
    }
    if (!negociacion.convence(caso, n.paso, fundamentoId)) {
      const errores = (estado.erroresNegociacion[caso.id] || 0) + 1;
      const erroresNegociacion = Object.assign({}, estado.erroresNegociacion);
      erroresNegociacion[caso.id] = errores;
      const conError = Object.assign({}, estado, {
        erroresNegociacion: erroresNegociacion,
        negociacion: Object.assign({}, n, { respuesta: { tipo: 'error', fundamentoId: fundamentoId } }),
      });
      return negociacion.agotaErrores(errores) ? cerrarNegociacion(conError, caso, { abandono: true }, zona) : conError;
    }
    const paso = n.paso + 1;
    const siguiente = Object.assign({}, estado, {
      negociacion: Object.assign({}, n, {
        paso: paso,
        transcripcion: n.transcripcion.concat([{ paso: n.paso, fundamentoId: fundamentoId }]),
        respuesta: { tipo: 'acierto', fundamentoId: fundamentoId },
      }),
    });
    return paso < caso.peticiones.length ? siguiente : cerrarNegociacion(siguiente, caso, {}, zona);
  }

  /** Acepta todo lo que pide el cliente: hay contrato, pero es la opción riesgosa. */
  function aceptarPeticiones(estado, contenido, zona) {
    return cerrarNegociacion(estado, exigirNegociacion(estado, contenido), { acepto: true }, zona);
  }

  function indicadorEnCrisis(indicadores) {
    return IDS_INDICADORES.find(function (id) { return indicadores[id] <= config.minimo; }) || null;
  }

  /**
   * Cada `casosPorCliente` asuntos cerrados (casos de la empresa e investigaciones) llega un cliente,
   * del nivel que permite el prestigio de la oficina.
   */
  function llegaCliente(estado, contenido) {
    if (estado.clienteEnEspera) return estado;
    const resueltosDeLaEmpresa = estado.resueltos.filter(function (id) { return esDeLaEmpresa(contenido, id); }).length;
    const cerrados = resueltosDeLaEmpresa + investigacionesCerradas(estado, contenido);
    if (cerrados < (estado.clientesAtendidos.length + 1) * reglas.casosPorCliente) return estado;
    const cliente = economia.elegirCliente(contenido.clientes, economia.nivelClientes(estado.oficinas), estado.clientesAtendidos);
    return cliente ? Object.assign({}, estado, { clienteEnEspera: cliente.id }) : estado;
  }

  /** Cierre de mes: la confianza de las personas usuarias genera (o resta) ingresos. */
  function cerrarMes(estado) {
    const ingresos = config.ingresosPorConfianza;
    const ajuste = { finanzas: Math.round((estado.indicadores.confianza - ingresos.referencia) / ingresos.divisor) };
    return Object.assign({}, estado, {
      fase: 'cierre',
      indicadores: aplicarEfectos(estado.indicadores, ajuste),
      cierre: { mes: estado.mes, ajuste: ajuste },
      mes: estado.mes + 1,
      resueltosDesdeCierre: 0,
    });
  }

  /** Después de la retroalimentación: crisis, cierre de mes, final o de vuelta a la oficina. */
  function avanzar(estado, contenido) {
    exigirFase(estado, 'retroalimentacion');
    const siguiente = Object.assign({}, estado, { casoAbiertoId: null, resueltosDesdeCierre: estado.resueltosDesdeCierre + 1 });
    if (indicadorEnCrisis(siguiente.indicadores)) return Object.assign({}, siguiente, { fase: 'crisis' });
    const conCliente = llegaCliente(siguiente, contenido);
    if (conCliente.resueltosDesdeCierre >= reglas.casosPorCierre) return cerrarMes(conCliente);
    return aOficinaOFinal(conCliente, contenido);
  }

  /**
   * Tras una crisis, un fondo de rescate sube al umbral los indicadores bajos y la partida sigue.
   * Las decisiones tomadas se conservan; el rescate queda registrado en el reporte final.
   */
  function rescatar(estado, contenido) {
    exigirFase(estado, 'crisis');
    const indicadores = Object.fromEntries(Object.entries(estado.indicadores).map(function (par) {
      return [par[0], Math.max(par[1], config.umbralRescate)];
    }));
    return aOficinaOFinal(Object.assign({}, estado, { indicadores: indicadores, rescates: (estado.rescates || 0) + 1 }), contenido);
  }

  // ── Investigaciones ocultas ────────────────────────────────────────────────
  function exigirInvestigacion(contenido, id) {
    const encontrada = buscarInvestigacion(contenido, id);
    if (!encontrada) throw new Error('Investigación desconocida: ' + id);
    return encontrada;
  }

  function exigirEnCurso(estado, inv) {
    if (!investigacion.enCurso(investigacion.progresoDe(estado.investigaciones, inv.id))) {
      throw new Error('La investigación "' + inv.id + '" no está en curso');
    }
  }

  /** Copia los progresos con los cambios de una investigación. */
  function conProgreso(estado, id, cambios) {
    const progresos = Object.assign({}, estado.investigaciones);
    progresos[id] = Object.assign({}, investigacion.progresoDe(estado.investigaciones, id), cambios);
    return progresos;
  }

  /**
   * Anota en la libreta las pistas encontradas al revisar algo o hablar con alguien (incluidas las
   * invasivas, si la persona jugadora decidió revisarlas). Solo se aceptan pistas disponibles ahora.
   * @param {string[]} pistaIds
   */
  function recogerPistas(estado, contenido, pistaIds) {
    exigirFase(estado, 'oficina');
    return pistaIds.reduce(function (actual, pistaId) {
      const inv = contenido.investigaciones.find(function (i) { return investigacion.buscarPista(i, pistaId); });
      if (!inv) throw new Error('Pista desconocida: ' + pistaId);
      const pista = investigacion.buscarPista(inv, pistaId);
      const disponible = investigacion.pistasDisponibles([inv], actual.investigaciones, pista.donde)
        .some(function (d) { return d.pista.id === pistaId; });
      if (!disponible) throw new Error('La pista "' + pistaId + '" no está disponible');
      const progreso = investigacion.progresoDe(actual.investigaciones, inv.id);
      return Object.assign({}, actual, { investigaciones: conProgreso(actual, inv.id, { pistas: progreso.pistas.concat([pistaId]) }) });
    }, estado);
  }

  /**
   * Cierra una investigación y pasa a la retroalimentación: calificación, indicadores, monedas,
   * fundamentos y, si salió mal, un daño en la oficina donde ocurrió.
   * @param {{ resuelta: boolean, aceptoPropuesta?: boolean, motivo?: 'fallida'|'archivada' }} cierre
   */
  function cerrarInvestigacion(estado, inv, cierre) {
    const progreso = investigacion.progresoDe(estado.investigaciones, inv.id);
    const calificacion = investigacion.calificar(inv, progreso, cierre);
    const efectos = reglasInvestigacion.efectos[calificacion];
    const monedas = reglasInvestigacion.monedas[calificacion];
    const oficinas = calificacion === 'riesgosa' ? economia.danar(estado.oficinas, inv.zona) : estado.oficinas;
    // Si salió mal, deja su huella: la marca activa después una consecuencia (un evento en la oficina).
    const marcas = calificacion === 'riesgosa' && inv.marca ? unirSinRepetir(estado.marcas, [inv.marca]) : estado.marcas;
    return Object.assign({}, estado, {
      fase: 'retroalimentacion',
      marcas: marcas,
      indicadores: aplicarEfectos(estado.indicadores, efectos),
      historial: estado.historial.concat([{ casoId: inv.id, unidad: inv.unidad, calificacion: calificacion }]),
      fundamentosVistos: unirSinRepetir(estado.fundamentosVistos, investigacion.fundamentosDe(inv, progreso)),
      monedas: estado.monedas + monedas,
      oficinas: oficinas,
      investigaciones: conProgreso(estado, inv.id, { resultado: calificacion }),
      confrontacion: null,
      casoAbiertoId: null,
      ultimoResultado: {
        tipo: 'investigacion',
        investigacionId: inv.id,
        calificacion: calificacion,
        efectos: efectos,
        monedas: monedas,
        dano: oficinas !== estado.oficinas ? inv.zona : null,
        motivos: investigacion.motivos(inv, progreso, cierre),
      },
    });
  }

  /**
   * Plantea lo descubierto a alguien de la empresa. Si es la persona responsable empieza la
   * confrontación; si no, es una acusación sin pruebas: queda registrada y resta de inmediato.
   */
  function confrontar(estado, contenido, investigacionId, personaId) {
    exigirFase(estado, 'oficina');
    const inv = exigirInvestigacion(contenido, investigacionId);
    exigirEnCurso(estado, inv);
    if (personaId === inv.culpable) {
      return Object.assign({}, estado, {
        fase: 'confrontacion',
        confrontacion: { investigacionId: inv.id, paso: 0, transcripcion: [], respuesta: null, propuesta: false },
      });
    }
    const progreso = investigacion.progresoDe(estado.investigaciones, inv.id);
    if (progreso.acusaciones.includes(personaId)) return estado; // ya se le acusó: no se castiga dos veces
    return Object.assign({}, estado, {
      indicadores: aplicarEfectos(estado.indicadores, reglasInvestigacion.efectosAcusacionFalsa),
      investigaciones: conProgreso(estado, inv.id, { acusaciones: progreso.acusaciones.concat([personaId]) }),
    });
  }

  /** La investigación de la confrontación en curso. */
  function investigacionConfrontada(estado, contenido) {
    return estado.confrontacion ? buscarInvestigacion(contenido, estado.confrontacion.investigacionId) : null;
  }

  /** Respuesta a una prueba equivocada (o invasiva); con demasiados errores, la confrontación fracasa. */
  function fallarPrueba(estado, inv, pista) {
    const progreso = investigacion.progresoDe(estado.investigaciones, inv.id);
    const errores = progreso.errores + 1;
    const siguiente = Object.assign({}, estado, {
      investigaciones: conProgreso(estado, inv.id, { errores: errores }),
      confrontacion: Object.assign({}, estado.confrontacion, {
        respuesta: { tipo: pista.invasiva ? 'invasiva' : 'error', pistaId: pista.id },
      }),
    });
    return investigacion.agotaErrores(errores) ? cerrarInvestigacion(siguiente, inv, { resuelta: false, motivo: 'fallida' }) : siguiente;
  }

  /**
   * Presenta una pista de la libreta contra lo que dice la persona confrontada. Si la desmiente,
   * pasa a la siguiente afirmación; al desmentirlas todas llega su propuesta (o se cierra el caso).
   */
  function presentarEvidencia(estado, contenido, pistaId) {
    exigirFase(estado, 'confrontacion');
    const inv = investigacionConfrontada(estado, contenido);
    const c = estado.confrontacion;
    if (c.propuesta) throw new Error('Primero responde a la propuesta');
    if (!investigacion.progresoDe(estado.investigaciones, inv.id).pistas.includes(pistaId)) {
      throw new Error('La pista "' + pistaId + '" no está en tu libreta');
    }
    const afirmaciones = inv.confrontacion.afirmaciones;
    if (!investigacion.refuta(inv, afirmaciones[c.paso], pistaId)) {
      return fallarPrueba(estado, inv, investigacion.buscarPista(inv, pistaId));
    }
    const paso = c.paso + 1;
    const confrontacion = Object.assign({}, c, {
      paso: paso,
      transcripcion: c.transcripcion.concat([{ paso: c.paso, pistaId: pistaId }]),
      respuesta: { tipo: 'acierto', pistaId: pistaId },
      propuesta: paso === afirmaciones.length && Boolean(inv.propuesta),
    });
    const siguiente = Object.assign({}, estado, { confrontacion: confrontacion });
    if (paso < afirmaciones.length || confrontacion.propuesta) return siguiente;
    return cerrarInvestigacion(siguiente, inv, { resuelta: true });
  }

  /** Acepta o rechaza lo que propone la persona descubierta; con eso se cierra la investigación. */
  function responderPropuesta(estado, contenido, acepta) {
    exigirFase(estado, 'confrontacion');
    if (!estado.confrontacion.propuesta) throw new Error('No hay ninguna propuesta pendiente');
    return cerrarInvestigacion(estado, investigacionConfrontada(estado, contenido), { resuelta: true, aceptoPropuesta: Boolean(acepta) });
  }

  /** Se retira para buscar más pruebas: la investigación sigue en curso y los errores se conservan. */
  function retirarse(estado) {
    exigirFase(estado, 'confrontacion');
    if (estado.confrontacion.propuesta) throw new Error('Primero responde a la propuesta');
    return Object.assign({}, estado, { fase: 'oficina', confrontacion: null });
  }

  /** Deja una investigación sin resolver: el incidente queda impune. */
  function archivarInvestigacion(estado, contenido, investigacionId) {
    exigirFase(estado, 'oficina');
    const inv = exigirInvestigacion(contenido, investigacionId);
    exigirEnCurso(estado, inv);
    return cerrarInvestigacion(estado, inv, { resuelta: false, motivo: 'archivada' });
  }

  // ── Mejoras de las oficinas ────────────────────────────────────────────────
  function cobrar(estado, costo) {
    if (estado.monedas < costo) throw new Error('No tienes monedas suficientes (necesitas ' + costo + ')');
    return estado.monedas - costo;
  }

  function comprarMejora(estado, zona) {
    exigirFase(estado, 'oficina');
    const costo = economia.costoMejora(estado.oficinas, zona);
    const oficinas = economia.mejorar(estado.oficinas, zona); // valida el nivel máximo
    return Object.assign({}, estado, { monedas: cobrar(estado, costo), oficinas: oficinas });
  }

  function repararOficina(estado, zona) {
    exigirFase(estado, 'oficina');
    const oficinas = economia.reparar(estado.oficinas, zona); // valida que tenga daños
    return Object.assign({}, estado, { monedas: cobrar(estado, reglas.costoReparacion), oficinas: oficinas });
  }

  // ── Resultados ─────────────────────────────────────────────────────────────
  /** Asuntos de la empresa (casos visibles o ya atendidos, e investigaciones) y cuántos se han cerrado. */
  function progreso(estado, contenido) {
    const visibles = contenido.casos.filter(function (c) {
      return esVisible(c, estado.marcas) || estado.resueltos.includes(c.id);
    });
    return {
      resueltos: visibles.filter(function (c) { return estado.resueltos.includes(c.id); }).length + investigacionesCerradas(estado, contenido),
      total: visibles.length + contenido.investigaciones.length,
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
    crearContenido: crearContenido,
    buscarCaso: buscarCaso,
    crearEstado: crearEstado,
    comenzar: comenzar,
    entrarOficina: entrarOficina,
    casosPendientes: casosPendientes,
    abrirCaso: abrirCaso,
    casoAbierto: casoAbierto,
    volverOficina: volverOficina,
    elegirOpcion: elegirOpcion,
    resolverClasificacion: resolverClasificacion,
    reconocerEvento: reconocerEvento,
    avanzar: avanzar,
    rescatar: rescatar,
    comprarMejora: comprarMejora,
    repararOficina: repararOficina,
    aplicarEfectos: aplicarEfectos,
    indicadorEnCrisis: indicadorEnCrisis,
    progreso: progreso,
    indiceIntegridad: indiceIntegridad,
    reportePorUnidad: reportePorUnidad,
    calcularFinal: calcularFinal,
    buscarInvestigacion: buscarInvestigacion,
    investigacionesEnCurso: investigacionesEnCurso,
    investigacionConfrontada: investigacionConfrontada,
    recogerPistas: recogerPistas,
    confrontar: confrontar,
    presentarEvidencia: presentarEvidencia,
    responderPropuesta: responderPropuesta,
    retirarse: retirarse,
    archivarInvestigacion: archivarInvestigacion,
    terminarJornada: terminarJornada,
    argumentar: argumentar,
    aceptarPeticiones: aceptarPeticiones,
  });
})(JUEGO.config, JUEGO.economia, JUEGO.investigacion, JUEGO.negociacion);
