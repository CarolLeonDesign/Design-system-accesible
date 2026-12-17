# La ficha MDX (`<Nombre>.mdx`)

Es la versión en Storybook de la ficha *Documentation <Nombre>* de Figma: mismos apartados, mismo orden y mismos textos (adaptados a código). Referencia viva: `src/components/SmallTab/SmallTab.mdx` y `src/components/Button/Button.mdx`.

- `<Meta of={Stories} />`: la ficha sustituye a autodocs; no pongas `tags: ['autodocs']` en las historias.
- Solo bloques del sistema y tokens. Nada de estilos en línea con valores en crudo.
- Esta ficha también es la documentación que llevan los agentes de los proyectos que instalan el paquete: `scripts/build-agent-docs.mjs` la convierte en `lib/docs/components/<Nombre>.md`. Escribe las reglas en texto («debe», «no uses») y no solo en los ejemplos. Si usas un bloque nuevo, comprueba con `npm run build:lib && npm run check:agent-docs` que se convierte bien.
- En el JSDoc del componente añade `@alias` con los otros nombres con que se suele buscar (`@alias Input, Campo de texto`): `npx weaaare-ds docs Input` lleva a la ficha y `npx weaaare-ds check` sugiere el componente si alguien importa ese nombre.
- Español de España, «la persona usuaria», ejemplos del flujo de compra de Teatro Lara (ver `figma-component/references/writing-guide.md`).

## Estructura
| # | Apartado | Bloques |
|---|----------|---------|
| 1 | `# Nombre` + descripción + contexto de uso | Texto. Enlace a Figma si se tiene. |
| 2 | Ejemplo interactivo | `<Canvas of={Stories.X} />` + `<Controls of={Stories.X} />` |
| 3 | `## Anatomía` | `<Anatomy parts={[…]}>` con el componente vivo; nombres de capa de Figma |
| 4 | `## Variantes y estados` | Un `###` por eje (variante, talla, superficie) con **Uso** y `<Canvas of>`; estados con `<Canvas of>` |
| 5 | `## Espaciado y dimensiones` | `<DocTable>` Elemento · Valor · Token |
| 6 | `## Tokens y propiedades` | `<TokenTable>` por estado; `<DocTable>` «Propiedades de Figma y props de código» |
| 7 | `## Guías de accesibilidad` | `<A11yContractDoc contract={contract} />` + `<Canvas of={Stories.Teclado} />` + notas propias de la ficha de Figma |
| 8 | `## Do's y Don'ts` | `<DosAndDonts>` |
| 9 | `## 📋 Criterios de aceptación (QA)` | `<Acceptance>`; incluye las `manualChecks` del contrato |

Bloques: `src/docs/blocks/component-blocks.tsx` (`TokenTable`, `DocTable`, `Example`, `Anatomy`, `DosAndDonts`, `Acceptance`, `A11yContractDoc`) y `A11yNote` de `src/docs/blocks/blocks.tsx` (para avisos y temas pendientes de decidir en Figma).

## Apartado de accesibilidad
`<A11yContractDoc contract={contract} />` pinta, desde el contrato:
1. el sello del patrón APG con enlace, fecha de consulta y elemento nativo;
2. la tabla de **teclado** (tecla · acción · obligatoria u opcional · historia);
3. la tabla de **roles, estados y propiedades** por parte;
4. la **gestión del foco**;
5. los **criterios WCAG** con nivel y cómo se cumplen;
6. las **desviaciones aprobadas**, si hay.

No copies esa información a mano en el MDX: si cambia, se cambia el contrato. Debajo puedes añadir notas que no sean del contrato (contrastes concretos, temas pendientes en Figma con `<A11yNote>`).

## Cuidado visual
- Cada `<Canvas>` muestra una historia real, no capturas.
- Los ejemplos sobre fondo oscuro usan `<Example surface="dark">`.
- Comprueba la ficha en Storybook a ancho normal y a 320 px: tablas con scroll horizontal propio (`ds-doc__scroll`), nada cortado ni solapado.
