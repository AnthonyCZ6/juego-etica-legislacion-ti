# Juego sobre Ética y Legislación de las TI

Proyecto final de la asignatura **Ética y Legislación en Tecnologías de la Información** (clave E-ELTI-3), 7.º cuatrimestre, Ingeniería en Tecnologías de la Información e Innovación Digital, UTEZ.

- **Entrega / evaluación:** diciembre 2026
- **Docente evaluadora:** Mtra. Iris Nayeli Corona Aceves
- **Rúbrica:** es material de la asignatura y no se publica en el repositorio; cada integrante la guarda en su copia local como `docs/rubrica-proyecto-final.pdf` (git la ignora). Sus criterios están resumidos abajo.

## Equipo

Grupo **7°A LTI** · Contacto: 20243ds055@utez.edu.mx

- Basurto Ocampo Laura Andrea
- Castro Zarrabal Anthony
- Diaz Hernandez David Eliaquim
- Gutiérrez Reynoso Jonathan

## Cómo se evalúa (100 pts)

| # | Criterio | Pts |
|---|----------|----:|
| 1 | Cobertura Unidad I: Fundamentos de la Ética en TIC | 15 |
| 2 | Cobertura Unidad II: Datos personales y derecho de la propiedad | 20 |
| 3 | Cobertura Unidad III: Delitos informáticos | 20 |
| 4 | Cobertura Unidad IV: Aplicaciones de la ética y la legislación en TIC | 15 |
| 5 | Diseño pedagógico y gamificación | 10 |
| 6 | Calidad técnica, funcionalidad y usabilidad | 10 |
| 7 | Congruencia ética y legal del propio proyecto | 10 |

Escala: 90–100 Competente Estratégico · 80–89 Autónomo · 70–79 Básico · menos de 70 No Acreditado.

## Lista de verificación para el nivel "Excelente"

Cada punto indica dónde lo cubre el juego. El detalle de cada caso está en [docs/diseno-del-juego.md](docs/diseno-del-juego.md).

### Unidad I: Fundamentos de la Ética en TIC (15)
- [x] Moral, valores y ética, bien diferenciados: el fundamento «Moral, ética y derecho» y el tipo de falta (ética, infracción o delito) que se explica al cerrar cada investigación
- [x] Ética en el desarrollo de software: *El fallo que nadie arregló*, *Cobros que nadie pidió*
- [x] Dilemas éticos: ciberacoso y discriminación (*Una broma que no da risa*), plagio (*Diapositivas prestadas*), desinformación (*Cinco estrellas en una noche*)
- [x] Modelo de toma de decisiones éticas: introducción y expediente desde el primer día; lente ética en cada resultado
- [x] Decisiones con consecuencias claras: indicadores, monedas, oficinas que se deterioran, consecuencias diferidas y crisis

### Unidad II: Datos personales y derecho de la propiedad (20)
- [x] Marco constitucional mexicano: arts. 1, 6, 7, 8 y 16
- [x] Derecho a la información y derecho de petición: *Solicitudes que se cierran solas*
- [x] Libertad de expresión y sus límites: *Su dirección, en el foro*, *Cinco estrellas en una noche*
- [x] Privacidad y protección de datos personales: *Exportación nocturna*, *Tráfico hacia una red de anuncios*, *La usuaria que quiere irse* (ARCO) y tres clientes
- [x] Revisión o auditoría legal de código: *Tráfico hacia una red de anuncios*, *Lo que no dice la licencia*
- [x] Leyes mexicanas vigentes citadas correctamente (LFPDPPP 2025, LFDA, LFPPI, CPF, LFPC y otras), verificadas en noviembre de 2026
- [x] Figuras jurídicas sin confundir: *Ajolotito* (marca, patente, secreto industrial y derecho de autor)

### Unidad III: Delitos informáticos (20)
- [x] Delitos contra el patrimonio: fraude (*El correo del director*), daños a sistemas (*La cuenta que nadie cerró*, *El rescate*)
- [x] Delitos contra la propiedad intelectual: *Programas sin factura*
- [x] Uso de TI como medio delictivo: ingeniería social, ransomware, acceso ilícito
- [x] Responsabilidad social y ambiental: *Laptops con memoria* (LGPGIR, Convenio de Basilea, ISO 26000)
- [x] Marcos regulatorios de IA: Reglamento europeo, UNESCO y situación en México
- [x] Penas y sanciones: cada investigación que fue delito dice su pena y su artículo
- [x] Prevención nacional e internacional: denuncia, respuesta a incidentes, Convenio de Budapest y Convención de la ONU
- [x] Faltas éticas distintas de delitos tipificados: tipo de falta al cerrar cada investigación

### Unidad IV: Aplicaciones de la ética y la legislación en TIC (15)
- [x] Ética en la investigación en línea: *Citas textuales*
- [x] Redes sociales: *Clientes de lunes*
- [x] Propiedad industrial: *Ajolotito*
- [x] Licenciamiento de software (copyright, copyleft y permisivas): *Lo que no dice la licencia*
- [x] Comercio electrónico y protección al consumidor: *Cobros que nadie pidió*
- [x] Dilemas de IA: *Un modelo que no aprueba a todas* y los clientes Financiera Colibrí Plateado y Universidad del Lago Azul
- [x] Responsabilidad social y corporativa: ISO 26000 y la responsabilidad de la empresa en cada caso

### Diseño pedagógico y gamificación (10)
- [x] Mecánicas con reglas, narrativa y toma de decisiones (sin trivia): exploración, investigación, confrontación y negociación
- [x] Todos los bloques temáticos se aprenden jugando: al menos 4 investigaciones por unidad
- [x] Retroalimentación inmediata en **cada** acción: al equivocarse, el juego explica por qué la prueba o el argumento no sirve y qué haría falta demostrar; al cerrar, el fundamento legal y ético

### Calidad técnica, funcionalidad y usabilidad (10)
- [x] Estable y sin errores críticos: pruebas automáticas (`npm test`) en cada cambio y en GitHub Actions
- [x] UI/UX intuitiva y reglas claras: ventana «Cómo jugar», teclado, ratón, pantalla táctil y lector de pantalla
- [ ] Acabado: jugar todas las rutas y revisar la redacción

### Congruencia ética y legal del propio proyecto (10)
- [x] Aviso de privacidad (el juego no recaba datos, y el aviso lo explica)
- [x] Términos de uso para el jugador
- [x] Licencia del código y de la obra: [`LICENSE`](LICENSE) (MIT) y [`LICENSE-CONTENIDO.md`](LICENSE-CONTENIDO.md) (CC BY 4.0)
- [x] Atribución de todos los recursos de terceros: no hay imágenes, música, tipografías ni librerías externas; los emojis y las fuentes consultadas están acreditados
- [x] Nombres del equipo en los créditos, en el README y en `LICENSE`

## El juego: "Oficial de Cumplimiento"

El jugador es la persona responsable de ética y cumplimiento de **Ajolote Labs**, una startup mexicana ficticia. Recorre en 2D (vista desde arriba, en pixel art y a pantalla completa) una oficina abierta: nadie le dice a dónde ir. Las pistas están en el mundo (el teléfono suena, alguien lleva un globo "…", un cliente espera en la sala de juntas) y cada habitación "carga" con una transición al acercarse. No hay preguntas de opción múltiple: lo que se aprende se aplica investigando, confrontando con pruebas y negociando con clientes ficticios usando los fundamentos del expediente legal. Algunas investigaciones que salen mal regresan después como consecuencias. Cada buena decisión da monedas para mejorar las oficinas; las malas las deterioran, y el prestigio de la oficina decide qué tan buenos son los clientes que llegan. Cada respuesta muestra retroalimentación inmediata con su fundamento legal o ético. Además, hay **20 investigaciones ocultas** que nadie anuncia (de la venta de datos de pacientes y el software pirata al ransomware, el plagio o un modelo de crédito con sesgo): el jugador nota algo fuera de lugar, reúne pruebas en su libreta y confronta a la persona responsable desmintiendo cada excusa con lo que aprendió, sin opciones tipo examen. Revisar lo privado o acusar sin pruebas también tiene consecuencias. Se juega con teclado, ratón o pantalla táctil. El diseño completo y la relación de cada caso con la rúbrica están en [docs/diseno-del-juego.md](docs/diseno-del-juego.md).

### Jugar

En línea: **<https://anthonycz6.github.io/juego-etica-legislacion-ti/>** (GitHub Pages se actualiza solo con cada cambio en `main`, si las pruebas pasan; ver `.github/workflows/pages.yml`).

Sin internet: abre `index.html` con doble clic en cualquier navegador moderno (Chrome, Edge, Firefox). No necesita servidor ni instalación.

### Probar

Con [Node.js](https://nodejs.org) 22 o superior:

```bash
npm test
```

Las pruebas revisan el motor del juego y el contenido: que cada caso esté completo, que todos los fundamentos citados existan, que cada unidad tenga suficientes casos, que cada pista de las investigaciones se pueda encontrar y que cada excusa se pueda desmentir con una prueba legítima, y que el juego esté balanceado: se simulan partidas completas en la oficina abierta (jugar con ética e investigar con pruebas legítimas llega al mejor final en cualquier orden, revisar lo privado deja las investigaciones como parciales, no explorar deja pasar los incidentes ocultos, jugar de forma riesgosa provoca una crisis y deja oficinas dañadas, e invertir las monedas en mejoras atrae clientes de mejor nivel).

GitHub Actions corre estas mismas pruebas en cada pull request y en cada cambio a `main` (`.github/workflows/pruebas.yml`). Si fallan, el PR lo muestra antes de unirlo.

### Agregar o corregir contenido

- **Bienvenida, objetivos, aprendizajes y consecuencias diferidas:** `js/datos/acto1.js` … `acto4.js` (un archivo por unidad del temario).
- **Reuniones con clientes:** `js/datos/clientes.js`. Cada cliente tiene `nivel` (1 a 3), empresa ficticia, apariencia y sus peticiones con los fundamentos que las responden y la `ayuda` que se muestra si el argumento no convence.
- **Investigaciones ocultas:** `js/datos/investigaciones1.js` a `investigaciones4.js` (pistas, coartadas, excusas, la prueba que desmiente cada una y la `ayuda` que se muestra si el jugador presenta una prueba equivocada). Las pistas se colocan en objetos de `OBJETOS` o en personas de `PERSONAS` (`js/mundo/oficina.js`); sus reglas están en `config.investigaciones` y en `js/investigacion.js`. Las pruebas avisan si una pista no se puede encontrar o una excusa no se puede desmentir.
- **Monedas, costos de las mejoras y llegada de clientes:** `config.economia` en `js/config.js`; las reglas están en `js/economia.js`.
- **Fundamentos legales:** `js/datos/fundamentos.js`. Es el único lugar con citas legales; los casos solo usan su `id`.
- **Indicadores, finales y reglas:** `js/config.js`.
- **Oficina 2D (mapa, personas, sus frases y el lugar de cada canal):** `js/mundo/oficina.js`. Si una persona nueva envía casos, agrégala ahí con el mismo nombre que usa el campo `remitente`.
- **Habitaciones que se cargan al acercarse (nombre y casilla de cada una):** `js/mundo/zonas.js`. Si agregas una habitación al mapa, agrega su zona; las pruebas avisan si alguna casilla queda sin zona.
- **Aviso de privacidad, términos y créditos:** las ventanas al final de `index.html`.

Después de cualquier cambio, corre `npm test`.

## Estructura del repositorio

```
.
├── index.html                    Página del juego y ventanas legales
├── LICENSE                       Licencia MIT del código
├── LICENSE-CONTENIDO.md          Licencia CC BY 4.0 del contenido y lo que no cubre
├── css/
│   ├── estilos.css               Estilos (modo claro y oscuro, adaptable a celular)
│   ├── mundo.css                 Escenario 2D a pantalla completa y panel de pantallas
│   └── investigacion.css         Libreta, hallazgos y confrontación
├── js/
│   ├── config.js                 Indicadores, economía, investigaciones, finales y reglas del juego
│   ├── economia.js               Monedas, mejoras y daños de las oficinas, prestigio y clientes (funciones puras)
│   ├── investigacion.js          Reglas de las investigaciones ocultas: pistas por lugar y calificación (funciones puras)
│   ├── motor.js                  Lógica de la oficina abierta y de las investigaciones (funciones puras, sin DOM)
│   ├── datos/                    Contenido: fundamentos legales, casos por unidad, reuniones con clientes e investigaciones
│   ├── mundo/                    Oficina 2D sin DOM: mapa, personas y rutas (oficina.js), habitaciones (zonas.js) y cámara (camara.js)
│   ├── ui/                       Pantallas, computadora y tienda, libreta y confrontación, y el mundo 2D (escenografía, utilería, personajes, carga de zonas, canvas)
│   └── app.js                    Controlador: conecta la interfaz y la oficina con el motor
├── tests/                        Pruebas del motor, las investigaciones, la economía, el contenido, la oficina, sus zonas y la cámara (node --test)
├── .github/workflows/            Pruebas automáticas (pruebas.yml) y publicación en GitHub Pages (pages.yml)
└── docs/
    └── diseno-del-juego.md       Documento de diseño y mapeo con la rúbrica
```

## Flujo de trabajo con git

```bash
git pull                     # traer los cambios del equipo antes de empezar
git add <archivos>
git commit -m "feat: descripción corta del cambio"
git push
```

Prefijos sugeridos para los commits: `feat` (funcionalidad nueva), `fix` (corrección), `docs` (documentación), `content` (preguntas, casos o textos del juego), `chore` (configuración).

## Créditos y licencia

- **Código** (HTML, CSS, JavaScript, pruebas y gráficos en pixel art dibujados con código): [Licencia MIT](LICENSE).
- **Contenido** (textos de los casos, las investigaciones, los clientes y los fundamentos en `js/datos/`, y esta documentación): [Creative Commons Atribución 4.0 Internacional](LICENSE-CONTENIDO.md).

Se usan dos licencias porque Creative Commons no está pensada para software. Los detalles, y lo que no cubren (textos legales, códigos de ética citados y emojis), están en [LICENSE-CONTENIDO.md](LICENSE-CONTENIDO.md).

Recursos de terceros: ninguno. El juego usa solo tipografías del sistema y emojis Unicode, sin imágenes, música ni librerías externas. Los gráficos 2D en pixel art (oficina, personajes y ajolote) son originales del proyecto y se dibujan con código.

La rúbrica de evaluación es material de la asignatura (UTEZ) y no forma parte del repositorio.
