import type { TokenSection } from '../../../src/docs/token-usage';

export type { UsedToken, TokenGroup, TokenSection } from '../../../src/docs/token-usage';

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

export type TokensResponse = { component: string; sections: TokenSection[] };
