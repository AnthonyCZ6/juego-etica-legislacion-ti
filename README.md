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

El jugador es la persona responsable de ética y cumplimiento de **Ajolote Labs**, una startup mexicana ficticia. A lo largo de 4 actos (uno por unidad del temario) resuelve 23 casos: decisiones con consecuencias, dictámenes de clasificación y eventos que regresan por decisiones anteriores. Cada respuesta muestra retroalimentación inmediata con su fundamento legal o ético. El diseño completo y la relación de cada caso con la rúbrica están en [docs/diseno-del-juego.md](docs/diseno-del-juego.md).

### Jugar

Abre `index.html` con doble clic en cualquier navegador moderno (Chrome, Edge, Firefox). No necesita internet, servidor ni instalación.

### Probar

Con [Node.js](https://nodejs.org) 22 o superior:

```bash
npm test
```

Las pruebas revisan el motor del juego y el contenido: que cada caso esté completo, que todos los fundamentos citados existan, que cada unidad tenga suficientes casos y que el juego esté balanceado (jugar con ética llega al mejor final; jugar de forma riesgosa provoca una crisis).

GitHub Actions corre estas mismas pruebas en cada pull request y en cada cambio a `main` (`.github/workflows/pruebas.yml`). Si fallan, el PR lo muestra antes de unirlo.

### Agregar o corregir contenido

- **Casos:** `js/datos/acto1.js` … `acto4.js`. Copia un caso existente y cambia su `id`. El esquema está en el documento de diseño.
- **Fundamentos legales:** `js/datos/fundamentos.js`. Es el único lugar con citas legales; los casos solo usan su `id`.
- **Indicadores, finales y reglas:** `js/config.js`.
- **Aviso de privacidad, términos y créditos:** las ventanas al final de `index.html`.

Después de cualquier cambio, corre `npm test`.

## Estructura del repositorio

```
.
├── index.html                    Página del juego y ventanas legales
├── css/estilos.css               Estilos (modo claro y oscuro, adaptable a celular)
├── js/
│   ├── config.js                 Indicadores, finales y reglas del juego
│   ├── motor.js                  Lógica del juego (funciones puras, sin DOM)
│   ├── datos/                    Contenido: fundamentos legales y casos de cada acto
│   ├── ui/                       Componentes y pantallas de la interfaz
│   └── app.js                    Controlador: conecta la interfaz con el motor
├── tests/                        Pruebas del motor y del contenido (node --test)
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

Recursos de terceros: ninguno. El juego usa solo tipografías del sistema y emojis Unicode, sin imágenes, música ni librerías externas.

La rúbrica en `docs/` es material de la asignatura (UTEZ) y se incluye solo como referencia interna del equipo.
