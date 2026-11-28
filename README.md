# Juego sobre Ética y Legislación de las TI

Proyecto final de la asignatura **Ética y Legislación en Tecnologías de la Información** (clave E-ELTI-3), 7.º cuatrimestre, Ingeniería en Tecnologías de la Información e Innovación Digital, UTEZ.

- **Entrega / evaluación:** diciembre 2026
- **Docente evaluadora:** Mtra. Iris Nayeli Corona Aceves
- **Rúbrica completa:** [docs/rubrica-proyecto-final.pdf](docs/rubrica-proyecto-final.pdf)

## Equipo

| Nombre | Rol |
|--------|-----|
| _Pendiente_ | |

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

Marca cada punto cuando el juego ya lo cubra.

### Unidad I: Fundamentos de la Ética en TIC (15)
- [ ] Moral, valores y ética, bien diferenciados (sin confundir ética, moral y normatividad)
- [ ] Ética en el desarrollo de software
- [ ] Dilemas éticos: ciberacoso, plagio, discriminación, desinformación
- [ ] Modelos de toma de decisiones éticas
- [ ] Escenarios realistas donde las decisiones del jugador tienen consecuencias claras

### Unidad II: Datos personales y derecho de la propiedad (20)
- [ ] Marco constitucional mexicano
- [ ] Derecho a la información
- [ ] Libertad de expresión
- [ ] Derecho de petición
- [ ] Privacidad y protección de datos personales
- [ ] Revisión / auditoría legal de código
- [ ] Citas correctas de leyes mexicanas vigentes (LFPDPPP, LFDA, LFPPI, entre otras)
- [ ] No confundir figuras jurídicas (p. ej., patente vs. derecho de autor)

### Unidad III: Delitos informáticos (20)
- [ ] Delitos contra el patrimonio: estafas, defraudación, daños
- [ ] Delitos contra la propiedad intelectual
- [ ] Uso de TI como medio delictivo
- [ ] Responsabilidad social y ambiental
- [ ] Marcos regulatorios de IA
- [ ] Penas y sanciones
- [ ] Medidas de prevención nacionales **e internacionales** (compliance)
- [ ] No confundir faltas éticas con delitos tipificados

### Unidad IV: Aplicaciones de la ética y la legislación en TIC (15)
- [ ] Ética en la investigación en línea
- [ ] Redes sociales
- [ ] Propiedad industrial
- [ ] Licenciamiento de software (Copyright / Copyleft)
- [ ] Comercio electrónico y protección al consumidor
- [ ] Dilemas de IA: sesgos algorítmicos, discriminación, privacidad
- [ ] Casos prácticos complejos ligados a la responsabilidad social y corporativa

### Diseño pedagógico y gamificación (10)
- [ ] Mecánicas con niveles, reglas, narrativa y toma de decisiones (no una trivia lineal)
- [ ] Todos los bloques temáticos se aprenden jugando
- [ ] Retroalimentación inmediata en **cada** acción, explicando el fundamento ético o legal

### Calidad técnica, funcionalidad y usabilidad (10)
- [ ] Estable, completo y sin errores críticos
- [ ] UI/UX intuitiva y reglas claras para el jugador
- [ ] Acabado sólido (redacción, fluidez, presentación)

### Congruencia ética y legal del propio proyecto (10)
- [ ] Aviso de privacidad (si el juego recaba cualquier dato)
- [ ] Términos de uso para el jugador
- [ ] Licencia del código y de la obra (archivo `LICENSE`)
- [ ] Créditos y atribuciones de **todos** los recursos de terceros (imágenes, música, fuentes, librerías)

## El juego: "Oficial de Cumplimiento"

El jugador es la persona responsable de ética y cumplimiento de **Ajolote Labs**, una startup mexicana ficticia. Recorre en 2D (vista desde arriba, en pixel art y a pantalla completa) una oficina abierta: nadie le dice a dónde ir. Las pistas están en el mundo (el teléfono suena, alguien lleva un globo "…", un cliente espera en la sala de juntas) y cada habitación "carga" con una transición al acercarse. No hay preguntas de opción múltiple: lo que se aprende se aplica investigando, confrontando con pruebas y negociando con clientes ficticios usando los fundamentos del expediente legal. Algunas investigaciones que salen mal regresan después como consecuencias. Cada buena decisión da monedas para mejorar las oficinas; las malas las deterioran, y el prestigio de la oficina decide qué tan buenos son los clientes que llegan. Cada respuesta muestra retroalimentación inmediata con su fundamento legal o ético. Además, hay **20 investigaciones ocultas** que nadie anuncia (de la venta de datos de pacientes y el software pirata al ransomware, el plagio o un modelo de crédito con sesgo): el jugador nota algo fuera de lugar, reúne pruebas en su libreta y confronta a la persona responsable desmintiendo cada excusa con lo que aprendió, sin opciones tipo examen. Revisar lo privado o acusar sin pruebas también tiene consecuencias. Se juega con teclado, ratón o pantalla táctil. El diseño completo y la relación de cada caso con la rúbrica están en [docs/diseno-del-juego.md](docs/diseno-del-juego.md).

### Jugar

Abre `index.html` con doble clic en cualquier navegador moderno (Chrome, Edge, Firefox). No necesita internet, servidor ni instalación.

### Probar

Con [Node.js](https://nodejs.org) 22 o superior:

```bash
npm test
```

Las pruebas revisan el motor del juego y el contenido: que cada caso esté completo, que todos los fundamentos citados existan, que cada unidad tenga suficientes casos, que cada pista de las investigaciones se pueda encontrar y que cada excusa se pueda desmentir con una prueba legítima, y que el juego esté balanceado: se simulan partidas completas en la oficina abierta (jugar con ética e investigar con pruebas legítimas llega al mejor final en cualquier orden, revisar lo privado deja las investigaciones como parciales, no explorar deja pasar los incidentes ocultos, jugar de forma riesgosa provoca una crisis y deja oficinas dañadas, e invertir las monedas en mejoras atrae clientes de mejor nivel).

GitHub Actions corre estas mismas pruebas en cada pull request y en cada cambio a `main` (`.github/workflows/pruebas.yml`). Si fallan, el PR lo muestra antes de unirlo.

### Agregar o corregir contenido

- **Bienvenida, objetivos, aprendizajes y consecuencias diferidas:** `js/datos/acto1.js` … `acto4.js` (un archivo por unidad del temario).
- **Reuniones con clientes:** `js/datos/clientes.js`. Cada cliente tiene `nivel` (1 a 3), empresa ficticia, apariencia y sus peticiones con los fundamentos que las responden.
- **Investigaciones ocultas:** `js/datos/investigaciones1.js` y `investigaciones2.js` (pistas, coartadas, excusas y la prueba que desmiente cada una). Las pistas se colocan en objetos de `OBJETOS` o en personas de `PERSONAS` (`js/mundo/oficina.js`); sus reglas están en `config.investigaciones` y en `js/investigacion.js`. Las pruebas avisan si una pista no se puede encontrar o una excusa no se puede desmentir.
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
├── .github/workflows/            Pruebas automáticas en GitHub Actions
└── docs/
    ├── diseno-del-juego.md       Documento de diseño y mapeo con la rúbrica
    └── rubrica-proyecto-final.pdf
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

_Pendiente: elegir la licencia del proyecto (archivo `LICENSE` y ventana "Créditos y licencia" de `index.html`)._

Recursos de terceros: ninguno. El juego usa solo tipografías del sistema y emojis Unicode, sin imágenes, música ni librerías externas. Los gráficos 2D en pixel art (oficina, personajes y ajolote) son originales del proyecto y se dibujan con código.

La rúbrica en `docs/` es material de la asignatura (UTEZ) y se incluye solo como referencia interna del equipo.
