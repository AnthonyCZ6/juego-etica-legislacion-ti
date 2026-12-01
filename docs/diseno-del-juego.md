# Documento de diseño: "Oficial de Cumplimiento"

## Concepto

El jugador es la persona recién contratada como **Oficial de Ética y Cumplimiento** en **Ajolote Labs**, una startup mexicana ficticia que desarrolla una app de citas médicas, una tienda en línea y herramientas de IA. No hay preguntas de opción múltiple: el jugador descubre lo que pasa investigando en la oficina, confronta con pruebas, negocia con clientes usando su expediente legal y enfrenta las consecuencias de lo que deja pasar.

El juego es **2D con vista desde arriba** y la **oficina es abierta**: nadie le dice al jugador a dónde ir. Camina por la oficina de Ajolote Labs (sala de juntas, área de equipo, cuarto de servidores, recepción, su oficina de Cumplimiento, dirección y soporte), que ocupa toda la pantalla con una cámara que lo sigue. Al inicio solo se ve la recepción; cada habitación "carga" cuando se acerca a su puerta, con una onda de casillas y su nombre. Lo pendiente se nota en la oficina misma: el teléfono suena, la computadora muestra un sobre, alguien lleva un globo "…", hay una nota amarilla en soporte, los monitores del cuarto de servidores se ponen en rojo o un cliente espera en la sala de juntas. En cada lugar hay un asunto activo a la vez; al resolverlo aparece el siguiente. La luz pasa de la mañana al atardecer conforme se atienden los casos.

Cada buena decisión, además de mejorar los indicadores, da **monedas**; una decisión riesgosa **deteriora la oficina** donde ocurrió. Con las monedas se mejoran o reparan las oficinas, y el **prestigio** resultante decide qué **clientes** llegan a la sala de juntas.

Las decisiones tienen consecuencias inmediatas (indicadores, monedas, el aspecto de la oficina) y diferidas (algunas reaparecen después como eventos). Después de cada decisión, una pantalla de retroalimentación explica por qué la opción fue ética y legal, parcial o riesgosa, con su **fundamento legal o ético** y el **marco ético** que la sustenta.

Además, **no todo se anuncia**: en la oficina ocurren **investigaciones ocultas** (alguien vende la base de pacientes, la tienda manipula a los clientes con patrones oscuros, se usa software pirata, una auditoría revela que la app manda datos de salud a anunciantes). Nadie se las encarga al jugador ni le dice qué está mal: tiene que notar algo fuera de lugar, reunir pruebas y **aplicar lo aprendido** para desmentir las excusas de la persona responsable, sin un menú de respuestas tipo examen.

## Mecánicas

| Mecánica | Descripción | Criterio de la rúbrica |
|---|---|---|
| Exploración libre | No hay casos de opción múltiple ni orden fijo: el jugador recorre la oficina y decide qué revisar y con quién hablar. Solo detalles dentro del mundo indican que algo pasa (no hay marcas ni instrucciones). Cuando quiere terminar, sale por la puerta de la recepción («Terminar la jornada»); también hay un enlace en la agenda accesible. La partida termina sola si ya no queda nada por cerrar. | 5, 6 |
| Monedas | Ética y legal: 30 monedas; parcial: 10; riesgosa: 0. Los clientes pagan más según su nivel (45, 75 y 120 por una decisión ética). | 5, 6 |
| Oficinas que mejoran o empeoran | Siete oficinas tienen nivel de mejora (0 a 3: alfombra, piso pulido y cuadro, luz cálida y placa dorada) y daños (0 a 3: papeles tirados, manchas, grietas, plantas secas). Una decisión riesgosa daña la oficina donde ocurrió; mejorar cuesta 50, 90 y 140 monedas y reparar un daño, 25. | 5, 6 |
| Reuniones con clientes (negociación) | Cada 3 asuntos cerrados llega un cliente ficticio a la sala de juntas. El **prestigio** (niveles de mejora menos daños) decide su nivel: negocio local (0+), institución (4+) o cliente corporativo (9+). El cliente pide cosas una por una («que suban su INE», «borren los registros del ataque») y el jugador responde con un **fundamento de su expediente legal**, es decir, con lo que aprendió en las investigaciones. Si el argumento no convence, el juego explica por qué y orienta hacia la idea que sí responde a la petición. Se toleran 2 argumentos que no convencen; con el tercero, el cliente se va sin contrato (parcial). También puede aceptar lo que pide (riesgoso: no paga y deteriora la sala de juntas). | 1–5, 6 |
| Consecuencias diferidas | Algunas investigaciones dejan una "marca" si salen mal (fracasan, se archivan o se acepta la propuesta). La marca activa después una consecuencia que aparece como asunto pendiente: el fallo que se volvió viral, el procedimiento de la autoridad, la queja ARCO ante la autoridad o el grupo de ransomware que regresa. | 1, 5 |
| Investigaciones ocultas | Incidentes que nadie anuncia. Un objeto con algo por descubrir muestra un detalle fuera de lugar (una hoja en la impresora, papel arrugado en la basura, una línea ámbar en el monitoreo, un libro abierto), y algunas personas comentan cosas raras. Lo encontrado se anota en la **libreta**; algunas pistas aparecen solo después de encontrar otras. Con pruebas, el jugador habla con quien cree responsable y lo **confronta**: por cada excusa presenta la prueba de su libreta que la desmiente. Ver la sección "Investigaciones ocultas". | 1–5, 6 |
| Indicadores | Cumplimiento legal, Reputación, Confianza de usuarios y Finanzas (0–100, inician en 50). No están siempre a la vista: se consultan en la computadora de indicadores de la oficina de Cumplimiento, cuya pantalla muestra una barra por indicador (verde, ámbar o roja) y parpadea cuando cambiaron desde la última revisión; al usarla se ve el valor de cada uno y cuánto cambió. | 5 |
| Ingresos por confianza | Cada 6 casos resueltos hay un cierre de mes: las finanzas suben o bajan según la confianza de los usuarios, de modo que actuar con ética es sostenible. | 5 |
| Crisis y rescate | Si un indicador llega a 0, la empresa entra en crisis. Un "fondo de rescate" sube a 30 los indicadores que estén por debajo y la partida sigue con los casos pendientes; las decisiones tomadas se conservan y los rescates quedan registrados en el reporte final. | 5, 6 |
| Retroalimentación inmediata | En cada acción. Al presentar una prueba o un argumento que no sirve, el juego explica por qué no desmiente la excusa o no responde a la petición (si era algo privado, por qué no vale como prueba) y qué haría falta demostrar, sin decir cuál es la respuesta. Al cerrar cada asunto: calificación, explicación, tipo de falta (con la pena si es delito), lente ética (consecuencias, deberes, virtudes) y fundamentos citados. | 5 |
| Expediente legal | Glosario que se llena con cada fundamento que el jugador descubre. | 2, 3, 5 |
| Reporte por unidad | Al final, porcentaje de decisiones éticas en cada unidad del temario (las reuniones con clientes y las investigaciones también cuentan en su unidad; las que no se descubrieron, como omitidas), lo que se debe recordar de cada unidad y un final según el desempeño. | 5 |

### Calificación de cada respuesta

- **Ética y legal** (100 %): resuelve el problema respetando derechos y normas.
- **Parcial** (50 %): buena intención o cumplimiento incompleto.
- **Riesgosa** (0 %): viola derechos, leyes o principios éticos.

El **índice de integridad** es el promedio de esas calificaciones y define el final:

| Final | Condición |
|---|---|
| Referente de integridad | Integridad de 85 % o más, ningún indicador debajo de 40 y sin rescates |
| Profesional responsable | Integridad de 65 % o más |
| Aprendiz en riesgo | Integridad de 40 % o más |
| Escándalo corporativo | Integridad menor a 40 % |

## Contenido por unidad del temario

El contenido vive en `js/datos/`: las investigaciones en `investigaciones1.js` a `investigaciones4.js`, los clientes en `clientes.js` y, en `actoN.js`, la bienvenida, los objetivos y aprendizajes de cada unidad y las consecuencias diferidas. El primer bloque aporta la bienvenida de la mentora y el modelo de toma de decisiones (que entra al expediente desde el primer día).

Las reuniones con clientes (`js/datos/clientes.js`) son seis negociaciones con empresas ficticias:

| Nivel | Cliente | Dilema | Unidad |
|---|---|---|---|
| 1 · Negocio local | Panadería La Espiga Dorada | App de lealtad que pide INE, domicilio y ubicación permanente (proporcionalidad y aviso de privacidad) | II |
| 1 · Negocio local | Taquería El Güero de la Esquina | Copiar el sitio web, las fotos y los textos de una cadena famosa (derecho de autor) | II |
| 2 · Institución | Clínica Bugambilia | Enviar expedientes identificables a un laboratorio para entrenar una IA (datos sensibles, Informe Belmont) | II |
| 2 · Institución | Universidad Tecnológica del Lago Azul | Vigilancia de exámenes con reconocimiento facial sesgado y reprobación automática (no discriminación, ética de la IA) | IV |
| 3 · Corporativo | Financiera Colibrí Plateado | Algoritmo de crédito con lengua indígena, código postal y contactos como variables (discriminación, IA de alto riesgo) | IV |
| 3 · Corporativo | Corporativo Nopal Azul | Borrar evidencia de una filtración y no avisar a los afectados (deber de informar vulneraciones, respuesta a incidentes) | III |

### Investigaciones ocultas (`js/datos/investigaciones1.js` a `investigaciones4.js`)

| Investigación | Qué pasa en silencio | Responsable | Unidad | Lo que hay que aplicar |
|---|---|---|---|---|
| Exportación nocturna | Alguien copia la base de 48 mil pacientes (con diagnóstico) a una USB y la vende | Sofía, jefa de soporte | II | Datos sensibles, transferencias, deber de informar vulneraciones, delito con ánimo de lucro |
| Cobros que nadie pidió | El pago de la tienda tiene una membresía premarcada casi invisible, un contador falso y un inventario inventado | Óscar, marketing | IV | Patrones oscuros, publicidad veraz (LFPC art. 32), comercio electrónico (art. 76 Bis), responsabilidad de quien programa |
| Programas sin factura | Un programa de diseño de pago activado con un generador de claves, instalado en seis equipos y usado para un cliente | Memo, becario | III | Derecho de autor del software, art. 424 bis CPF, diferencia entre software libre y pirata |
| Tráfico hacia una red de anuncios | La auditoría del tráfico revela que la app manda ubicación y especialidad médica a una red de anuncios por contrato | Diego, director general | II | Datos sensibles sin consentimiento expreso, transferencias, integridad frente a quien tiene poder |
| Una broma que no da risa | Un fotomontaje que se burla del acento y del origen indígena de la desarrolladora nueva circula en el grupo del equipo | Ernesto, finanzas (Memo lo subió) | I | Ciberacoso, discriminación, violencia laboral (NOM-035), responsabilidad de quien crea y de quien difunde |
| Laptops con memoria | 188 laptops viejas vendidas a una chatarrera sin borrar los discos; una aparece a la venta con expedientes | Karla, líder de desarrollo (con buena intención) | III | Residuos electrónicos (LGPGIR, Basilea), borrado seguro, deber de informar vulneraciones |
| Un modelo que no aprueba a todas | El modelo de crédito aprueba mucho menos a mujeres y a colonias populares, y el reporte se escondió | Iván, científico de datos | IV | Sesgo algorítmico, variables sustitutas, no discriminación, ética de la IA |
| Su dirección, en el foro | Una exempleada critica a la empresa con pruebas y una cuenta anónima publica su domicilio y su celular, sacados de su expediente laboral | Paola, Recursos Humanos | II | Libertad de expresión y sus límites, doxing, principio de finalidad de los datos |
| La cuenta que nadie cerró | Borran la base de producción con la cuenta de un exempleado al que nunca le quitaron los accesos; todos lo culpan a él, pero la conexión salió de la oficina | Memo, becario | III | Acceso ilícito (art. 211 bis 1 CPF), no quedarse con el sospechoso obvio, baja de accesos, respuesta a incidentes |
| Solicitudes que se cierran solas | La plataforma ciudadana que opera la empresa para un ayuntamiento cierra sin respuesta las solicitudes con más de 15 días y presume 98 % de atención | Sofía, soporte | II | Derecho de petición (art. 8), derecho a la información, responsabilidad de quien desarrolla y opera un sistema |
| Clientes de lunes | Un cliente con una crisis de ansiedad en la recepción aparece en un video de la cuenta oficial con 500 mil vistas; todos sospechan del becario que programa las publicaciones | Óscar, marketing | IV | Propia imagen, consentimiento, daño moral, responsabilidad corporativa en redes sociales |
| El fallo que nadie arregló | El director baja de «crítico» a «menor» un fallo que muestra el nombre y el motivo de consulta de otros pacientes, para no retrasar el lanzamiento | Diego, director general | I | Ética en el desarrollo de software, no ocultar riesgos conocidos, deber de seguridad |
| Cinco estrellas en una noche | 200 reseñas falsas compradas antes de la ronda de inversión y un rumor sin pruebas contra la competencia desde una cuenta anónima | Ernesto, finanzas | I | Desinformación, publicidad veraz (LFPC art. 32), límites de la libertad de expresión, daño moral |
| Diapositivas prestadas | Una ponencia en una universidad copia textos y gráficas del artículo de un investigador sin citarlo | Lucía, directora jurídica | I | Plagio, derechos morales, derecho de cita (LFDA arts. 21 y 148), art. 427 CPF |
| La usuaria que quiere irse | El botón «eliminar cuenta» solo oculta la cuenta; la usuaria pide tres veces que borren sus datos y sigue recibiendo promociones | Karla, líder de desarrollo | II | Derechos ARCO, cancelación real de los datos, art. 16 constitucional |
| Citas textuales | Un «estudio» publica mensajes descargados de un grupo de apoyo de pacientes, con citas que permiten identificarlos | Óscar, marketing | IV | Ética en la investigación en línea (Informe Belmont, AoIR), datos sensibles, consentimiento |
| Lo que no dice la licencia | El SDK que se publicará como MIT incluye una librería GPL-3.0 sin su código, una tipografía de uso personal y una contraseña en el código | Iván, científico de datos | IV | Copyright, copyleft y licencias permisivas; auditoría legal del código |
| Ajolotito | Una app infantil se lanza con un nombre que se confunde con una marca registrada, y el director quiere «patentar» el código | Diego, director general | IV | Propiedad industrial (LFPPI): marca, patente y secreto industrial frente al derecho de autor |
| El rescate | Finanzas paga en secreto el rescate de un ransomware aunque había respaldos, sin denunciar ni avisar a los clientes | Ernesto, finanzas | III | Acceso ilícito (art. 211 bis 1 CPF), denuncia, cooperación internacional (Budapest, ONU) |
| El correo del director | Recursos Humanos transfiere 480 mil pesos por un correo falso que suplanta al director y luego lo oculta | Paola, Recursos Humanos | III | Fraude (art. 386 CPF), ingeniería social, controles y respuesta a incidentes |

Reglas:

- **Pistas.** Están en objetos (monitoreo, archivero, impresora, bote de basura, libro de visitas, códigos y leyes, laptops, consola de los servidores…) o en personas. Una pista con `requiere` aparece cuando ya se encontró al menos una de las que requiere: así se sigue el rastro (p. ej., Karla revisa el repositorio solo después de que viste el tráfico raro).
- **Lo privado.** Cada investigación tiene una tentación: un celular desbloqueado, un correo personal abierto, una mochila, el buzón de alguien con tu clave de administrador. Se puede revisar, pero es una falta (art. 16 constitucional: las comunicaciones privadas son inviolables), no sirve como prueba y deja la investigación como parcial.
- **Acusar sin pruebas.** Confrontar a alguien que no es responsable resta reputación y confianza de inmediato y esa persona responde con su coartada (Karla usa software libre, Iván tiene sus tickets…). La investigación queda, a lo más, parcial.
- **Confrontación.** La persona responsable da 3 o 4 excusas ("los pacientes ya nos dieron sus datos", "si es gratis no es piratería", "está en los términos y condiciones"). El jugador presenta una prueba de su libreta; si la desmiente, la persona lo admite y sigue la siguiente excusa. Si no la desmiente, el juego explica por qué no sirvió y qué tendría que demostrar (campo `ayuda` de cada excusa), sin decir cuál pista es. Se toleran 2 pruebas equivocadas; con la tercera, la confrontación fracasa. El jugador puede retirarse a buscar más pruebas (los errores se recuerdan).
- **Propuesta.** Al verse descubierta, la persona propone algo ("renuncio y nadie se entera", "dame una semana", "tu ascenso sigue en pie"). Aceptarlo deja la investigación como riesgosa y deteriora la oficina.
- **Calificación.** Ética: resuelta con pruebas legítimas, sin acusar a inocentes, con menos de 2 errores y rechazando la propuesta (60 monedas). Parcial: resuelta, pero revisando algo privado, acusando sin pruebas o con 2 errores (20 monedas). Riesgosa: fracasada, archivada desde la libreta o con la propuesta aceptada (la oficina se deteriora).
- **Fin de la partida.** No termina mientras haya una investigación descubierta sin cerrar. Las que nunca se descubrieron cuentan como **omitidas** (riesgosas en su unidad) y la pantalla final revela qué estaba pasando.

### Cobertura del temario

Cada tema de la rúbrica se practica en una investigación (o en una negociación con cliente). Al cerrar cada investigación, el juego explica además **qué tipo de falta fue**: falta ética, infracción administrativa o delito (y por qué), lo que cubre los temas de moral, ética y norma jurídica.

| Unidad | Tema de la rúbrica | Dónde se practica |
|---|---|---|
| I | Moral, valores, ética y normatividad | Tipo de falta al cerrar cada investigación; modelo de decisión en la introducción |
| I | Ética en el desarrollo de software | El fallo que nadie arregló; Cobros que nadie pidió |
| I | Ciberacoso y discriminación | Una broma que no da risa |
| I | Desinformación | Cinco estrellas en una noche |
| I | Plagio | Diapositivas prestadas |
| II | Datos personales, sensibles y transferencias | Exportación nocturna; Tráfico hacia una red de anuncios; Clínica Bugambilia (cliente) |
| II | Derechos ARCO | La usuaria que quiere irse |
| II | Derecho de petición y a la información | Solicitudes que se cierran solas |
| II | Libertad de expresión y sus límites | Su dirección, en el foro |
| II | Derecho de autor y derechos morales | Taquería El Güero (cliente); Diapositivas prestadas y Programas sin factura (en sus unidades) |
| III | Fraude | El correo del director |
| III | Penas de cada delito (prisión y multa) | Al cerrar cada investigación que fue delito, con su artículo; fundamentos del Código Penal Federal y de la LFPDPPP en el expediente |
| III | Acceso ilícito y daños a sistemas | La cuenta que nadie cerró |
| III | Piratería | Programas sin factura |
| III | Prevención nacional e internacional, cooperación | El rescate |
| III | Responsabilidad social y ambiental | Laptops con memoria |
| IV | Ética en la investigación en línea | Citas textuales |
| IV | Licenciamiento (copyright, copyleft, permisivas) y auditoría legal del código | Lo que no dice la licencia |
| IV | Propiedad industrial: marca, patente y secreto industrial | Ajolotito |
| IV | Comercio electrónico y protección al consumidor | Cobros que nadie pidió |
| IV | Sesgos algorítmicos y marcos regulatorios de IA | Un modelo que no aprueba a todas; Financiera Colibrí Plateado y Universidad del Lago Azul (clientes) |
| IV | Redes sociales, propia imagen y responsabilidad corporativa | Clientes de lunes |

## Arquitectura técnica

- **Web estática** (HTML, CSS y JavaScript sin dependencias). Se juega abriendo `index.html` con doble clic; no requiere servidor ni internet.
- **Contenido separado del código**: los casos viven en `js/datos/actoN.js` y los fundamentos legales en `js/datos/fundamentos.js`. El equipo puede escribir o corregir casos sin tocar el motor.
- **Motor puro** (`js/motor.js`): funciones sin efectos secundarios que reciben un estado y devuelven uno nuevo (inmutable): casos pendientes, decisiones, cierres de mes, crisis, llegada de clientes, compras e investigaciones (anotar pistas, confrontar, presentar pruebas, responder la propuesta, retirarse y archivar). La economía (monedas, mejoras, daños, prestigio y nivel de clientes) está en `js/economia.js`, y las reglas de las investigaciones (qué pistas hay en cada lugar y cómo se califica) en `js/investigacion.js`. Todo se prueba con `npm test` (Node.js, sin librerías externas), incluidas partidas completas simuladas con distintas estrategias y órdenes de juego (con y sin investigar, y revisando o no lo privado).
- **Investigaciones en la interfaz**: `js/ui/utileria.js` dibuja la impresora, el bote de basura y el detalle fuera de lugar de cada objeto con algo por descubrir; `js/ui/libreta.js`, la ventana de lo que se encuentra al revisar algo o hablar con alguien, y la libreta; `js/ui/confrontacion.js`, la confrontación (un careo transcrito con las pruebas como fichas), su resultado y el resumen final.
- **Interfaz** (`js/ui/`): construye el DOM con `textContent` (nunca `innerHTML` con datos), usa `<dialog>` para las ventanas, gestiona el foco y anuncia la retroalimentación a lectores de pantalla.
- **Mundo 2D**: `js/mundo/oficina.js` tiene el mapa en cuadrícula, las personas, los objetos, la búsqueda de rutas (BFS) y el lugar de cada caso; es puro y se prueba con Node, igual que `js/mundo/zonas.js` (a qué habitación pertenece cada casilla y cuáles se ven desde donde está el jugador) y `js/mundo/camara.js` (zoom entero para que el pixel art se vea nítido, encuadre y seguimiento suave). `js/ui/sprites.js` y `js/ui/escenografia.js` dibujan el pixel art con código (sin imágenes), incluidas las pistas de los casos y el aspecto de cada oficina según sus mejoras y daños; `js/ui/niebla.js` dibuja lo que aún no carga y la onda que lo revela; `js/ui/personajes.js` mueve al equipo y a los clientes visitantes (con su globo "…"); `js/ui/caminante.js` anima los pasos, y `js/ui/mundo.js` corre el `<canvas>`, la cámara, el movimiento y las interacciones. `js/ui/computadora.js` pinta la ventana de la computadora (indicadores, monedas, prestigio y tienda). El motor no sabe que existe la oficina: el controlador abre el caso con el que interactúa el jugador y le indica al motor en qué oficina ocurrió.
- **Accesibilidad del mundo 2D**: todo se puede jugar sin ver el lienzo. Dos atajos que solo aparecen al llegar a ellos con el teclado abren la **agenda de pendientes** (lista lo activo y lleva hasta ahí) y **tu computadora**; lo nuevo en la oficina y lo que dicen las personas se anuncia a lectores de pantalla, Escape regresa a la oficina y, con "reducir movimiento" activo, no hay animaciones: los desplazamientos, la cámara y la carga de cada habitación son instantáneos.
- **Sin recopilación de datos**: no hay formularios, cookies, analítica ni almacenamiento local. Esto simplifica el aviso de privacidad (criterio 7).


### Esquema de una investigación

```js
{
  id: 'INV-1',
  unidad: 'II',
  titulo: 'Exportación nocturna',          // lo que ve el jugador en su libreta
  tema: 'Venta de datos personales sensibles',
  resumen: 'Qué pasaba de verdad (se revela al cerrarla o al final)',
  culpable: 'sofia',                        // id de una persona de js/mundo/oficina.js
  zona: 'soporte',                          // oficina que se deteriora si sale mal
  pistas: [
    { id: 'datos-nota', donde: { objeto: 'papelera' }, titulo: 'Hoja arrugada', texto: '…' },
    { id: 'datos-ivan', donde: { persona: 'ivan' }, requiere: ['datos-bitacora'], titulo: '…', texto: '…' },
    { id: 'datos-celular', donde: { objeto: 'cafetera' }, invasiva: true,
      descripcion: 'Lo que se ve antes de decidir', verbo: 'Leer la conversación', alternativa: 'Dejarlo donde está',
      titulo: '…', texto: '…' },
  ],
  coartadas: { ivan: 'Lo que responde si se le acusa sin razón' },
  confrontacion: {
    apertura: '…',
    afirmaciones: [{ dice: 'Excusa', refuta: ['datos-nota'], ayuda: 'Qué hay que demostrar si la prueba no sirve', concede: 'Lo que admite' }],
    fracaso: 'Si la confrontación fracasa',
  },
  propuesta: { texto: '…', aceptar: '…', rechazar: '…', siAcepta: 'Por qué aceptarla estuvo mal' }, // opcional
  procede: 'Lo que manda la ley a partir de aquí',
  aprendizaje: '…',
  lente: '…',
  fundamentos: ['lfpdppp-sensibles'],
}
```

## Pendientes del equipo

1. **Fundamentos verificados** contra los textos vigentes del portal de la Cámara de Diputados (noviembre de 2026):
   - LFPDPPP (DOF 20-03-2025, última reforma 14-11-2025): autoridad (Secretaría Anticorrupción y Buen Gobierno), datos sensibles (art. 8) y delitos (arts. 62 a 64).
   - Código Penal Federal (última reforma DOF 13-11-2026): arts. 199 Octies, 211 bis 1 a 211 bis 5, 386 y el título de delitos en materia de derechos de autor, reformado el 13-11-2026 (arts. 424, 424 bis, 427 y 427 Bis). El art. 390 (extorsión) está derogado desde el 28-11-2025, por eso no se cita.
   - Ley de IA: a noviembre de 2026 no hay ley general en vigor (solo iniciativas). Revisarlo de nuevo si la entrega se recorre.
   - Pendiente de revisar con el mismo cuidado: los artículos de la LFPC (7, 7 Bis, 32, 76 Bis) y de la LFDA.
2. **Licencia:** MIT para el código y CC BY 4.0 para el contenido (`LICENSE` y `LICENSE-CONTENIDO.md`), también en la ventana "Créditos y licencia".
3. **Equipo:** los nombres y el grupo (7°A LTI) ya están en el README, en los créditos y en el aviso de copyright de `LICENSE`.
4. Jugar todas las rutas y corregir redacción.
