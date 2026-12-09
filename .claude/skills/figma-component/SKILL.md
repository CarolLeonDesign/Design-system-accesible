---
name: figma-component
description: Crea un componente nuevo en el Figma del sistema de diseño weAAAre (component set con variantes, propiedades y tokens) y su ficha "Documentation <Nombre>" con los 9 apartados de siempre (Anatomía, Variantes, Espaciado, Tokens, Accesibilidad, Do's, Don'ts, QA). Úsala cuando se pida crear, generar, añadir o documentar un componente en Figma, hacer la ficha o documentación de un componente, o rehacer un apartado de una ficha. Use it for "create a new component in Figma", "document this component in Figma", "component spec sheet".
---

# Crear un componente y su ficha en Figma

Archivo: `PRuMLMUFA37ZjOFAmy5YD4` · página **Foundations & Components** · sección **Componentes + documentación**.
Figma es la fuente de verdad (ver `AGENTS.md`). Esta skill solo trabaja en Figma; el código React/Storybook va aparte.

## Reglas que no se negocian

- **Solo tokens.** Rellenos, bordes, radios, paddings, gaps y textos van enlazados a variables y estilos. Si falta un token para un valor, **para y pregunta**; `H.v()` lanza el error por ti. La única excepción es la capa `Redlines` de cotas.
- **Mismos nombres que el sistema**: nodos de la ficha, propiedades y valores de estado (ver `references/component-conventions.md`).
- **Busca por nombre, nunca por id** (los ids cambian entre sesiones).
- **No dupliques**: si ya existe el componente o "Documentation <Nombre>", pregunta si se rehace.
- **Limpia si falla**: borra lo creado a medias antes de reintentar.
- No toques páginas ni nodos que no sean tuyos (p. ej. la página separadora `________________________________` o el contenido de Drafts), aunque el plugin avise.

## Herramientas

Usa el puente **Figma Console**: `figma_get_status`, `figma_execute` (timeout 30000) y `figma_capture_screenshot`. El MCP oficial tiene límite de llamadas. Si no queda otra que usar `use_figma`, carga antes la skill `figma-use`.

El plugin trabaja con `documentAccess: dynamic-page`. Usa siempre las API `*Async`: `getNodeByIdAsync`, `setTextStyleIdAsync`, `setEffectStyleIdAsync`, `getMainComponentAsync`…

### Cómo se ejecutan los scripts (`scripts/`)

1. **Una vez por sesión**: lee `scripts/helpers.js` y pásalo entero a `figma_execute`. Queda en `globalThis.H` entre llamadas. Para construir el componente, ejecuta también `scripts/component-helpers.js`.
2. **Cada paso**: una llamada con `const SPEC = { name: 'X', … };` seguido del contenido del script (`build-section-*.js`, `audit.js`…).
3. Si un script responde «H no está cargado», el plugin se ha recargado: vuelve al punto 1.
4. Para varios apartados en una sola llamada, envuelve cada script en `await (async () => { … })()`.
5. Para probar sin ensuciar el archivo, añade `page: 'Drafts', section: 'Skill test'` al SPEC (la sección se crea sola). Bórrala al terminar.

## Flujo

### 1. Conexión y referencia
- `figma_get_status`. Carga `helpers.js`.
- Ejecuta `inspect-reference.js` (`SPEC = { reference: 'TextField' }`) y compáralo con `references/ficha-structure.md`. Si el patrón de Figma ha cambiado (apartados, orden, estilos), **avisa a Carol antes de seguir**: manda Figma, no esta skill.

### 2. Briefing → especificación → ✋ punto de control 1
Pide o deduce lo siguiente:
- el nombre (PascalCase) y para qué sirve;
- en qué pantalla del flujo de compra de Teatro Lara se usa;
- las partes (anatomía);
- las propiedades: variantes, textos editables, booleanos e instancias;
- los estados, las tallas y la superficie (On light / On dark);
- los componentes del sistema que reutiliza (`Icon / *`, `Button / *`…).

Con eso, presenta la **especificación en tablas**:
- Propiedades: Propiedad · Tipo · Valores · Por defecto.
- Variantes: la lista de combinaciones.
- Tokens por estado: Background · Border · Texto/Icono · Radio · Padding · Gap · Tipografía.

Usa solo tokens que existan (lístalos con `H.init` + `Object.keys(H._vars)` si hace falta). **No construyas nada hasta que Carol apruebe la especificación.**

### 3. Component set → ✋ punto de control 2
- Carga `component-helpers.js`.
- Crea cada variante con `H.variantComp('Size=M, State=Default', {...})`. Los textos van con `H.text`; los iconos y otros componentes, con `H.useComponent`; el foco, con `H.focus` (estilo `Focus style`).
- Únelas con `H.combine(comps, nombre, sec, x, H.TOP_Y, 'State')`. Para colocarlas: `x = H.nextColumnX(sec) + H.DOC_W + H.SET_GAP` (la ficha irá a su izquierda).
- Añade las propiedades TEXT/BOOLEAN/INSTANCE_SWAP con `H.addProp` y rellena `set.description`.
- Haz una captura del set y enséñasela a Carol antes de documentarlo.

### 4. Ficha "Documentation <Nombre>" (un apartado por llamada, con captura después de cada uno)
El orden es fijo. El contenido de cada apartado está en `references/ficha-structure.md` y cómo se escribe, en `references/writing-guide.md`.

| # | Script | SPEC |
|---|--------|------|
| 1 | `build-section-doc.js` (crea la ficha a la izquierda del set) | `doc` |
| 2 | `build-section-anatomy.js` | `anatomy` |
| 3 | `build-section-variants.js` | `variants` |
| 4 | `build-section-spacing.js` | `spacing` |
| 5 | `build-section-tokens.js` (`rows: 'auto'` lee los tokens del set; `parts` para componentes hechos con otros) | `tokens` |
| 6 | `build-section-a11y.js` | `a11y` |
| 7 | `build-section-dos.js` | `dos` |
| 8 | `build-section-donts.js` | `donts` |
| 9 | `build-section-qa.js` | `qa` |

Cada script reemplaza su apartado si ya existe, así que puedes repetirlo para corregirlo. Después de cada captura revisa:
- que nada se solape;
- que los marcadores de anatomía apunten a la parte correcta (ajusta `side` si no);
- que los textos no estén cortados;
- que los lienzos no queden vacíos.

Para retoques puntuales (mover un marcador, un ejemplo de Don't construido a mano), haz una llamada propia con `H`, siempre con tokens.

### 5. Verificación → ✋ punto de control 3
- Ejecuta `audit.js` con `SPEC = { name }`. Tiene que devolver `ok: true`; corrige y repite si no.
- Haz una captura final de la ficha y del set.
- Resume para Carol:
  - enlaces `https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=<id con ->`;
  - las decisiones tomadas;
  - lo que necesita su revisión (textos de accesibilidad, ejemplos de Don'ts).

### 6. Cierre
Recuerda que el componente en código se hace aparte siguiendo `AGENTS.md` (`/component-docs` → `/write-stories` → tests) y ofrece hacerlo.

## Referencias
- `references/component-conventions.md`: nombres, propiedades, estados, tokens del componente y colocación.
- `references/ficha-structure.md`: los 9 apartados, sus medidas y la forma exacta de cada `SPEC`.
- `references/token-map.md`: qué token lleva cada pieza de la ficha.
- `references/writing-guide.md`: tono, plantillas, WCAG 2.2 por tipo de componente y criterios de QA.
