# Evaluación de la documentación para agentes (0.2.0 → 0.3.0)

**Pregunta:** cuando un agente trabaja en un proyecto que instala la librería, ¿la usa bien? ¿Qué parte de lo que lleva el paquete le ayuda?
**Fecha:** 17 de diciembre de 2026. **Modelos:** Haiku 5.5 y Sonnet 5.5 (`claude -p`, sin ajustes de usuario ni MCP).
**Cómo:** 6 tareas reales del teatro en un proyecto vacío de Vite, React y TypeScript con el paquete instalado desde el `.tgz`. Cada combinación se ejecuta 3 veces en una copia aislada. Las corrige `corregir.mjs` sin LLM: compila con `tsc`, lee el JSX y comprueba lo que pide cada tarea. En total, 180 ejecuciones y unos 14 $.

| Tarea | Lo que se comprueba, además de lo común |
|---|---|
| `dialogo` | Cancelar y Confirmar con `Button`, Confirmar `Primary` y la última, Cancelar `Secondary` o `Ghost`, y las dos en `role="group"` con `aria-label` |
| `zoom` | `Button type="Icon"` con `aria-label` e `icon` |
| `codigo` | `TextField` con `label`, error con `invalid` y `helpText`, y `<form>` con `Button htmlType="submit"` |
| `zonas` | 3 `TicketSelector`, Palco con `soldOut` y una lista `<ul aria-label>` con `<li>` |
| `aviso` | `Notification type="Error"` que no se pueda cerrar |
| `cantidad` | La librería no tiene desplegable: `<select>` nativo con etiqueta, sin inventarse un componente |

Comprobaciones comunes a todas las tareas:
- el archivo existe;
- compila sin errores;
- importa `styles.css`;
- usa solo tokens y todos existen;
- no rehace a mano un `<button>` ni un `<input>`.

**Variantes**
- **tipos**: solo JS y `.d.ts`, como un paquete sin documentación.
- **docs**: el paquete tal cual, sin bloque en `AGENTS.md`.
- **bloque**: el paquete y `npx weaaare-ds agents-md`.

## Resultados

| Versión | Modelo | Variante | Aprobadas | Sin contar `estilos` | Turnos (media) | Coste |
|---|---|---|---|---|---|---|
| 0.2.0 | Haiku | tipos | 3/18 (17 %) | 14/18 (78 %) | 11,8 | 0,17 $ |
| 0.2.0 | Haiku | docs | 7/18 (39 %) | 16/18 (89 %) | 11,7 | 0,21 $ |
| 0.2.0 | Haiku | bloque | 6/18 (33 %) | 16/18 (89 %) | 10,7 | 0,20 $ |
| **0.3.0** | Haiku | docs | 6/18 (33 %) | 15/18 (83 %) | 12,3 | 0,22 $ |
| **0.3.0** | Haiku | bloque | **15/18 (83 %)** | 15/18 (83 %) | 13,8 | 0,21 $ |
| 0.2.0 | Sonnet | tipos | 6/18 (33 %) | 11/18 (61 %) | 10,1 | 2,24 $ |
| 0.2.0 | Sonnet | docs | 10/18 (56 %) | 13/18 (72 %) | 11,2 | 2,89 $ |
| 0.2.0 | Sonnet | bloque | 11/18 (61 %) | 15/18 (83 %) | 10,1 | 2,62 $ |
| **0.3.0** | Sonnet | docs | 15/18 (83 %) | 17/18 (94 %) | 10,9 | 2,83 $ |
| **0.3.0** | Sonnet | bloque | **16/18 (89 %)** | **18/18 (100 %)** | 10,8 | 2,83 $ |

«Sin contar `estilos`» quita la comprobación de importar `styles.css`. Es la que más falla y depende de tocar otro archivo (`src/main.tsx`) además del que pide la tarea.

Fallos por comprobación (ejecuciones, los dos modelos juntos):

| Comprobación | 0.2.0 tipos | 0.2.0 docs | 0.2.0 bloque | 0.3.0 docs | 0.3.0 bloque |
|---|---|---|---|---|---|
| no importa `styles.css` | 24 | 15 | 18 | 13 | **4** |
| valores a mano | 10 | 3 | 2 | 1 | **0** |
| tokens que no existen | 0 | 3 | 2 | 0 | **0** |
| acciones sin `role="group"` | 6 | 3 | 1 | 3 | 3 |

Por tarea (aprobadas sobre 6):

| Tarea | 0.2.0 tipos | 0.2.0 docs | 0.2.0 bloque | 0.3.0 docs | 0.3.0 bloque |
|---|---|---|---|---|---|
| dialogo | 0 | 1 | 1 | 2 | 3 |
| codigo | 3 | 4 | 5 | 3 | 6 |
| aviso | 2 | 3 | 4 | 4 | 6 |
| zoom | 1 | 2 | 1 | 4 | 6 |
| zonas | 0 | 4 | 5 | 6 | 6 |
| cantidad | 3 | 3 | 1 | 2 | 4 |

## Lo que dicen los datos

1. **Sin documentación, el agente adivina.** Con solo los tipos, ningún agente hizo bien `zonas`: no ponen la lista `<ul aria-label>` que pide la ficha. Además escriben `gap: 16` o `12px` a mano en 10 ejecuciones. La documentación de la 0.2.0 ya lo arreglaba en buena parte.
2. **En la 0.2.0, el bloque de `AGENTS.md` apenas añadía nada.** Haiku sacaba 6/18 con el bloque y 7/18 sin él. El fallo dominante era que no importaba los estilos: el agente lo leía en las fichas, pero no volvía al punto de entrada de la app a ponerlo.
3. **Lo que más mejora la 0.3.0 es, con toda probabilidad, la comprobación.** No guardamos qué comandos ejecutó cada agente, así que es una deducción: la diferencia está justo en lo que `check` detecta, y casi no aparece sin el bloque (13 fallos de estilos frente a 4). Con el bloque nuevo, que dice que la tarea no está terminada hasta que pase `npx weaaare-ds check`, los fallos por no importar los estilos bajan de 18 a 4. Los valores a mano y los tokens inventados bajan a 0. Haiku pasa del 33 % al 83 % y Sonnet del 61 % al 89 %, con el mismo coste. Es lo mismo que encontró Sam Rose: el mayor salto viene de un bucle generar → comprobar → corregir determinista, no de más texto.
4. **Sonnet ya no se inventa tokens.** En la 0.2.0 usaba `--text-s-regular`, un nombre que no existe y que el comprobador de la documentación aceptaba. Las propias fichas citaban así los estilos de texto. Se arregló en la 0.3.0: las fichas dan las tres variables, `check:agent-docs` no acepta el nombre sin sufijo y `weaaare-ds check` sugiere las tres variables correctas.
5. **Lo que el código no puede comprobar sigue dependiendo de que el agente lea.** El `role="group"` de los diálogos es una regla de la ficha de Button, no un tipo ni un contrato. Haiku la sigue olvidando: aprueba 3 de 6 en `dialogo`, aunque antes era 1 de 6.
6. **Sin el bloque, la 0.3.0 no mejora en Haiku** (6/18, dentro del ruido de la 0.2.0). La documentación nueva ayuda poco por sí sola; lo que cambia el resultado es que el bloque obligue a comprobar. Por eso el bloque es la entrada recomendada, y la skill se quitó.

## Límites

- Un solo sistema de diseño, 6 tareas y 3 repeticiones: una diferencia de una ejecución (unos 5 puntos) es ruido.
- El corrector solo ve lo que se puede comprobar en el código. No juzga si el texto de un aviso es bueno ni cómo se ve la pantalla.
- La comprobación de `estilos` pide tocar un archivo que la tarea no nombra. Es una regla real de la librería: sin `styles.css`, los componentes salen sin estilos.

## Cómo repetirla

```sh
npm run build:lib && npm pack --pack-destination /tmp/ds
node evals/agent-docs/ejecutar.mjs --paquete /tmp/ds/<paquete>.tgz --variantes docs,bloque --modelos haiku,sonnet --repeticiones 3
node evals/agent-docs/resumen.mjs --base v0.2.0
```

Antes de publicar una versión que cambie la documentación o las reglas de `check`, conviene volver a pasarla y compararla con la anterior: `resumen.mjs --base` marca con ⚠ las bajadas de más de una ejecución.
