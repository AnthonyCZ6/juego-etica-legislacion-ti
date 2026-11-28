/*
 * Mundo 2D: dibuja la oficina en un <canvas> a pantalla completa con una cámara que sigue a la
 * persona jugadora, la mueve (teclado, clic o toque) y "carga" cada zona al acercarse (js/ui/niebla.js).
 * No le dice al jugador qué hacer: los casos pendientes se notan en la oficina misma (el teléfono
 * suena, la computadora avisa de un correo, alguien lleva un globo "…", un cliente espera) y, al
 * interactuar con uno, avisa al controlador. No conoce el motor del juego: js/app.js le pasa los
 * pendientes y el estado de las oficinas, y recibe las interacciones por medio de callbacks.
 */
/* global JUEGO */
JUEGO.mundo = (function (oficina, sprites, escenografia, camara, niebla, caminante, personajes) {
  'use strict';

  const T = oficina.TAM;
  const ANCHO_PX = oficina.ANCHO * T;
  const ALTO_PX = oficina.ALTO * T;
  const VELOCIDAD_JUGADOR = 6.5; // casillas por segundo
  const DT_MAXIMO = 0.05; // evita saltos tras cambiar de pestaña
  const ALTURA_PIES = 2;
  const TECLAS_DIRECCION = {
    ArrowUp: 'arriba', KeyW: 'arriba', ArrowDown: 'abajo', KeyS: 'abajo',
    ArrowLeft: 'izquierda', KeyA: 'izquierda', ArrowRight: 'derecha', KeyD: 'derecha',
  };
  const TECLAS_ACCION = { KeyE: true, Enter: true, Space: true, NumpadEnter: true };
  const CONTROLES_CON_TECLADO = 'input, textarea, select, button, a, summary, [contenteditable]';

  const enMovimiento = caminante.enMovimiento;
  const posicionPx = caminante.posicionPx;
  const colocar = caminante.colocar;

  function enCasillas(lista, x, y) {
    return lista.some(function (c) { return c[0] === x && c[1] === y; });
  }

  function listarMuebles() {
    const lista = [];
    for (let y = 0; y < oficina.ALTO; y += 1) {
      for (let x = 0; x < oficina.ANCHO; x += 1) {
        const l = oficina.letra(x, y);
        if (escenografia.esMueble(l)) lista.push({ letra: l, x: x, y: y });
      }
    }
    return lista;
  }

  /**
   * Crea el mundo sobre un <canvas> y arranca su ciclo de dibujo.
   * @param {HTMLCanvasElement} lienzo
   * @param {{ alInteractuar?: (casoId: string) => void, alCercania?: (casoId: string|null) => void,
   *   alMensaje?: (m: {titulo: string|null, texto: string}|null) => void, alAccion?: (accion: string) => void,
   *   alError?: (error: Error) => void, alNuevaZona?: (nombre: string) => void,
   *   alExaminar?: (cosa: { objetoId?: string, personaId?: string, titulo: string|null, texto: string }) => boolean }} opciones
   *   alExaminar: se llama al revisar un objeto o hablar con alguien sin caso pendiente; si devuelve
   *   true, el controlador se encargó (p. ej., encontró una pista) y no se muestra el texto de siempre.
   */
  function crear(lienzo, opciones) {
    const ctx = lienzo.getContext('2d');
    const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    const figuraJugador = sprites.crearPersonaje(sprites.APARIENCIA_JUGADOR);
    const muebles = listarMuebles();
    const jugador = caminante.crear(oficina.INICIO.x, oficina.INICIO.y, oficina.INICIO.dir, VELOCIDAD_JUGADOR);
    const elenco = personajes.crear({ reducido: reducido, jugador: jugador });
    const zonasCargadas = niebla.crear();
    /* Parte de la oficina que se ve, en píxeles de pixel art; origen: desplazamiento en píxeles del dispositivo. */
    const vista = { x: 0, y: 0, ancho: 0, alto: 0, origenX: 0, origenY: 0, lista: false };
    const teclas = []; // direcciones presionadas; manda la última
    let pendientes = []; // [{ casoId, destino, nombre?, apariencia? }]
    let lugaresPendientes = new Set();
    let objetosConPistas = new Set(); // objetos con algo por descubrir: se nota un detalle fuera de lugar
    let activo = false;
    let momento = 0;
    let oficinasEstado = null;
    let claveCapa = '';
    let capaFija = null;
    let escala = 1;
    let cercano = null; // caso pendiente junto al que está la persona jugadora
    let ultimaEntrada = 'puntero';
    let ultimaCasilla = '';
    let pantallaIndicadores = { indicadores: [], nuevos: false }; // lo que muestra la computadora de indicadores
    let anterior = performance.now();

    zonasCargadas.reiniciar(oficina.INICIO.x, oficina.INICIO.y);

    function avisar(nombre, valor) {
      if (typeof opciones[nombre] === 'function') opciones[nombre](valor);
    }

    function reducido() { return movimientoReducido.matches; }

    // ── Carga de zonas ──────────────────────────────────────────────────────
    function anunciarZona(nombres) {
      if (nombres.length > 0) avisar('alNuevaZona', nombres[0]);
    }

    /** Al pisar una casilla nueva se cargan las zonas a su alcance (con la onda de transición). */
    function revisarZonas(t) {
      const casilla = jugador.x + ',' + jugador.y;
      if (casilla === ultimaCasilla) return;
      ultimaCasilla = casilla;
      anunciarZona(zonasCargadas.revelar(jugador.x, jugador.y, t, reducido()));
    }

    /** Sin animaciones el personaje salta al final de la ruta: se carga todo lo que habría visto en el camino. */
    function revelarRuta(ruta) {
      const nombres = ruta.reduce(function (lista, c) {
        return lista.concat(zonasCargadas.revelar(c[0], c[1], 0, true));
      }, []);
      anunciarZona(nombres.slice(-1));
    }

    // ── Ocupación, pendientes y cercanía ────────────────────────────────────
    function ocupadaPorPersona(x, y) { return elenco.en(x, y) !== null; }
    /* La puerta de la recepción es para que entren los clientes: la persona jugadora se para frente a ella (ahí termina la jornada). */
    function libreParaJugador(x, y) { return oficina.esTransitable(x, y) && !ocupadaPorPersona(x, y) && oficina.letra(x, y) !== 'E'; }

    function paradasLibres(area) {
      return oficina.paradasDe(area).filter(function (c) { return !ocupadaPorPersona(c[0], c[1]); });
    }

    function pendiente(casoId) {
      return pendientes.find(function (p) { return p.casoId === casoId; }) || null;
    }

    /** Pendiente junto al que está la persona jugadora; si hay varios, el que tiene enfrente. */
    function pendienteJuntoAlJugador() {
      if (!activo || enMovimiento(jugador)) return null;
      const junto = pendientes.filter(function (p) {
        return elenco.listo(p.casoId) && enCasillas(paradasLibres(p.destino.area), jugador.x, jugador.y);
      });
      const d = oficina.DIRECCIONES[jugador.dir];
      const enfrente = junto.find(function (p) { return enCasillas(p.destino.area, jugador.x + d[0], jugador.y + d[1]); });
      return (enfrente || junto[0] || { casoId: null }).casoId;
    }

    function actualizarCercania() {
      const ahora = pendienteJuntoAlJugador();
      if (ahora === cercano) return;
      cercano = ahora;
      avisar('alCercania', cercano);
    }

    function mirarHacia(area) {
      const junto = area.find(function (c) { return Math.abs(c[0] - jugador.x) + Math.abs(c[1] - jugador.y) === 1; });
      jugador.dir = oficina.direccionHacia([jugador.x, jugador.y], junto || area[0]);
    }

    // ── Movimiento de la persona jugadora ───────────────────────────────────
    function cancelarRuta() {
      jugador.ruta = [];
      jugador.alLlegar = null;
      jugador.areaDestino = null;
    }

    /** Camina hasta junto a un área y después ejecuta alLlegar. Devuelve false si no hay ruta. */
    function caminarHacia(area, alLlegar) {
      const ruta = oficina.buscarRuta([jugador.x, jugador.y], paradasLibres(area), ocupadaPorPersona);
      if (ruta === null) return false;
      const llegar = function () { mirarHacia(area); alLlegar(); };
      avisar('alMensaje', null);
      if (reducido() && ruta.length > 0) {
        const fin = ruta[ruta.length - 1];
        revelarRuta(ruta);
        colocar(jugador, fin[0], fin[1]);
        llegar();
      } else if (ruta.length === 0 && !enMovimiento(jugador)) {
        cancelarRuta();
        llegar();
      } else {
        jugador.ruta = ruta;
        jugador.alLlegar = llegar;
        jugador.areaDestino = area;
      }
      return true;
    }

    function caminarA(x, y) {
      const ruta = oficina.buscarRuta([jugador.x, jugador.y], [[x, y]], ocupadaPorPersona);
      if (!ruta) return;
      if (ruta.length === 0) { // clic sobre la propia casilla: se detiene
        cancelarRuta();
        return;
      }
      avisar('alMensaje', null);
      if (reducido()) {
        revelarRuta(ruta);
        colocar(jugador, x, y, oficina.direccionHacia(ruta.length > 1 ? ruta[ruta.length - 2] : [jugador.x, jugador.y], [x, y]));
        return;
      }
      jugador.ruta = ruta;
      jugador.alLlegar = null;
      jugador.areaDestino = null;
    }

    function intentarPaso(dir) {
      const d = oficina.DIRECCIONES[dir];
      jugador.dir = dir;
      if (!libreParaJugador(jugador.x + d[0], jugador.y + d[1])) return;
      caminante.iniciarPaso(jugador, jugador.x + d[0], jugador.y + d[1]);
      avisar('alMensaje', null);
    }

    function alTerminarPaso() {
      if (jugador.ruta.length === 0 && jugador.alLlegar) {
        const alLlegar = jugador.alLlegar;
        jugador.alLlegar = null;
        alLlegar();
      }
    }

    function seguirRuta() {
      const siguiente = jugador.ruta[0];
      if (ocupadaPorPersona(siguiente[0], siguiente[1])) { // alguien se cruzó: se recalcula
        const metas = jugador.areaDestino ? paradasLibres(jugador.areaDestino) : [jugador.ruta[jugador.ruta.length - 1]];
        const nueva = oficina.buscarRuta([jugador.x, jugador.y], metas, ocupadaPorPersona);
        if (nueva) {
          jugador.ruta = nueva;
          if (nueva.length === 0) alTerminarPaso(); // ya está junto al destino
          return;
        }
        cancelarRuta();
        avisar('alMensaje', { titulo: null, texto: 'Alguien te bloquea el paso. Intenta por otro lado o espera un momento.' });
        return;
      }
      jugador.ruta = jugador.ruta.slice(1);
      caminante.iniciarPaso(jugador, siguiente[0], siguiente[1]);
    }

    function actualizarJugador(dt) {
      if (enMovimiento(jugador)) {
        caminante.avanzarPaso(jugador, dt);
        if (enMovimiento(jugador)) return;
        alTerminarPaso();
      }
      if (!activo) return;
      if (jugador.ruta.length > 0) {
        seguirRuta();
        return;
      }
      const dir = teclas[teclas.length - 1];
      if (dir && !document.querySelector('dialog[open]')) intentarPaso(dir); // una ventana abierta pausa el teclado
    }

    // ── Interacciones ───────────────────────────────────────────────────────
    function abrir(casoId) {
      if (activo && pendiente(casoId)) avisar('alInteractuar', casoId);
    }

    /** Camina hasta un caso pendiente y lo abre (lo usa la agenda accesible). */
    function irA(casoId) {
      const p = pendiente(casoId);
      if (!activo || !p) return;
      if (cercano === casoId) {
        mirarHacia(p.destino.area);
        abrir(casoId);
        return;
      }
      if (!caminarHacia(p.destino.area, function () { abrir(casoId); })) abrir(casoId);
    }

    /** Persona u objeto en una casilla. */
    function interactuableEn(x, y) {
      const persona = elenco.interactuableEn(x, y);
      if (persona) return persona;
      const objeto = oficina.objetoEn(x, y);
      return objeto ? { area: objeto.area, titulo: null, texto: objeto.texto, accion: objeto.accion, objetoId: objeto.id } : null;
    }

    function ejecutar(cosa) {
      if (cosa.casoId) {
        abrir(cosa.casoId);
        return;
      }
      if (cosa.accion) {
        teclas.length = 0; // abre una ventana: que una tecla sostenida no siga caminando detrás
        avisar('alAccion', cosa.accion);
        return;
      }
      if (typeof opciones.alExaminar === 'function' && opciones.alExaminar(cosa)) {
        teclas.length = 0;
        return;
      }
      avisar('alMensaje', { titulo: cosa.titulo, texto: cosa.texto });
    }

    /**
     * E / Enter: manda lo que la persona jugadora tiene enfrente (un pendiente, alguien o un objeto);
     * si no tiene nada enfrente pero está junto a un pendiente, abre ese pendiente. Así se puede hablar
     * con alguien aunque su escritorio sea, a la vez, el lugar de un caso pendiente.
     */
    function accionar() {
      if (!activo || enMovimiento(jugador)) return;
      const d = oficina.DIRECCIONES[jugador.dir];
      const x = jugador.x + d[0];
      const y = jugador.y + d[1];
      const pendienteCercano = cercano ? pendiente(cercano) : null;
      if (pendienteCercano && enCasillas(pendienteCercano.destino.area, x, y)) {
        abrir(cercano);
        return;
      }
      const cosa = interactuableEn(x, y);
      if (cosa) {
        ejecutar(cosa);
        return;
      }
      if (pendienteCercano) {
        mirarHacia(pendienteCercano.destino.area);
        abrir(cercano);
      }
    }

    function alHacerClic(evento) {
      if (!activo) return;
      ultimaEntrada = 'puntero';
      teclas.length = 0;
      const r = lienzo.getBoundingClientRect();
      const px = (((evento.clientX - r.left) / r.width) * lienzo.width + vista.origenX) / escala;
      const py = (((evento.clientY - r.top) / r.height) * lienzo.height + vista.origenY) / escala;
      const x = Math.floor(px / T);
      const y = Math.floor(py / T);
      if (!zonasCargadas.revelada(x, y)) { // en lo que no ha cargado solo se camina
        if (oficina.esTransitable(x, y)) caminarA(x, y);
        return;
      }
      const enEsaCasilla = pendientes.find(function (p) { return enCasillas(p.destino.area, x, y); });
      if (enEsaCasilla) {
        irA(enEsaCasilla.casoId);
        return;
      }
      const cosa = interactuableEn(x, y);
      if (cosa) {
        const hayRuta = caminarHacia(cosa.area, function () { ejecutar(cosa); });
        if (!hayRuta) avisar('alMensaje', { titulo: null, texto: 'Ahora no hay forma de acercarse ahí: alguien bloquea el paso.' });
        return;
      }
      if (oficina.esTransitable(x, y)) caminarA(x, y);
    }

    function quitarTecla(dir) {
      const i = teclas.indexOf(dir);
      if (i !== -1) teclas.splice(i, 1);
    }

    function alPresionarTecla(evento) {
      if (!activo || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      if (document.querySelector('dialog[open]')) return;
      const dir = TECLAS_DIRECCION[evento.code];
      if (dir) {
        evento.preventDefault();
        ultimaEntrada = 'teclado';
        cancelarRuta();
        quitarTecla(dir);
        teclas.push(dir);
        if (!enMovimiento(jugador)) intentarPaso(dir); // un toque breve también da un paso
        return;
      }
      if (!TECLAS_ACCION[evento.code] || evento.repeat) return;
      const enControl = evento.target instanceof Element && evento.target.closest(CONTROLES_CON_TECLADO);
      if (enControl && evento.code !== 'KeyE') return; // Enter y Espacio activan el botón enfocado
      evento.preventDefault();
      ultimaEntrada = 'teclado';
      accionar();
    }

    function alSoltarTecla(evento) {
      const dir = TECLAS_DIRECCION[evento.code];
      if (dir) quitarTecla(dir);
    }

    // ── Cámara y tamaño del lienzo ──────────────────────────────────────────
    /** El lienzo mide lo mismo que su caja en pantalla (en píxeles del dispositivo); el zoom es entero. */
    function ajustarTamano() {
      const dpr = window.devicePixelRatio || 1;
      const ancho = Math.round(lienzo.clientWidth * dpr);
      const alto = Math.round(lienzo.clientHeight * dpr);
      if (!ancho || !alto) return false;
      if (lienzo.width !== ancho) lienzo.width = ancho;
      if (lienzo.height !== alto) lienzo.height = alto;
      escala = camara.escalaPara(ancho, alto, T);
      return true;
    }

    /** La cámara sigue a la persona jugadora con suavidad (sin animaciones, salta de inmediato). */
    function actualizarVista(dt) {
      const pos = posicionPx(jugador);
      vista.ancho = lienzo.width / escala;
      vista.alto = lienzo.height / escala;
      const metaX = camara.encuadrar(pos.x + T / 2, vista.ancho, ANCHO_PX, 0);
      const metaY = camara.encuadrar(pos.y + T / 2, vista.alto, ALTO_PX, 0);
      if (!vista.lista || reducido()) {
        vista.x = metaX;
        vista.y = metaY;
        vista.lista = true;
      } else {
        vista.x = camara.seguir(vista.x, metaX, dt);
        vista.y = camara.seguir(vista.y, metaY, dt);
      }
      vista.origenX = Math.round(vista.x * escala); // en píxeles enteros del dispositivo: sin parpadeo
      vista.origenY = Math.round(vista.y * escala);
    }

    /** Casillas visibles, según el desplazamiento redondeado con el que de verdad se dibuja. */
    function rangoVisible() {
      const x = vista.origenX / escala;
      const y = vista.origenY / escala;
      return {
        x0: Math.floor(x / T),
        y0: Math.floor(y / T),
        x1: Math.floor((x + vista.ancho) / T),
        y1: Math.floor((y + vista.alto) / T),
      };
    }

    // ── Dibujo ──────────────────────────────────────────────────────────────
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }

    /** Pisos, paredes y decoración de las oficinas: se vuelven a pintar solo si cambian. */
    function actualizarCapa() {
      const clave = momento + '|' + JSON.stringify(oficinasEstado);
      if (clave === claveCapa && capaFija) return;
      claveCapa = clave;
      capaFija = escenografia.crearCapaFija(momento, oficinasEstado);
    }

    function dibujarJugador() {
      const pos = posicionPx(jugador);
      rect(pos.x + 4, pos.y + 14, 8, 2, 'rgba(0, 0, 0, 0.2)');
      figuraJugador.dibujar(ctx, jugador.dir, caminante.cuadroDe(jugador), pos.x, pos.y - ALTURA_PIES);
    }

    function dibujarTecla() {
      const pos = posicionPx(jugador);
      const x = pos.x + 4;
      const y = pos.y - 12;
      rect(x - 1, y - 1, 9, 9, '#182024');
      rect(x, y, 7, 7, '#fffdf8');
      rect(x, y + 6, 7, 1, '#c9c4b8');
      ctx.font = '700 5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1d2a30';
      ctx.fillText('E', x + 3.5, y + 3.3);
    }

    function escenaDelCuadro(t, reducir) {
      return {
        t: t, reducido: reducir, momento: momento, oficinas: oficinasEstado,
        sonando: lugaresPendientes.has('telefono'),
        alerta: lugaresPendientes.has('monitoreo'),
        correo: lugaresPendientes.has('escritorio'),
        ticket: lugaresPendientes.has('soporte'),
        indicadores: pantallaIndicadores.indicadores,
        indicadoresNuevos: pantallaIndicadores.nuevos,
        pistas: objetosConPistas,
      };
    }

    function dibujar(t, dt) {
      if (!ajustarTamano()) return;
      actualizarCapa();
      actualizarVista(dt);
      const reducir = reducido();
      const escena = escenaDelCuadro(t, reducir);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      rect(0, 0, lienzo.width, lienzo.height, niebla.VACIO);
      ctx.setTransform(escala, 0, 0, escala, -vista.origenX, -vista.origenY);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(capaFija, 0, 0);
      // Muebles y personas aparecen junto con su casilla: lo que sobresale hacia arriba no se asoma sobre la niebla.
      const visible = function (x, y) { return 1 - zonasCargadas.cobertura(x, y, t); };
      const capas = muebles.map(function (m) {
        return { orden: (m.y + 1) * T, alfa: visible(m.x, m.y), dibujar: function () { escenografia.dibujarMueble(ctx, m.letra, m.x, m.y, escena); } };
      }).concat(elenco.capas(ctx, t, reducir, visible));
      capas.push({ orden: posicionPx(jugador).y + T - 0.4, alfa: 1, dibujar: dibujarJugador });
      capas.sort(function (a, b) { return a.orden - b.orden; }).forEach(function (capa) {
        if (capa.alfa <= 0) return;
        ctx.globalAlpha = capa.alfa;
        capa.dibujar();
        ctx.globalAlpha = 1;
      });
      escenografia.dibujarDetallesDeMuro(ctx, escena, visible);
      escenografia.dibujarTinte(ctx, momento, escena.alerta, t, reducir);
      zonasCargadas.dibujar(ctx, rangoVisible(), t);
      // Cada letrero cuelga de un muro: aparece cuando carga el pasillo o la habitación que tiene enfrente.
      const visibleJunto = function (x, y) { return oficina.LEYENDA[oficina.letra(x, y)].muro ? 0 : visible(x, y); };
      escenografia.dibujarLetreros(ctx, function (l) {
        const x = Math.round(l.x);
        return Math.max(visibleJunto(x, l.y - 1), visibleJunto(x, l.y + 1));
      });
      elenco.dibujarEtiquetas(ctx, visible);
      if (cercano && ultimaEntrada === 'teclado') dibujarTecla();
    }

    function cuadro(ahora) {
      const dt = Math.min(DT_MAXIMO, Math.max(0, (ahora - anterior) / 1000));
      anterior = ahora;
      try {
        elenco.actualizar(dt);
        actualizarJugador(dt);
        actualizarCercania();
        revisarZonas(ahora / 1000);
        dibujar(ahora / 1000, dt);
      } catch (error) {
        avisar('alError', error);
        return; // un error detiene el ciclo en lugar de repetirse 60 veces por segundo
      }
      window.requestAnimationFrame(cuadro);
    }

    lienzo.addEventListener('click', alHacerClic);
    document.addEventListener('keydown', alPresionarTecla);
    document.addEventListener('keyup', alSoltarTecla);
    window.addEventListener('blur', function () { teclas.length = 0; });
    window.requestAnimationFrame(cuadro);

    return Object.freeze({
      /**
       * Casos pendientes y dónde ocurren (de oficina.destinoDeCaso). Los clientes traen nombre y apariencia.
       * @param {Array<{ casoId: string, destino: object, nombre?: string, apariencia?: object }>} lista
       */
      fijarPendientes: function (lista) {
        pendientes = lista.slice();
        lugaresPendientes = new Set(pendientes.map(function (p) { return p.destino.lugar; }));
        elenco.fijarPendientes(pendientes);
        actualizarCercania();
      },
      /** Activa o pausa el control de la persona jugadora (se pausa mientras hay un panel abierto). */
      fijarActivo: function (valor) {
        activo = Boolean(valor);
        if (!activo) {
          teclas.length = 0;
          cancelarRuta();
        }
        actualizarCercania();
      },
      /** Hora del día (0 mañana … 3 atardecer): cambia el cielo y la luz. */
      fijarMomento: function (valor) { momento = valor; },
      /** Nivel de mejora y daños de cada oficina (de js/economia.js): cambian su decoración. */
      fijarOficinas: function (oficinas) { oficinasEstado = oficinas; },
      /**
       * Lo que muestra la computadora de indicadores de tu oficina.
       * @param {Array<{ proporcion: number, nivel: string }>} indicadores  en el orden de config.indicadores
       * @param {boolean} nuevos  si cambiaron desde la última vez que se revisaron (la pantalla parpadea)
       */
      fijarIndicadores: function (indicadores, nuevos) {
        pantallaIndicadores = Object.freeze({ indicadores: Object.freeze(indicadores.slice()), nuevos: Boolean(nuevos) });
      },
      /**
       * Objetos que tienen algo por descubrir ahora (de js/investigacion.js): muestran un detalle
       * fuera de lugar, sin decir qué es.
       * @param {string[]} ids
       */
      fijarPistas: function (ids) { objetosConPistas = new Set(ids); },
      /** Regresa a todos a su lugar, a la persona jugadora a la entrada y vuelve a ocultar la oficina. */
      reiniciar: function () {
        colocar(jugador, oficina.INICIO.x, oficina.INICIO.y, oficina.INICIO.dir);
        elenco.reiniciar();
        pendientes = [];
        lugaresPendientes = new Set();
        objetosConPistas = new Set();
        zonasCargadas.reiniciar(oficina.INICIO.x, oficina.INICIO.y);
        ultimaCasilla = '';
        vista.lista = false;
        actualizarCercania();
      },
      irA: irA,
      pendienteCercano: function () { return cercano; },
    });
  }

  return Object.freeze({ crear: crear });
})(JUEGO.oficina, JUEGO.sprites, JUEGO.escenografia, JUEGO.camara, JUEGO.niebla, JUEGO.caminante, JUEGO.personajes);
