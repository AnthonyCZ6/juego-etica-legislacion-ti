# Documento de diseño: "Oficial de Cumplimiento"

## Concepto

El jugador es la persona recién contratada como **Oficial de Ética y Cumplimiento** en **Ajolote Labs**, una startup mexicana ficticia que desarrolla una app de citas médicas, una tienda en línea y herramientas de IA. Cada acto es un periodo en la empresa; los casos llegan como correos, chats, tickets o llamadas y el jugador decide qué hacer.

Las decisiones tienen consecuencias inmediatas (indicadores) y diferidas (algunas reaparecen como eventos en actos posteriores). Después de cada decisión, una pantalla de retroalimentación explica por qué la opción fue ética y legal, parcial o riesgosa, con su **fundamento legal o ético** y el **marco ético** que la sustenta.

## Mecánicas

| Mecánica | Descripción | Criterio de la rúbrica |
|---|---|---|
| Casos de decisión | Situación + partes interesadas + 3 opciones. Cada opción mueve 4 indicadores. | 1, 5 |
| Casos de clasificación (dictamen) | El jugador clasifica varias situaciones en categorías (p. ej., falta ética / infracción / delito; derecho de autor / marca / patente). | 2, 3, 5 |
| Eventos diferidos | Ciertas decisiones riesgosas dejan una "marca" que activa una consecuencia en un acto posterior. | 1, 5 |
| Indicadores | Cumplimiento legal, Reputación, Confianza de usuarios y Finanzas (0–100, inician en 50). | 5 |
| Ingresos por confianza | Al cerrar cada acto, las finanzas suben o bajan según la confianza de los usuarios: actuar con ética es sostenible. | 5 |
| Crisis y rescate | Si un indicador llega a 0, la empresa entra en crisis y el jugador reintenta el acto desde su inicio. Un "fondo de rescate" sube a 30 los indicadores que estén por debajo, para que el reintento siempre sea superable; los rescates quedan registrados en el reporte final. | 5, 6 |
| Retroalimentación inmediata | Calificación, explicación, lente ética (consecuencias, deberes, virtudes) y fundamentos citados. | 5 |
| Expediente legal | Glosario que se llena con cada fundamento que el jugador descubre. | 2, 3, 5 |
| Reporte por unidad | Al final, porcentaje de decisiones éticas en cada unidad del temario y un final según el desempeño. | 5 |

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

## Estructura de actos y cobertura del temario

### Acto I: Bienvenida a Ajolote Labs (Unidad I: Fundamentos de la ética en TIC)

Incluye la presentación del modelo de toma de decisiones éticas (Identificar, Determinar normas y valores, Evaluar con tres lentes, Actuar y revisar).

| Caso | Tema de la rúbrica |
|---|---|
| Lanzamiento con un fallo conocido | Ética en el desarrollo de software |
| Moral, ética o ley (clasificación) | Moral, valores, ética y normatividad |
| El fotomontaje del chat | Ciberacoso |
| Reseñas a la medida | Desinformación |
| El blog del becario | Plagio |

### Acto II: Datos y derechos (Unidad II: Datos personales y derecho de la propiedad)

| Caso | Tema de la rúbrica |
|---|---|
| La base de datos dorada | Protección de datos personales, datos sensibles, transferencias |
| La usuaria que quiere irse | Derechos ARCO, privacidad |
| Peticiones sin respuesta | Derecho de petición, derecho a la información |
| Crítica o doxing | Libertad de expresión y sus límites |
| Auditoría del repositorio (clasificación) | Revisión / auditoría legal de código |
| ¿Dónde se protege? (clasificación) | Derecho de autor vs. marca vs. patente vs. secreto industrial |

### Acto III: Bajo ataque (Unidad III: Delitos informáticos)

| Caso | Tema de la rúbrica |
|---|---|
| El correo del director | Fraude / estafa (delito contra el patrimonio) |
| El exempleado con acceso | Acceso ilícito y daños a sistemas |
| Tribunal interno (clasificación) | Falta ética vs. infracción administrativa vs. delito; piratería |
| IA de reclutamiento para Europa | Marcos regulatorios de IA |
| Doscientas laptops viejas | Responsabilidad social y ambiental |
| Ransomware internacional | Prevención nacional e internacional, cooperación |

### Acto IV: La empresa ante la sociedad (Unidad IV: Aplicaciones de la ética y la legislación en TIC)

| Caso | Tema de la rúbrica |
|---|---|
| Datos "públicos" para una investigación | Ética en la investigación en línea |
| Liberar nuestro SDK | Licenciamiento: Copyright, Copyleft y licencias permisivas |
| Ajolotito vs. Axolotito | Propiedad industrial (marcas) |
| La venta relámpago | Comercio electrónico y protección al consumidor |
| El modelo de crédito | Sesgos algorítmicos y discriminación |
| El video viral | Redes sociales, propia imagen y responsabilidad corporativa |

## Arquitectura técnica

- **Web estática** (HTML, CSS y JavaScript sin dependencias). Se juega abriendo `index.html` con doble clic; no requiere servidor ni internet.
- **Contenido separado del código**: los casos viven en `js/datos/actoN.js` y los fundamentos legales en `js/datos/fundamentos.js`. El equipo puede escribir o corregir casos sin tocar el motor.
- **Motor puro** (`js/motor.js`): funciones sin efectos secundarios que reciben un estado y devuelven uno nuevo (inmutable). Se prueba con `npm test` (Node.js, sin librerías externas).
- **Interfaz** (`js/ui/`): construye el DOM con `textContent` (nunca `innerHTML` con datos), usa `<dialog>` para las ventanas, gestiona el foco y anuncia la retroalimentación a lectores de pantalla.
- **Sin recopilación de datos**: no hay formularios, cookies, analítica ni almacenamiento local. Esto simplifica el aviso de privacidad (criterio 7).

### Esquema de un caso

```js
{
  id: 'II-1',
  unidad: 'II',
  tipo: 'decision',            // 'decision' | 'clasificacion' | 'evento'
  canal: 'correo',             // correo | chat | ticket | llamada | reunion
  remitente: 'Nombre, puesto',
  asunto: 'Título corto',
  texto: 'Situación. Párrafos separados por \n\n',
  afectados: ['Pacientes', 'Empresa'],
  opciones: [{
    id: 'a',
    texto: 'Lo que decide el jugador',
    calificacion: 'etica',     // etica | parcial | riesgosa
    efectos: { legalidad: 10, reputacion: 5, confianza: 10, finanzas: -5 },
    explicacion: 'Por qué',
    lente: 'Marco ético que la sustenta',
    fundamentos: ['cpeum-16'], // ids de js/datos/fundamentos.js
    marca: 'opcional'          // activa eventos diferidos
  }]
}
```

## Pendientes del equipo

1. **Verificar cada fundamento** de `js/datos/fundamentos.js` contra fuentes oficiales (DOF y el portal de leyes federales vigentes de la Cámara de Diputados) antes de la entrega. Puntos que requieren atención especial:
   - LFPDPPP publicada en el DOF el 20 de marzo de 2025 y la autoridad que sustituyó al INAI.
   - Estado de las iniciativas de ley de IA en México a la fecha de entrega.
   - Situación de México frente al Convenio de Budapest y la Convención de la ONU contra la Ciberdelincuencia.
   - Penas citadas del Código Penal Federal (arts. 199 Octies, 211 bis 1, 386, 424 bis) y artículos de la LFPC (7, 7 Bis, 32, 76 Bis).
2. Elegir la **licencia** del proyecto y completar los créditos (pantalla "Créditos y licencia" en `index.html`).
3. Anotar los **nombres del equipo** en el README y en los créditos.
4. Jugar todas las rutas y corregir redacción.
