/*
 * Ventanas de las investigaciones ocultas:
 * - "Examinar": lo que encuentras al revisar un objeto o hablar con alguien (pistas que se anotan
 *   solas, algo privado a la vista que puedes revisar o no y, con alguien de la empresa, la opción de
 *   plantearle lo que investigas).
 * - "Libreta": lo que has descubierto por tu cuenta, investigación por investigación.
 * Solo construye el DOM (con textContent); las decisiones las toma el controlador (js/app.js).
 */
/* global JUEGO */
JUEGO.libreta = (function (ui, investigacion) {
  'use strict';

  const el = ui.el;

  /**
   * @param {{ dialogo: HTMLDialogElement, titulo: HTMLElement, cuerpo: HTMLElement, acciones: HTMLElement,
   *   lista: HTMLElement, contador: HTMLElement }} nodos
   */
  function crear(nodos) {
    function abrir(titulo, cuerpo, botones) {
      nodos.titulo.textContent = titulo;
      nodos.cuerpo.replaceChildren.apply(nodos.cuerpo, cuerpo.filter(Boolean));
      nodos.acciones.replaceChildren.apply(nodos.acciones, botones.filter(Boolean));
      if (!nodos.dialogo.open) nodos.dialogo.showModal();
      nodos.titulo.focus();
    }

    function cerrar() {
      if (nodos.dialogo.open) nodos.dialogo.close();
    }

    function bloquePista(inv, pista) {
      return el('article', { clase: 'hallazgo' + (pista.invasiva ? ' hallazgo--privado' : '') }, [
        el('p', { clase: 'hallazgo__etiqueta' }, [
          el('span', { texto: pista.invasiva ? '🔒 ' : '📓 ', atributos: { 'aria-hidden': 'true' } }),
          'Anotado en tu libreta · ' + inv.titulo,
        ]),
        el('h3', { clase: 'hallazgo__titulo', texto: pista.titulo }),
        el('p', { clase: 'hallazgo__texto', texto: pista.texto }),
      ]);
    }

    /**
     * Lo que encuentras en un lugar.
     * @param {{ titulo: string, saludo: string|null, hallazgos: Array<{investigacion: object, pista: object}>,
     *   invasiva: {investigacion: object, pista: object}|null, confrontables: object[], nombre: string|null }} datos
     * @param {{ revisar: (pistaId: string) => void, confrontar: (investigacionId: string) => void }} al
     */
    function mostrarExamen(datos, al) {
      const cuerpo = [
        datos.saludo && datos.hallazgos.length === 0 ? el('p', { clase: 'examen__saludo', texto: datos.saludo }) : null,
      ].concat(datos.hallazgos.map(function (h) { return bloquePista(h.investigacion, h.pista); }));
      if (datos.invasiva) cuerpo.push(el('p', { clase: 'examen__descripcion', texto: datos.invasiva.pista.descripcion }));
      if (datos.confrontables.length > 0) {
        cuerpo.push(el('p', { clase: 'examen__pregunta', texto: '¿Le planteas a ' + datos.nombre + ' lo que estás investigando?' }));
      }
      const botones = [];
      if (datos.invasiva) {
        botones.push(ui.boton(datos.invasiva.pista.verbo, function () { al.revisar(datos.invasiva.pista.id); }, 'secundario'));
        botones.push(ui.boton(datos.invasiva.pista.alternativa, function () {
          if (al.dejar) al.dejar(datos.invasiva.pista.id);
          cerrar();
        }, 'secundario'));
      }
      datos.confrontables.forEach(function (inv) {
        botones.push(ui.boton('Confrontar por «' + inv.titulo + '»', function () { al.confrontar(inv.id); }, 'secundario'));
      });
      botones.push(ui.boton('Seguir explorando', cerrar, botones.length > 0 ? 'fantasma' : 'primario'));
      abrir(datos.titulo, cuerpo, botones);
    }

    /** Un aviso breve en la misma ventana (p. ej., la respuesta de alguien acusado sin pruebas). */
    function mostrarAviso(titulo, parrafos) {
      abrir(titulo, parrafos.map(function (texto, i) {
        return el('p', { clase: i === 0 ? 'examen__saludo' : 'nota', texto: texto });
      }), [ui.boton('Seguir explorando', cerrar, 'primario')]);
    }

    function estadoDe(progreso) {
      if (progreso.omitida) return el('p', { clase: 'nota', texto: 'No la descubriste a tiempo.' });
      if (progreso.resultado) return ui.sello(progreso.resultado, 'investigacion');
      return el('p', { clase: 'libreta__estado', texto: 'En curso' });
    }

    /** Botón de dos pasos: el primer clic pide confirmación. */
    function botonArchivar(alArchivar) {
      const boton = ui.boton('Archivar sin resolver', function () {
        if (boton.dataset.confirmar === 'si') {
          alArchivar();
          return;
        }
        boton.dataset.confirmar = 'si';
        boton.textContent = '¿Seguro? Quedará sin resolver';
      }, 'fantasma');
      return boton;
    }

    function tarjeta(inv, progreso, alArchivar) {
      const pistas = progreso.pistas.map(function (id) {
        const pista = investigacion.buscarPista(inv, id);
        return el('li', { clase: 'libreta__pista' + (pista.invasiva ? ' libreta__pista--privada' : '') }, [
          el('strong', { texto: (pista.invasiva ? '🔒 ' : '') + pista.titulo + '. ' }),
          pista.texto,
        ]);
      });
      return el('section', { clase: 'libreta__investigacion' }, [
        el('header', { clase: 'libreta__cabecera' }, [el('h3', { texto: inv.titulo }), estadoDe(progreso)]),
        el('ul', { clase: 'libreta__pistas' }, pistas),
        investigacion.enCurso(progreso) && alArchivar ? botonArchivar(function () { alArchivar(inv.id); }) : null,
      ]);
    }

    /**
     * Pinta la libreta con las investigaciones descubiertas.
     * @param {{ investigaciones: object }} estado
     * @param {{ investigaciones: object[] }} contenido
     * @param {((investigacionId: string) => void)|null} alArchivar  null: no se puede archivar ahora (fuera de la oficina)
     */
    function pintarLista(estado, contenido, alArchivar) {
      const descubiertas = contenido.investigaciones.filter(function (inv) {
        return investigacion.descubierta(investigacion.progresoDe(estado.investigaciones, inv.id));
      });
      if (descubiertas.length === 0) {
        nodos.lista.replaceChildren(el('p', { clase: 'nota', texto: 'Aún no has anotado nada. No todo llega como correo o llamada: si algo en la oficina te parece fuera de lugar, revísalo.' }));
        return;
      }
      nodos.lista.replaceChildren.apply(nodos.lista, descubiertas.map(function (inv) {
        return tarjeta(inv, investigacion.progresoDe(estado.investigaciones, inv.id), alArchivar);
      }));
    }

    /** Número de pistas anotadas (en el pie de página). */
    function actualizarContador(estado) {
      const total = Object.values(estado.investigaciones).reduce(function (suma, p) { return suma + p.pistas.length; }, 0);
      nodos.contador.textContent = String(total);
    }

    return Object.freeze({
      mostrarExamen: mostrarExamen,
      mostrarAviso: mostrarAviso,
      cerrar: cerrar,
      pintarLista: pintarLista,
      actualizarContador: actualizarContador,
    });
  }

  return Object.freeze({ crear: crear });
})(JUEGO.ui, JUEGO.investigacion);
