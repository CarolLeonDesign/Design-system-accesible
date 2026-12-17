<!-- BEGIN:weaaare-ds-agent-rules v{{version}} -->
# {{package}} {{version}}

Este proyecto construye su interfaz con `{{package}}`. Su documentación, de la versión instalada, está en `{{docsRoot}}/`: prefiérela a lo que recuerdes.

**Una tarea de interfaz no está terminada hasta que `npx weaaare-ds check` pase sin errores.** Corrige también sus avisos o explica por qué no aplican.

## Antes de escribir código

- Lee la ficha del componente: `npx weaaare-ds docs <Componente>` (o `{{docsRoot}}/components/<Componente>.md`). Tiene las props con sus valores exactos, ejemplos, accesibilidad y do's y don'ts.
- Busca en toda la documentación: `npx weaaare-ds search <texto>`. Tokens: `npx weaaare-ds tokens <filtro>`.
- Si un componente no está en la lista de abajo, no existe en la librería.

## Reglas

{{rules}}

## Componentes

{{components}}

Fundamentos (color, tipografía, espaciado, foco…): {{foundations}}
<!-- END:weaaare-ds-agent-rules -->
