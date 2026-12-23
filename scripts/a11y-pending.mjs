/**
 * Componentes que aún no se han adaptado al estándar de accesibilidad. Se van quitando a medida
 * que se auditan con /figma-to-code. No añadas componentes nuevos aquí.
 * Lo usan scripts/check-a11y-contracts.mjs y la documentación para agentes (scripts/build-agent-docs.mjs).
 */
export const pendingA11y = new Set([
  'SeatsTypes',
  'TextField',
  'TimerAdvice',
]);

/**
 * Carpetas de src/components que en el sistema no son componentes sino fundamentos: no llevan contrato.
 * Su regla de accesibilidad se escribe en su página de Fundamentos (Icon → «Iconos»).
 */
export const foundations = new Set(['Icon']);

/**
 * Piezas que no funcionan solas: no llevan contrato propio y se auditan con el componente en el que aparecen.
 * Cada entrada dice cuál es (tiene que tener contrato).
 */
export const parts = new Map([['Availability', 'DateHourSelector']]);
