/*
 * Controlador: guarda el estado actual, traduce las acciones en llamadas al motor y decide qué se ve:
 * la oficina 2D abierta (la persona jugadora explora y elige qué atender) o el panel con la pantalla
 * de cada fase. También conecta la computadora (indicadores y tienda de mejoras), la agenda accesible
 * y las investigaciones ocultas (revisar objetos, hablar con la gente, la libreta y la confrontación).
 */
/* global JUEGO */
(function (JUEGO) {
  'use strict';

  const { config, motor, actos, clientes, investigaciones, investigacion, ui, pantallas, fundamentos, oficina, zonas } = JUEGO;
  const contenido = motor.crearContenido(actos, clientes, investigaciones);
  const juego = Object.freeze({ actos: actos, contenido: contenido }); // lo que reciben las pantallas
  const porId = function (id) { return document.getElementById(id); };
  const elementos = {
    principal: porId('principal'),
    escenario: porId('escenario'),
    rotuloZona: porId('rotulo-zona'),
    controles: document.querySelector('.controles'),
    vistaMundo: porId('vista-mundo'),
    lienzo: porId('lienzo'),
    mensajeMundo: porId('mensaje-mundo'),
    panel: porId('panel'),
    anuncio: porId('anuncio'),
    contador: porId('contador-expediente'),
    listaExpediente: porId('lista-expediente'),
    listaPendientes: porId('lista-pendientes'),
    dialogoAgenda: porId('dialogo-agenda'),
  };

  const DURACION_MENSAJE_MS = 8000;
  const DURACION_ROTULO_MS = 2400; // igual que la animación .rotulo-zona de css/mundo.css
  const MAXIMO_PENDIENTES_ANUNCIADOS = 3; // con más, se anuncia el total en lugar de cada uno

  let estado = motor.crearEstado();
  let pendientesAnunciados = new Set();
  let tentacionesDejadas = new Set(); // lo privado que se decidió no revisar: no se vuelve a ofrecer primero
  let temporizadorMensaje = 0;
  let temporizadorRotulo = 0;

  const mundo = JUEGO.mundo.crear(elementos.lienzo, {
    alInteractuar: abrirCaso,
    alCercania: alCambiarCercania,
    alMensaje: mostrarMensajeMundo,
    alAccion: function (accion) {
      if (accion === 'expediente') abrirDialogo('dialogo-expediente');
      if (accion === 'indicadores') abrirDialogo('dialogo-computadora');
      if (accion === 'terminar') abrirDialogo('dialogo-terminar');
    },
    alError: mostrarError,
    alNuevaZona: mostrarRotuloZona,
    alExaminar: examinar,
  });

  const computadora = JUEGO.computadora.crear(
    { tablero: porId('tablero'), resumen: porId('computadora-resumen'), oficinas: porId('computadora-oficinas') },
    { mejorar: comprar(motor.comprarMejora, 'Mejoraste'), reparar: comprar(motor.repararOficina, 'Reparaste') }
  );

  const libreta = JUEGO.libreta.crear({
    dialogo: porId('dialogo-examinar'),
    titulo: porId('titulo-examinar'),
    cuerpo: porId('examinar-cuerpo'),
    acciones: porId('examinar-acciones'),
    lista: porId('lista-libreta'),
    contador: porId('contador-libreta'),
  });

  function anunciar(texto) {
    elementos.anuncio.textContent = '';
    window.setTimeout(function () { elementos.anuncio.textContent = texto; }, 50);
  }

  function mostrarError(error) {
    console.error('[Oficial de Cumplimiento]', error);
    mundo.fijarActivo(false);
    elementos.escenario.classList.add('escenario--con-panel');
    elementos.panel.hidden = false;
    elementos.panel.replaceChildren(ui.el('section', { clase: 'pantalla pantalla--error' }, [
      ui.el('h1', { clase: 'pantalla__titulo', texto: 'Algo salió mal', atributos: { tabindex: '-1' } }),
      ui.el('p', { texto: 'Ocurrió un error inesperado en el juego. Puedes reiniciar la partida; si el problema continúa, avisa al equipo desarrollador.' }),
      ui.boton('Reiniciar', function () { window.location.reload(); }, 'primario'),
    ]));
  }

  // ── Transiciones ───────────────────────────────────────────────────────────
  /* Tras cambiar de pantalla se ignoran los clics por un instante: un doble clic en una opción
     no debe caer en el botón "Continuar" de la pantalla siguiente y saltarse la retroalimentación. */
  const PAUSA_ENTRE_TRANSICIONES_MS = 400;
  let bloqueadoHasta = 0;

  function pintarSeguro() {
    try {
      pintar();
    } catch (error) {
      mostrarError(error);
    }
  }

  /** Ejecuta una transición del motor y vuelve a pintar; atrapa cualquier error. */
  function transicion(funcion) {
    return function () {
      const ahora = Date.now();
      if (ahora < bloqueadoHasta) return;
      bloqueadoHasta = ahora + PAUSA_ENTRE_TRANSICIONES_MS;
      try {
        estado = funcion.apply(null, arguments);
        pintar();
      } catch (error) {
        mostrarError(error);
      }
    };
  }

  /** Oficina donde ocurre el caso abierto: ahí queda la huella si la decisión es riesgosa. */
  function zonaDelCasoAbierto() {
    return zonas.zonaDeDestino(oficina.destinoDeCaso(motor.casoAbierto(estado, contenido)));
  }

  const acciones = {
    comenzar: transicion(function () { return motor.comenzar(estado); }),
    entrarOficina: transicion(function () { return motor.entrarOficina(estado, contenido); }),
    elegir: transicion(function (opcionId) {
      return motor.elegirOpcion(estado, motor.casoAbierto(estado, contenido), opcionId, zonaDelCasoAbierto());
    }),
    dictaminar: transicion(function (respuestas) {
      return motor.resolverClasificacion(estado, motor.casoAbierto(estado, contenido), respuestas, zonaDelCasoAbierto());
    }),
    reconocer: transicion(function () { return motor.reconocerEvento(estado, motor.casoAbierto(estado, contenido)); }),
    avanzar: transicion(function () { return motor.avanzar(estado, contenido); }),
    rescatar: transicion(function () { return motor.rescatar(estado, contenido); }),
    reiniciar: transicion(function () {
      mundo.reiniciar();
      computadora.reiniciar();
      pendientesAnunciados = new Set();
      tentacionesDejadas = new Set();
      return motor.crearEstado();
    }),
    volverOficina: transicion(function () { return motor.volverOficina(estado); }),
    presentar: transicion(function (pistaId) { return motor.presentarEvidencia(estado, contenido, pistaId); }),
    responderPropuesta: transicion(function (acepta) { return motor.responderPropuesta(estado, contenido, acepta); }),
    retirarse: transicion(function () { return motor.retirarse(estado); }),
    argumentar: transicion(function (fundamentoId) { return motor.argumentar(estado, contenido, fundamentoId, zonaDelCasoAbierto()); }),
    aceptarPeticiones: transicion(function () { return motor.aceptarPeticiones(estado, contenido, zonaDelCasoAbierto()); }),
    terminarJornada: transicion(function () { return motor.terminarJornada(estado, contenido); }),
    comoJugar: function () { abrirDialogo('dialogo-como-jugar'); },
    abrirExpediente: function () { abrirDialogo('dialogo-expediente'); },
    abrirComputadora: function () { abrirDialogo('dialogo-computadora'); },
  };

  // ── Investigaciones ocultas ────────────────────────────────────────────────
  function personaDeLaEmpresa(id) {
    return oficina.PERSONAS.find(function (p) { return p.id === id; }) || null;
  }

  function nombreDeObjeto(id) {
    const objeto = oficina.OBJETOS.find(function (o) { return o.id === id; });
    return (objeto && objeto.nombre) || 'Revisas con calma';
  }

  /** Anota pistas en la libreta sin salir de la oficina: la vista se actualiza en su lugar. */
  function anotar(pistaIds) {
    estado = motor.recogerPistas(estado, contenido, pistaIds);
    libreta.actualizarContador(estado);
    mundo.fijarPistas(investigacion.objetosConPistas(contenido.investigaciones, estado.investigaciones));
    anunciar(pistaIds.length === 1 ? 'Anotaste una pista en tu libreta.' : 'Anotaste ' + pistaIds.length + ' pistas en tu libreta.');
  }

  /**
   * Lo que hay en un lugar: las pistas se anotan solas; lo privado a la vista se puede revisar o no;
   * con alguien de la empresa, se le puede plantear lo que se investiga. Devuelve false si no hay nada.
   * @param {{ objetoId?: string, texto: string }} cosa  lo que se revisó (de js/ui/mundo.js)
   * @param {Array<{investigacion: object, pista: object}>} previas  pistas recién anotadas que también se muestran
   */
  function mostrarLugar(cosa, persona, lugar, previas) {
    const disponibles = investigacion.pistasDisponibles(contenido.investigaciones, estado.investigaciones, lugar);
    const nuevas = disponibles.filter(function (d) { return !d.pista.invasiva; });
    const tentaciones = disponibles.filter(function (d) { return d.pista.invasiva; });
    const invasiva = tentaciones.find(function (d) { return !tentacionesDejadas.has(d.pista.id); }) || tentaciones[0] || null;
    if (nuevas.length > 0) anotar(nuevas.map(function (d) { return d.pista.id; }));
    const hallazgos = previas.concat(nuevas);
    const confrontables = persona ? motor.investigacionesEnCurso(estado, contenido) : [];
    if (hallazgos.length === 0 && !invasiva && confrontables.length === 0) return false;
    libreta.mostrarExamen({
      titulo: persona ? persona.nombre : nombreDeObjeto(cosa.objetoId),
      saludo: cosa.texto,
      hallazgos: hallazgos,
      invasiva: invasiva,
      confrontables: confrontables,
      nombre: persona ? persona.nombre.split(' ')[0] : null,
    }, {
      dejar: function (pistaId) { tentacionesDejadas.add(pistaId); },
      revisar: function (pistaId) {
        const revisada = disponibles.find(function (d) { return d.pista.id === pistaId; });
        try {
          anotar([pistaId]);
          mostrarLugar(cosa, persona, lugar, [revisada]);
        } catch (error) {
          libreta.cerrar();
          mostrarError(error);
        }
      },
      confrontar: function (investigacionId) {
        libreta.cerrar();
        confrontarA(investigacionId, persona);
      },
    });
    return true;
  }

  /** El mundo avisa que se revisó un objeto o se habló con alguien sin caso pendiente. */
  function examinar(cosa) {
    if (estado.fase !== 'oficina') return false;
    const persona = cosa.personaId ? personaDeLaEmpresa(cosa.personaId) : null;
    const lugar = cosa.objetoId ? { objeto: cosa.objetoId } : (persona ? { persona: persona.id } : null);
    if (!lugar) return false;
    try {
      return mostrarLugar(cosa, persona, lugar, []);
    } catch (error) {
      mostrarError(error);
      return true;
    }
  }

  /**
   * Plantea una investigación a alguien. Si es la persona responsable, empieza la confrontación;
   * si no, responde con su coartada y la acusación sin pruebas cuesta (lo decide el motor).
   */
  function confrontarA(investigacionId, persona) {
    const antes = estado;
    try {
      estado = motor.confrontar(estado, contenido, investigacionId, persona.id);
      pintar();
    } catch (error) {
      mostrarError(error);
      return;
    }
    if (estado.fase !== 'oficina') return;
    const inv = motor.buscarInvestigacion(contenido, investigacionId);
    const nota = antes === estado
      ? 'Ya se lo habías planteado antes.'
      : 'Acusaste sin pruebas: la reputación y la confianza lo resienten.';
    libreta.mostrarAviso(persona.nombre, [investigacion.coartada(inv, persona.id), nota]);
  }

  /** La libreta se puede abrir en cualquier momento, pero solo se archiva desde la oficina. */
  function pintarLibreta() {
    const alArchivar = estado.fase !== 'oficina' ? null : function (investigacionId) {
      if (estado.fase !== 'oficina') return;
      document.getElementById('dialogo-libreta').close();
      transicion(function () { return motor.archivarInvestigacion(estado, contenido, investigacionId); })();
    };
    libreta.pintarLista(estado, contenido, alArchivar);
  }

  // ── Oficina 2D ─────────────────────────────────────────────────────────────
  /** La persona jugadora interactuó con algo pendiente (o lo eligió en la agenda): se abre su caso. */
  function abrirCaso(casoId) {
    if (estado.fase !== 'oficina') return;
    elementos.controles.hidden = true; // ya sabe moverse: la ayuda deja de tapar la oficina (sigue en "Cómo jugar")
    transicion(function () { return motor.abrirCaso(estado, contenido, casoId); })();
  }

  function alCambiarCercania(casoId) {
    if (!casoId || estado.fase !== 'oficina') return;
    const caso = motor.buscarCaso(contenido, casoId);
    anunciar(oficina.destinoDeCaso(caso).verbo + ': pulsa E o Enter.');
  }

  /**
   * Casos activos en la oficina: el primero pendiente de cada lugar (tu computadora, el teléfono, la
   * sala de juntas, cada persona…). Al resolverlo aparece el siguiente de ese lugar.
   */
  function casosActivos() {
    const lugares = new Set();
    return motor.casosPendientes(estado, contenido).filter(function (caso) {
      const lugar = oficina.destinoDeCaso(caso).lugar;
      if (lugares.has(lugar)) return false;
      lugares.add(lugar);
      return true;
    });
  }

  /** Lo que el mundo necesita de cada caso activo: dónde ocurre y, si es un cliente, cómo se ve. */
  function pendientesParaElMundo() {
    return casosActivos().map(function (caso) {
      return {
        casoId: caso.id,
        destino: oficina.destinoDeCaso(caso),
        nombre: caso.remitente.split(',')[0],
        apariencia: caso.cliente ? caso.cliente.apariencia : null,
      };
    });
  }

  /** La luz cambia de la mañana al atardecer conforme se atienden los casos. */
  function momentoDelDia() {
    const p = motor.progreso(estado, contenido);
    return Math.min(3, Math.floor((p.resueltos / Math.max(1, p.total)) * 4));
  }

  function mostrarRotuloZona(nombre) {
    window.clearTimeout(temporizadorRotulo);
    elementos.rotuloZona.hidden = true;
    void elementos.rotuloZona.offsetWidth; // reinicia la animación si ya se estaba mostrando
    elementos.rotuloZona.textContent = nombre;
    elementos.rotuloZona.hidden = false;
    temporizadorRotulo = window.setTimeout(function () { elementos.rotuloZona.hidden = true; }, DURACION_ROTULO_MS);
  }

  function ocultarMensajeMundo() {
    window.clearTimeout(temporizadorMensaje);
    elementos.mensajeMundo.hidden = true;
  }

  /** Cuadro de diálogo sobre la oficina para lo que dicen las personas y los objetos. */
  function mostrarMensajeMundo(mensaje) {
    if (!mensaje) {
      ocultarMensajeMundo();
      return;
    }
    window.clearTimeout(temporizadorMensaje);
    const partes = mensaje.titulo ? [ui.el('strong', { texto: mensaje.titulo }), ' ' + mensaje.texto] : [mensaje.texto];
    elementos.mensajeMundo.replaceChildren.apply(elementos.mensajeMundo, partes);
    elementos.mensajeMundo.hidden = false;
    anunciar((mensaje.titulo ? mensaje.titulo + ': ' : '') + mensaje.texto);
    temporizadorMensaje = window.setTimeout(ocultarMensajeMundo, DURACION_MENSAJE_MS);
  }

  function pintarExploracion() {
    elementos.panel.hidden = true;
    elementos.panel.replaceChildren();
    elementos.escenario.classList.remove('escenario--con-panel');
    elementos.vistaMundo.inert = false;
    mundo.fijarActivo(true);
    window.scrollTo(0, 0);
    elementos.principal.focus({ preventScroll: true });
  }

  function pintarPanel() {
    mundo.fijarActivo(false);
    ocultarMensajeMundo();
    elementos.escenario.classList.add('escenario--con-panel');
    elementos.vistaMundo.inert = true;
    elementos.rotuloZona.hidden = true;
    elementos.panel.hidden = false;
    elementos.panel.replaceChildren(pantallas[estado.fase](estado, juego, acciones));
    elementos.panel.scrollTop = 0;
    window.scrollTo(0, 0);
    const titulo = elementos.panel.querySelector('.pantalla__titulo');
    if (titulo) titulo.focus({ preventScroll: true });
  }

  // ── Anuncios para lectores de pantalla ─────────────────────────────────────
  /** Describe los cambios de indicadores en texto, p. ej. "Finanzas -10, Reputación +6". */
  function describirEfectos(efectos) {
    return config.indicadores
      .filter(function (i) { return efectos && efectos[i.id]; })
      .map(function (i) { return i.nombre + ' ' + ui.formatoEfecto(efectos[i.id]); })
      .join(', ');
  }

  /** Lo nuevo en la oficina se anuncia (sin decir qué hacer) para quien no ve el lienzo. */
  function anunciarPendientes() {
    const pendientes = casosActivos();
    const nuevos = pendientes.filter(function (c) { return !pendientesAnunciados.has(c.id); });
    pendientes.forEach(function (c) { pendientesAnunciados.add(c.id); });
    if (nuevos.length === 0) return;
    if (nuevos.length > MAXIMO_PENDIENTES_ANUNCIADOS) {
      anunciar('Hay ' + pendientes.length + ' asuntos pendientes en la oficina. Recórrela para descubrirlos o usa la agenda del pie de página.');
      return;
    }
    anunciar(nuevos.map(function (c) { return oficina.destinoDeCaso(c).instruccion; }).join(' '));
  }

  /** En la confrontación: lo que acaba de responder la persona y su siguiente excusa (o su propuesta). */
  function anunciarConfrontacion() {
    const c = estado.confrontacion;
    const inv = motor.investigacionConfrontada(estado, contenido);
    const afirmaciones = inv.confrontacion.afirmaciones;
    if (c.propuesta) {
      anunciar(afirmaciones[afirmaciones.length - 1].concede + ' ' + inv.propuesta.texto);
      return;
    }
    let antes = inv.confrontacion.apertura;
    if (c.respuesta && c.respuesta.tipo === 'acierto') antes = afirmaciones[c.paso - 1].concede;
    else if (c.respuesta) antes = config.investigaciones.respuestas[c.respuesta.tipo];
    anunciar(antes + ' ' + afirmaciones[c.paso].dice);
  }

  const MODO_DEL_SELLO = { clasificacion: 'dictamen', investigacion: 'investigacion', negociacion: 'negociacion' };

  /** En una reunión con cliente: lo que respondió y lo que pide ahora. */
  function anunciarNegociacion() {
    const n = estado.negociacion;
    const caso = motor.casoAbierto(estado, contenido);
    let antes = caso.texto;
    if (n.respuesta && n.respuesta.tipo === 'acierto') antes = caso.peticiones[n.paso - 1].concede;
    else if (n.respuesta) antes = config.negociaciones.respuestas.error;
    anunciar(antes + ' ' + caso.peticiones[n.paso].pide);
  }

  function anunciarResultado() {
    if (estado.fase === 'oficina') {
      anunciarPendientes();
      return;
    }
    if (estado.fase === 'caso' && estado.negociacion) {
      anunciarNegociacion();
      return;
    }
    if (estado.fase === 'confrontacion') {
      anunciarConfrontacion();
      return;
    }
    if (estado.fase === 'crisis') {
      const id = motor.indicadorEnCrisis(estado.indicadores);
      const indicador = config.indicadores.find(function (i) { return i.id === id; });
      anunciar('Crisis: ' + indicador.nombre + ' llegó a cero.');
      return;
    }
    if (estado.fase !== 'retroalimentacion') return;
    const resultado = estado.ultimoResultado;
    const efectos = describirEfectos(resultado.efectos);
    const titulo = resultado.calificacion
      ? config.calificaciones[resultado.calificacion][MODO_DEL_SELLO[resultado.tipo] || 'decision']
      : 'Consecuencia de una decisión anterior';
    anunciar(titulo + (efectos ? '. Indicadores: ' + efectos + '.' : '.') + (resultado.monedas ? ' Ganaste ' + resultado.monedas + ' monedas.' : ''));
  }

  function pintar() {
    elementos.contador.textContent = String(estado.fundamentosVistos.length);
    libreta.actualizarContador(estado);
    mundo.fijarPistas(investigacion.objetosConPistas(contenido.investigaciones, estado.investigaciones));
    mundo.fijarOficinas(estado.oficinas);
    mundo.fijarMomento(momentoDelDia());
    const pantalla = computadora.pantalla(estado);
    mundo.fijarIndicadores(pantalla.indicadores, pantalla.nuevos);
    mundo.fijarPendientes(pendientesParaElMundo());
    if (estado.fase === 'oficina') pintarExploracion();
    else pintarPanel();
    anunciarResultado();
  }

  // ── Ventanas: computadora, agenda y expediente ─────────────────────────────
  function abrirDialogo(id) {
    const dialogo = document.getElementById(id);
    if (id === 'dialogo-expediente') pintarExpediente();
    if (id === 'dialogo-computadora') revisarComputadora();
    if (id === 'dialogo-agenda') pintarAgenda();
    if (id === 'dialogo-libreta') pintarLibreta();
    if (id === 'dialogo-terminar') pintarTerminar();
    if (dialogo && !dialogo.open) dialogo.showModal();
  }

  function revisarComputadora() {
    computadora.revisar(estado, contenido, estado.fase === 'oficina');
    const pantalla = computadora.pantalla(estado);
    mundo.fijarIndicadores(pantalla.indicadores, pantalla.nuevos);
  }

  /** Compra o reparación desde la computadora: la hace el motor y la oficina cambia de aspecto. */
  function comprar(operacion, verbo) {
    return function (zona) {
      try {
        estado = operacion(estado, zona);
      } catch (error) {
        anunciar(error.message);
        return;
      }
      computadora.refrescar(estado, contenido, estado.fase === 'oficina');
      mundo.fijarOficinas(estado.oficinas);
      anunciar(verbo + ' ' + JUEGO.computadora.nombreOficina(zona) + '. Te quedan ' + estado.monedas + ' monedas.');
    };
  }

  /** Agenda accesible: lista lo pendiente y lleva hasta ahí (para quien no puede recorrer el lienzo). */
  /** La ventana para terminar la jornada: avisa cuántas investigaciones siguen en curso. */
  function pintarTerminar() {
    const enCurso = motor.investigacionesEnCurso(estado, contenido).length;
    const nota = estado.fase !== 'oficina'
      ? 'Termina primero lo que tienes abierto y regresa a la oficina.'
      : (enCurso > 0 ? 'Tienes ' + enCurso + (enCurso === 1 ? ' investigación en curso' : ' investigaciones en curso') + ': quedarán sin resolver. ' : '') + 'Lo que no hayas descubierto se revelará en el reporte final.';
    document.getElementById('terminar-nota').textContent = nota;
    document.getElementById('terminar-confirmar').hidden = estado.fase !== 'oficina';
  }

  document.getElementById('terminar-confirmar').addEventListener('click', function () {
    document.getElementById('dialogo-terminar').close();
    if (estado.fase === 'oficina') acciones.terminarJornada();
  });

  function pintarAgenda() {
    const pendientes = estado.fase === 'oficina' ? casosActivos() : [];
    if (pendientes.length === 0) {
      elementos.listaPendientes.replaceChildren(ui.el('p', { clase: 'nota', texto: 'No hay asuntos pendientes en este momento, o no estás en la oficina.' }));
      return;
    }
    elementos.listaPendientes.replaceChildren(ui.el('ul', { clase: 'agenda' }, pendientes.map(function (caso) {
      const canal = config.canales[caso.canal];
      return ui.el('li', { clase: 'agenda__elemento' }, [
        ui.el('span', { texto: canal.icono + ' ' + oficina.destinoDeCaso(caso).instruccion }),
        ui.boton('Ir', function () {
          elementos.dialogoAgenda.close();
          mundo.irA(caso.id);
        }, 'secundario'),
      ]);
    })));
  }

  function pintarExpediente() {
    const vistos = estado.fundamentosVistos;
    if (vistos.length === 0) {
      elementos.listaExpediente.replaceChildren(ui.el('p', { clase: 'nota', texto: 'Aún no has descubierto fundamentos. Aparecerán aquí conforme resuelvas casos.' }));
      return;
    }
    const grupos = Object.keys(config.categoriasFundamentos).map(function (categoria) {
      const ids = vistos.filter(function (id) { return fundamentos[id].categoria === categoria; });
      if (ids.length === 0) return null;
      return ui.el('section', { clase: 'expediente__grupo' }, [
        ui.el('h3', { texto: config.categoriasFundamentos[categoria] + ' (' + ids.length + ')' }),
        ui.listaFundamentos(ids),
      ]);
    });
    elementos.listaExpediente.replaceChildren.apply(elementos.listaExpediente, grupos.filter(Boolean));
  }

  document.querySelectorAll('[data-abrir]').forEach(function (boton) {
    boton.addEventListener('click', function () { abrirDialogo(boton.dataset.abrir); });
  });

  // Cerrar un diálogo al hacer clic en el fondo (fuera del recuadro, no en su relleno).
  document.querySelectorAll('dialog').forEach(function (dialogo) {
    dialogo.addEventListener('click', function (evento) {
      if (evento.target !== dialogo) return;
      const r = dialogo.getBoundingClientRect();
      const dentro = evento.clientX >= r.left && evento.clientX <= r.right && evento.clientY >= r.top && evento.clientY <= r.bottom;
      if (!dentro) dialogo.close();
    });
  });

  // Escape en un caso abierto (o en una confrontación) regresa a la oficina; los diálogos manejan su propio Escape.
  document.addEventListener('keydown', function (evento) {
    if (evento.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (estado.fase === 'caso') acciones.volverOficina();
    if (estado.fase === 'confrontacion' && !estado.confrontacion.propuesta) acciones.retirarse();
  });

  pintarSeguro();
})(JUEGO);
