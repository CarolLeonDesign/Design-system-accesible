/**
 * Enlace al nodo de Figma de un componente para la pestaña «Design» (addon-designs).
 * El id es el del component set en el archivo «Proyecto - Curso weAAAre»; en la URL va con `-`.
 */
const FIGMA_FILE = 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre';

export const figmaDesign = (nodeId: string) => ({
  type: 'figma' as const,
  url: `${FIGMA_FILE}?node-id=${nodeId.replace(':', '-')}`,
});
