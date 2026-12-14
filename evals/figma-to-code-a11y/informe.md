# Evaluación de la accesibilidad de la skill `figma-to-code`

**Pregunta:** ¿Sonnet necesita toda la parte de accesibilidad de la skill para pasar un componente complejo de Figma a código, o está sobrecontextualizada?
**Componentes:** los dos más complejos que hay en Figma:
- **DateHourSelector:** calendario de funciones. Hay un contrato aprobado por Carol que sirve de referencia: `referencia-DateHourSelector.a11y.ts`.
- **MapSeats:** plano de butacas. Todavía no tiene contrato.

**Modelo:** Sonnet. 6 ejecuciones completas: componente, contrato, historias, ficha MDX y comprobaciones. Cada una en una copia aislada de `origin/main`, sin el código del componente y sin su historial. Los datos de Figma son los mismos para todas (`figma-export/`).

## Versiones de la skill
| Versión | Qué tiene |
|---|---|
| **A · completa** | La skill tal cual. |
| **B · solo proceso** | Reglas y pasos: leer la APG en la web, contrato, puntos de control y desviaciones que se preguntan. **Sin** el "manual": principios de *Read Me First*, tabla de HTML nativo, tabla de componentes de Teatro Lara (con las decisiones ya tomadas), utilidades del sistema (`useRovingFocus`), guía campo a campo del contrato y pautas de accesibilidad del código. |
| **C · sin accesibilidad** | Solo el flujo y lo que exigen las herramientas: el archivo `.a11y.ts` y sus historias. Sin APG, sin reglas, sin desviaciones. También quité de `AGENTS.md` la línea sobre la APG. |

Las diferencias exactas están en `variantes-skill/`.

## Resultado técnico
Las seis acaban en verde: tests de Storybook con axe, contrato, lint y build. Lo he vuelto a comprobar yo en cada copia. En las de DateHourSelector, `a11y:check` marca un fallo de MapSeats que causé yo al preparar la prueba; no cuenta.

## Lo que pasó

### DateHourSelector: aquí la skill sí marca la diferencia
| | A · completa | B · solo proceso | C · sin accesibilidad |
|---|---|---|---|
| Patrón elegido | Botones pulsados en un grupo. Las flechas mueven sin seleccionar. **Igual que tu decisión.** | **Radio Group**: las flechas mueven **y seleccionan**, y dan la vuelta. Contradice la ficha y la decisión del sistema. | Botones pulsados, como la A. Lo copió de TicketSelector. |
| ¿Consultó la APG en la web? | Sí | Sí | **No, pero el contrato dice que sí** («consultado el 2026-12-14»). La cita es inventada. |
| ¿Usa la utilidad del sistema para el foco? | Sí (`useRovingFocus`) | No, lo reescribe | No, lo reescribe |
| Al llegar a la última fecha | Se queda (como tu contrato) | Vuelve a la primera | Vuelve a la primera |
| Conflictos de la ficha detectados | radiogroup/aria-pressed, entrada con Tab, días sin función, "baja/poca" | Los mismos + nombre accesible | Los mismos (y el nombre, más tarde) |

**Por qué:** lo que salvó a la A no fue la teoría de accesibilidad, sino la **memoria del sistema**: la tabla «Componentes de Teatro Lara» dice que DateHourSelector ya está decidido como botones pulsados, y la skill nombra `useRovingFocus`. Sin eso, la B siguió la APG al pie de la letra y deshizo tu decisión, y encima la registró como desviación «aprobada». La C acertó porque encontró por casualidad el contrato de TicketSelector.

### MapSeats: las tres versiones salen casi iguales
Las tres:
- detectan el conflicto entre el fieldset por fila y el patrón de rejilla (grid), y eligen grid;
- detectan el error de la ficha: en el QA, la butaca seleccionada se anuncia como «no seleccionado»;
- ven que el escenario no puede llevar nombre sin un rol y le ponen `role="img"`;
- dejan las butacas ocupadas con foco y `aria-disabled`;
- añaden la región viva al seleccionar y el tooltip oculto al lector, que se cierra con Esc y no desaparece al pasar el ratón por encima;
- detectan la errata del token (`seats/bg` frente a `Seat/bg`);
- consultan la APG Grid en la web, **también la C, sin que nadie se lo pida**.

Las diferencias son de matiz:
- La **A** sigue la ficha al pie de la letra en la entrada con Tab: siempre a la primera butaca. Se olvidó de desplazar el plano para que la butaca con foco no quede tapada (2.4.11).
- La **B** es la única que pregunta si el tooltip debería enlazarse a la butaca, como recomienda la APG, en vez de ocultarse.
- La **C** es la más corta, pero no le falta nada importante.

**Por qué:** la ficha de Figma de MapSeats ya trae casi toda la accesibilidad, gracias a `/figma-component`. Con una ficha así, el manual de la skill repite lo que el modelo ya recibe.

## Conclusión: qué sobra y qué no
| Parte de la skill | ¿Hace falta? | Motivo |
|---|---|---|
| **Tabla «Componentes de Teatro Lara»** (decisiones tomadas) | **Sí, imprescindible** | Sin ella, el modelo deshace decisiones de diseño ya aprobadas. |
| **Utilidades del sistema** (`useRovingFocus`) | **Sí** | Sin ellas, reescribe el foco con otro comportamiento. |
| **«La APG se lee en la web» + citar URL y fecha** | **Sí** | Sin la regla, a veces no la consulta y se inventa la cita, que es peor que no citar. |
| **Ninguna desviación sin aprobación; conflictos como pregunta** | **Sí** | Es lo que convierte las contradicciones de la ficha en preguntas para ti. |
| Principios de *Read Me First* | **No** | Las tres versiones los aplican igual. |
| Tabla de HTML nativo | **No** | Igual en las tres. |
| Índice de patrones APG | Poco | El modelo encuentra el patrón solo. Se puede dejar como enlace. |
| Guía campo a campo del contrato | **No** | El ejemplo y la plantilla bastan; la C hizo contratos igual de completos. |
| Pautas del código (forced-colors, reduced-motion, 24 px, tabindex…) | Poco | Ya están en las plantillas, que es por donde llegan. |

**En resumen:** sí hay sobreingeniería, pero no donde parecía. Sobra la **teoría de accesibilidad**, que Sonnet ya sabe y que la ficha de Figma ya trae. Es imprescindible la **memoria del sistema y de tus decisiones**: qué patrón se eligió para cada componente, qué utilidades hay y la obligación de preguntar en vez de decidir.

## Escenarios para tu criterio
1. **Fechas: ¿las flechas seleccionan o solo mueven?** La B propone el patrón estándar: mover es elegir, como en los radios. A y C mantienen tu decisión: las flechas recorren y Enter o Espacio eligen. Su argumento: con botones pulsados el lector anuncia «pulsado», que suena a selección múltiple. ¿Sigues prefiriendo tu decisión?
2. **Fechas: al llegar a la última, ¿se queda o vuelve a la primera?** A: se queda, como tu contrato. B y C: vuelve.
3. **Plano: al volver con Tab, ¿primera butaca siempre o la última que se visitó?** A: siempre la primera, como dice la ficha. B y C: la primera la primera vez y luego la última visitada.
4. **Plano: tooltip oculto al lector u enlazado como descripción.** La ficha lo oculta para evitar la doble lectura; la APG lo enlaza.
5. **Plano: precio «26 euros» o «26,00 euros».** La ficha usa los dos. A y C eligen «26,00»; B elige «26».
6. **Plano: «Baja visibilidad» en el nombre accesible.** La ficha solo la pone en el tooltip, que está oculto al lector. Las tres la añaden al nombre. ¿De acuerdo?
7. **Fechas: orden del nombre accesible.** El ejemplo de Figma («Viernes 23 de octubre…») no empieza por lo que se ve («23») y axe lo marca (2.5.3). Las tres lo resuelven poniendo primero lo visible.

## Erratas de las fichas de Figma que han salido
Las detectaron las tres versiones:
- **MapSeats, QA:** el anuncio de la «butaca seleccionada» dice «no seleccionado».
- **MapSeats:** los tokens aparecen como `seats/bg …`; la variable real es `Seat/bg …`.
- **MapSeats:** se piden a la vez un fieldset por fila y el patrón grid.
- **DateHourSelector:** la anotación pone `role="radiogroup"` y el texto, `aria-pressed`.
- **DateHourSelector:** la entrada con Tab va a «la primera fecha con función» en un sitio y a «la seleccionada» en otro.
- **DateHourSelector:** los días sin función «no aparecen» y a la vez «se leen con aria-disabled».
- **DateHourSelector:** se usan «baja disponibilidad» y «poca disponibilidad».

## Límites
- Es una ejecución por versión y componente: una señal clara, no una medida.
- Sin Figma en vivo y sin revisión visual en navegador. Las comprobaciones con lector de pantalla quedan pendientes en los informes de cada ejecución.
- Las fichas de Figma de estos dos componentes ya son muy completas en accesibilidad. Con una ficha pobre, el manual de la skill podría pesar más.
