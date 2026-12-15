/**
 * Addon local «Tokens»: comparte los nombres entre el preview (que lee el CSS de los componentes)
 * y el manager (donde está la pestaña).
 */
export const ADDON_ID = 'weaaare/tokens';
export const PANEL_ID = `${ADDON_ID}/panel`;

export const EVENTS = {
  /** manager → preview: pide los tokens que usa un componente. */
  REQUEST: `${ADDON_ID}/request`,
  /** preview → manager: los tokens del componente pedido. */
  RESPONSE: `${ADDON_ID}/response`,
} as const;

/** Un token usado por el componente, con su nombre de Figma, su variable CSS y su valor final. */
export type UsedToken = {
  /** Nombre en Figma (`Button/Primary/bg`) */
  name: string;
  cssVar: string;
  /** Valor final resuelto. Vacío en los estilos de texto, que tienen tres variables. */
  value: string;
  /** Variable de Figma a la que apunta, si es un alias. */
  alias: string | null;
  kind: 'color' | 'size' | 'other';
  /** Estados en los que se aplica (`Default`, `Hover`, `Focus`…). */
  states: string[];
};

/** Tokens de una misma clase (Color, Espaciado…) dentro de una sección. */
export type TokenGroup = { title: string; items: UsedToken[] };

/** Una variante o combinación de modificadores del componente: «Primary», «Secondary · On dark», «Size L»… */
export type TokenSection = { title: string; groups: TokenGroup[] };

export type TokensResponse = { component: string; sections: TokenSection[] };
