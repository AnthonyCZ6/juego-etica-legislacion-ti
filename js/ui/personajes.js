/*
 * Personajes de la oficina: el equipo de Ajolote Labs y los clientes que llegan a la sala de juntas.
 * Sin decirle al jugador qué hacer, muestran lo que pasa: quien tiene algo que decir lleva un globo
 * "…", quien convoca una reunión camina a la sala de juntas y cada cliente entra por la puerta,
 * se sienta y, al terminar la reunión, se va.
 */
/* global JUEGO */
JUEGO.personajes = (function (oficina, sprites, caminante) {
  'use strict';

  const T = oficina.TAM;
  const VELOCIDAD = 4; // casillas por segundo
  const ALTURA_PIES = 2; // se dibujan un poco arriba para dar profundidad
  const DESFASE_SENTADO = { abajo: 6, arriba: -3 };
  const DISTANCIA_ETIQUETA = 2;
  /** Casillas de la puerta de recepción: por ahí entran y salen los clientes. */
  const ENTRADA = [[4, 15], [3, 15]];
  const DESPEDIDA = 'Gracias por recibirme. ¡Nos vemos pronto!';

  /* Globo de "tengo algo que decirte": o = contorno, W = fondo, k = puntos. */
  const GLOBO = [
    '.ooooooo.',
    'oWWWWWWWo',
    'oWkWkWkWo',
    'oWWWWWWWo',
    '.ooWWooo.',
    '...oWo...',
    '....o....',
  ];
  const COLORES_GLOBO = { o: '#182024', W: '#fffdf8', k: '#1f4e5a' };

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function enCasillas(lista, x, y) {
    return lista.some(function (c) { return c[0] === x && c[1] === y; });
  }

  /** Nombre corto para la etiqueta: el primero que no sea un título como "Dra." o "Lic.". */
  function primerNombre(nombre) {
    const palabras = nombre.split(' ');
    return palabras.find(function (p) { return p.slice(-1) !== '.'; }) || palabras[0];
  }

  /**
   * @param {{ reducido: () => boolean, jugador: object }} opciones  jugador: caminante de la persona jugadora
   */
  function crear(opciones) {
    const jugador = opciones.jugador;
    const reducido = opciones.reducido;
    const personas = oficina.PERSONAS.map(function (datos, indice) { return nuevo(datos, indice, datos.x, datos.y); });
    let visitantes = [];

    function nuevo(datos, indice, x, y) {
      return { datos: datos, indice: indice, figura: sprites.crearPersonaje(datos.apariencia), c: caminante.crear(x, y, datos.dir, VELOCIDAD), casoId: null, saliendo: false };
    }

    function todas() { return personas.concat(visitantes); }

    function en(x, y) {
      return todas().find(function (p) { return p.c.x === x && p.c.y === y; }) || null;
    }

    /** En su lugar y quieto (sentado en su escritorio o, si es cliente, en su asiento). */
    function enCasa(p) { return p.c.x === p.datos.x && p.c.y === p.datos.y && !caminante.enMovimiento(p.c); }

    function ocupadaPorOtra(p) {
      return function (x, y) {
        return todas().some(function (q) { return q !== p && q.c.x === x && q.c.y === y; });
      };
    }

    function moverA(p, meta) {
      const c = p.c;
      const fin = c.ruta[c.ruta.length - 1];
      if (fin && fin[0] === meta.x && fin[1] === meta.y) return; // ya va para allá
      c.dirFinal = meta.dir;
      if (c.x === meta.x && c.y === meta.y) {
        c.ruta = [];
        return;
      }
      const desde = [c.x, c.y];
      const destino = [[meta.x, meta.y]];
      // Rodea a los demás; solo si no hay otra forma pasa entre ellos.
      c.ruta = oficina.buscarRuta(desde, destino, ocupadaPorOtra(p)) || oficina.buscarRuta(desde, destino) || destino;
    }

    function entradaLibre() {
      return ENTRADA.find(function (c) { return !en(c[0], c[1]) && (jugador.x !== c[0] || jugador.y !== c[1]); }) || ENTRADA[0];
    }

    function enLaSalida(v) {
      return enCasillas(ENTRADA, v.c.x, v.c.y) && !caminante.enMovimiento(v.c) && v.c.ruta.length === 0;
    }

    function llegaCliente(pendiente) {
      const asiento = pendiente.destino.visitante;
      const puerta = entradaLibre();
      const datos = {
        id: 'visitante-' + pendiente.casoId, nombre: pendiente.nombre, x: asiento.x, y: asiento.y, dir: asiento.dir,
        escritorio: [], apariencia: pendiente.apariencia, saludo: DESPEDIDA,
      };
      const visitante = nuevo(datos, personas.length + visitantes.length, puerta[0], puerta[1]);
      visitante.casoId = pendiente.casoId;
      moverA(visitante, asiento);
      visitantes = visitantes.concat([visitante]);
    }

    /**
     * Ajusta a los personajes a los casos pendientes: quién tiene algo que decir, quién va a la sala
     * de juntas y qué clientes llegan o se van.
     * @param {Array<{ casoId: string, destino: object, nombre?: string, apariencia?: object }>} pendientes
     */
    function fijarPendientes(pendientes) {
      personas.forEach(function (p) {
        const suyo = pendientes.find(function (x) { return x.destino.personaId === p.datos.id; });
        const reunion = pendientes.find(function (x) { return x.destino.reubicar && x.destino.reubicar.persona === p.datos.id; });
        p.casoId = suyo ? suyo.casoId : null;
        moverA(p, (reunion && reunion.destino.reubicar) || { x: p.datos.x, y: p.datos.y, dir: p.datos.dir });
      });
      const conCliente = pendientes.filter(function (x) { return x.destino.visitante; });
      visitantes.forEach(function (v) {
        if (v.saliendo || conCliente.some(function (x) { return x.casoId === v.casoId; })) return;
        v.saliendo = true;
        moverA(v, { x: ENTRADA[0][0], y: ENTRADA[0][1], dir: 'abajo' });
      });
      conCliente.forEach(function (x) {
        if (!visitantes.some(function (v) { return v.casoId === x.casoId && !v.saliendo; })) llegaCliente(x);
      });
    }

    function actualizarUno(p, dt) {
      const c = p.c;
      if (caminante.enMovimiento(c)) {
        caminante.avanzarPaso(c, dt);
        if (caminante.enMovimiento(c)) return;
      }
      if (c.ruta.length > 0) {
        const fin = c.ruta[c.ruta.length - 1];
        const siguiente = reducido() ? fin : c.ruta[0]; // sin animaciones llega de inmediato
        if (jugador.x === siguiente[0] && jugador.y === siguiente[1]) return; // espera a que le abran paso
        if (reducido()) {
          caminante.colocar(c, fin[0], fin[1], c.dirFinal || c.dir);
          return;
        }
        c.ruta = c.ruta.slice(1);
        caminante.iniciarPaso(c, siguiente[0], siguiente[1]);
        return;
      }
      if (c.dirFinal) {
        c.dir = c.dirFinal;
        c.dirFinal = null;
      }
    }

    function actualizar(dt) {
      todas().forEach(function (p) { actualizarUno(p, dt); });
      if (visitantes.some(function (v) { return v.saliendo && enLaSalida(v); })) {
        visitantes = visitantes.filter(function (v) { return !(v.saliendo && enLaSalida(v)); });
      }
    }

    /** Si el personaje de un caso ya está listo para atenderlo (un cliente, cuando ya se sentó). */
    function listo(casoId) {
      const visitante = visitantes.find(function (v) { return v.casoId === casoId && !v.saliendo; });
      return !visitante || enCasa(visitante);
    }

    // ── Dibujo ───────────────────────────────────────────────────────────────
    function desfaseSentado(p) {
      return enCasa(p) ? DESFASE_SENTADO[p.datos.dir] || 0 : 0;
    }

    function dibujarGlobo(ctx, x, y) {
      GLOBO.forEach(function (fila, dy) {
        for (let dx = 0; dx < fila.length; dx += 1) {
          if (COLORES_GLOBO[fila[dx]]) rect(ctx, x + dx, y + dy, 1, 1, COLORES_GLOBO[fila[dx]]);
        }
      });
    }

    function dibujar(ctx, p, t, reducir) {
      const pos = caminante.posicionPx(p.c);
      const sentada = desfaseSentado(p);
      const quieta = !caminante.enMovimiento(p.c);
      const respira = !reducir && quieta && Math.floor(t * 1.3 + p.indice * 0.7) % 3 === 0 ? -1 : 0;
      if (!sentada) rect(ctx, pos.x + 4, pos.y + 14, 8, 2, 'rgba(0, 0, 0, 0.18)');
      p.figura.dibujar(ctx, p.c.dir, caminante.cuadroDe(p.c), pos.x, pos.y - ALTURA_PIES + sentada + respira);
      if (p.casoId && !p.saliendo) {
        const flota = reducir ? 0 : Math.round(Math.sin(t * 4 + p.indice));
        dibujarGlobo(ctx, pos.x + 3, pos.y - ALTURA_PIES + sentada - 9 + flota);
      }
    }

    /**
     * Capas para dibujar ordenadas por profundidad junto con los muebles.
     * @param {(x: number, y: number) => number} visible  0 = bajo la niebla, 1 = a la vista
     */
    function capas(ctx, t, reducir, visible) {
      return todas().map(function (p) {
        return {
          orden: caminante.posicionPx(p.c).y + T - 0.5,
          alfa: visible(p.c.x, p.c.y),
          dibujar: function () { dibujar(ctx, p, t, reducir); },
        };
      });
    }

    function dibujarEtiqueta(ctx, texto, cx, cy) {
      ctx.font = '600 3.6px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ancho = Math.ceil(ctx.measureText(texto).width) + 4;
      rect(ctx, cx - ancho / 2, cy - 2.6, ancho, 5.2, 'rgba(24, 32, 36, 0.85)');
      ctx.fillStyle = '#fdfaf3';
      ctx.fillText(texto, cx, cy + 0.2);
    }

    /** Nombre de quien está cerca de la persona jugadora (y ya se ve). */
    function dibujarEtiquetas(ctx, visible) {
      todas().forEach(function (p) {
        const distancia = Math.abs(p.c.x - jugador.x) + Math.abs(p.c.y - jugador.y);
        if (distancia > DISTANCIA_ETIQUETA || visible(p.c.x, p.c.y) < 1) return;
        const pos = caminante.posicionPx(p.c);
        const arriba = p.casoId && !p.saliendo ? 11 : 2; // por encima del globo, si lo hay
        dibujarEtiqueta(ctx, primerNombre(p.datos.nombre), pos.x + T / 2, pos.y + desfaseSentado(p) - arriba);
      });
    }

    /** Persona en una casilla (las del equipo, en su lugar, también responden desde su escritorio). */
    function interactuableEn(x, y) {
      const p = en(x, y) || personas.find(function (q) { return enCasa(q) && enCasillas(q.datos.escritorio, x, y); });
      if (!p) return null;
      return {
        area: [[p.c.x, p.c.y]].concat(enCasa(p) ? p.datos.escritorio : []),
        titulo: p.datos.nombre,
        texto: p.datos.saludo,
        casoId: p.saliendo ? null : p.casoId,
        personaId: p.datos.id, // los visitantes llevan un id "visitante-…" que no es de la empresa
      };
    }

    function reiniciar() {
      personas.forEach(function (p) {
        caminante.colocar(p.c, p.datos.x, p.datos.y, p.datos.dir);
        p.casoId = null;
      });
      visitantes = [];
    }

    return Object.freeze({
      en: en,
      fijarPendientes: fijarPendientes,
      actualizar: actualizar,
      listo: listo,
      capas: capas,
      dibujarEtiquetas: dibujarEtiquetas,
      interactuableEn: interactuableEn,
      reiniciar: reiniciar,
    });
  }

  return Object.freeze({ crear: crear });
})(JUEGO.oficina, JUEGO.sprites, JUEGO.caminante);
