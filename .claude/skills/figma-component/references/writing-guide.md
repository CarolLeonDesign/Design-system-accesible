# Cómo se escriben los textos de la ficha

## Tono
- Español de España, claro y directo. Habla de **"la persona usuaria"** (no "el usuario").
- Frases cortas. Cada punto empieza con un concepto en negrita seguido de dos puntos: `**Etiqueta siempre visible:** Mantén…`.
- Los ejemplos salen del flujo real de compra de **Teatro Lara**: fecha y hora, zona, butacas, resumen, código promocional, pago. Ejemplos de botón: "Seleccionar butacas", "Ir al pago". Ejemplos de valor: "TEATRO2026".
- Los tokens, estilos y propiedades se citan con su nombre exacto de Figma (`Surface/Default`, `Text/S/Regular`, `With help text`).
- Las medidas se dan en px y además con el token: "Gap 4px" + chip `Spacing/4`.
- Los criterios WCAG 2.2 se citan con su número, y el nivel cuando aporte: `(1.4.3 · 1.4.11)`, `Tiempo ajustable (2.2.1 · Nivel A)`.

## Plantillas por apartado
1. **Descripción**: "El componente **X** permite/es/informa… [qué hace y su comportamiento clave]." Contexto: "En el proceso de compra se usa en [pantalla] para [tarea]."
2. **Anatomía**: "N. **Parte (NombreDeCapa):** función (estilo o token principal)." La nota explica las propiedades de texto y los booleanos.
3. **Variantes**: el subtítulo resume los ejes ("dos tallas, cinco estados y…"). Cada fila explica *cuándo* usar cada valor ("**M (48px):** formularios principales y pantallas táctiles. Recomendada por defecto."). La leyenda de estados dice *qué cambia visualmente* en cada uno.
4. **Espaciado**: una frase por medida (gap, padding vertical y horizontal, alto por talla, radio, borde, tamaño de icono, tipografía), cada una con su chip de token.
5. **Tokens**: subtítulo "Tokens semánticos aplicados por estado." o "…por variante y estado.". El uso de cada propiedad en una frase.
6. **Accesibilidad**: de 3 a 5 grupos, elegidos de la tabla de abajo según el tipo de componente.
7. **Do's**: de 2 a 4 recomendaciones, cada una con su ejemplo.
8. **Don'ts**: de 2 a 4 errores comunes, cada uno con su par incorrecto/correcto.
9. **QA**: criterios **comprobables** (qué hacer → qué debe pasar), agrupados en Estructura y semántica · Estados (y errores) · Teclado · Lectores de pantalla · Reflujo y texto.

## Accesibilidad según el tipo de componente
| Tipo | Grupos y criterios habituales |
|------|-------------------------------|
| Botón / enlace | Semántica `<button>` frente a `<a>` (4.1.2) · Nombre accesible y botón solo icono con `aria-label` (2.5.3 · 1.1.1) · Foco visible (2.4.7 · 2.4.11) · Tamaño del objetivo (2.5.8) · Contraste (1.4.3 · 1.4.11) |
| Campo de texto | Etiqueta e instrucciones (1.3.1 · 3.3.2) · Errores con `aria-invalid` y `aria-describedby` (3.3.1 · 3.3.3 · 1.4.1) · Contraste · Foco y tamaño · Autocompletado (1.3.5) |
| Tarjeta o selector (opción única o múltiple) | Grupo con `role="radiogroup"` o `fieldset` + `legend` (1.3.1 · 4.1.2) · Nombre accesible completo (precio, disponibilidad) · Estado seleccionado con `aria-checked` o `aria-pressed` · No depender solo del color (1.4.1) · Teclado con flechas o Tab |
| Pestañas | `role="tablist"`, `tab` y `tabpanel`, con `aria-selected` y `aria-controls` (1.3.1 · 4.1.2) · Flechas entre pestañas y Tab al panel (2.1.1) · Foco visible |
| Aviso o notificación | Región viva `role="status"` o `alert` según la urgencia (4.1.3) · Icono más texto, no solo color (1.4.1) · Que no robe el foco · Cierre accesible |
| Temporizador | Tiempo ajustable y aviso previo (2.2.1) · Anuncio que no satura (`aria-live="polite"` en los hitos) · Pausa y ampliación |
| Navegación / cabecera | Landmarks `header` y `nav` con `aria-label` (1.3.1) · Enlace de salto (2.4.1) · Página actual con `aria-current` · Orden de foco (2.4.3) |
| Mapa o plano interactivo | Alternativa en lista o tabla (1.1.1 · 1.3.1) · Teclado completo (2.1.1) · No depender del color (1.4.1) · Zoom y reflujo (1.4.10) |

En todos los casos:
- calcula el contraste con los valores reales de las variables y escribe la relación ("4,5:1 (AA)");
- documenta el foco con `Focus style`;
- recuerda la reflexión al 200 % / 320 px y el espaciado de texto (1.4.12).

## Ejemplo de criterio de QA bien escrito
> **Error accesible**
> Con un código incorrecto, el campo tiene `aria-invalid="true"`, muestra el icono y el mensaje, y el lector anuncia "Código, no válido, El código no es válido…".

Mal: "El error debe ser accesible." No se puede comprobar.
