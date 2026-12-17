import type { TokenSection } from '../../../src/docs/token-usage';

export type { UsedToken, TokenGroup, TokenSection } from '../../../src/docs/token-usage';

/**
 * Addon local «Tokens»: comparte los nombres entre el preview (que lee el CSS de los componentes)
 * y el manager (donde está la pestaña).
 */
export const ADDON_ID = 'weaaare/tokens';
export const PANEL_ID = `${ADDON_ID}/panel`;

export const EVENTS = {
  /** manager → preview: pide los tokens de la variante que muestra una historia. */
  REQUEST: `${ADDON_ID}/request`,
  /** preview → manager: los tokens de la variante, al pedirlos y cada vez que la historia se vuelve a pintar. */
  RESPONSE: `${ADDON_ID}/response`,
} as const;

export type TokensRequest = { component: string; storyId: string };
export type TokensResponse = TokensRequest & { sections: TokenSection[] };
