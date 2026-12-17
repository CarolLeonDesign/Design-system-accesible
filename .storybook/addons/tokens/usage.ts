import { tokensOfVariant as fromSources, type ElementClasses, type TokenSection } from '../../../src/docs/token-usage';

/**
 * CSS y TSX publicados de cada componente. La lógica está en src/docs/token-usage.ts, que comparte
 * con la documentación para agentes del paquete. Se ignoran historias, documentación y tests.
 */
const sources = import.meta.glob<string>(
  ['../../../src/components/*/*.css', '../../../src/components/*/*.tsx', '!**/*.stories.*', '!**/*.docs.*'],
  { query: '?raw', import: 'default', eager: true },
);

export const tokensOfVariant = (component: string, elements: ElementClasses[]): TokenSection[] =>
  fromSources(component, sources, elements);
