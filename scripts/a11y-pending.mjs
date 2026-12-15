/**
 * Componentes que aún no se han adaptado al estándar de accesibilidad. Se van quitando a medida
 * que se auditan con /figma-to-code. No añadas componentes nuevos aquí.
 * Lo usan scripts/check-a11y-contracts.mjs y la documentación para agentes (scripts/build-agent-docs.mjs).
 */
export const pendingA11y = new Set([
  'Availability',
  'Icon',
  'MapSeats',
  'MapZones',
  'NavBar',
  'Notification',
  'SeatsTypes',
  'TextField',
  'Ticket',
  'TimerAdvice',
  'Tooltip',
]);
