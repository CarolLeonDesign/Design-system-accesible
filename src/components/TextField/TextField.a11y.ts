import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de TextField. Ver la skill /figma-to-code. */
export default {
  component: 'TextField',
  approval: { approvedBy: 'Carol', date: '2026-12-23' },
  apg: {
    pattern: null,
    reason: 'La APG no tiene patrón para un campo de texto de una línea: se usa el <input> nativo con <label>, la guía de nombres y descripciones de la APG y WCAG.',
    consultedOn: '2026-12-23',
  },
  nativeElement: '<input> nativo con <label for>. No lleva ningún role.',
  roles: [
    { part: 'Etiqueta (Label)', element: 'label', attrs: ['for'], notes: 'Siempre visible. Da el nombre al campo.' },
    { part: 'Campo (Input)', element: 'input', attrs: ['aria-describedby', 'aria-invalid="true" en error'] },
    { part: 'Texto de ejemplo / valor', element: 'input', attrs: ['placeholder'], notes: 'Solo un ejemplo: nunca sustituye a la etiqueta.' },
    { part: 'Icono de ayuda / error', element: 'svg', attrs: ['aria-hidden="true"'] },
    { part: 'Texto de ayuda (Help text)', element: 'p', notes: 'Se enlaza con aria-describedby. En error es el mensaje y se muestra siempre.' },
  ],
  states: [
    { attr: 'aria-invalid', rule: '"true" solo con invalid; sin él no se pone.' },
    { attr: 'disabled', rule: 'Atributo nativo en el estado Disable: no recibe el foco.' },
    { attr: 'required', rule: 'Atributo nativo en campos obligatorios; la etiqueta lo dice además en texto.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'Entra en el campo y sale de él.', story: 'Teclado' },
    { keys: ['Shift+Tab'], action: 'Vuelve al elemento anterior.', story: 'Teclado' },
    { keys: ['Enter'], action: 'Envía el formulario que contiene el campo.', story: 'CodigoPromocional' },
  ],
  focus: [
    'El componente no mueve el foco.',
    'Si al enviar hay errores, el formulario lleva el foco al primer campo erróneo (con ref): así se oyen el nombre, «no válido» y el mensaje.',
    'Si se envía con Enter desde ese mismo campo, el foco no cambia: el formulario anuncia el mensaje en una región role="status".',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Etiqueta y ayuda enlazadas con el campo.' },
    { id: '3.3.2', name: 'Etiquetas o instrucciones', level: 'A', how: 'Etiqueta visible siempre; los obligatorios lo dicen en la etiqueta.' },
    { id: '3.3.1', name: 'Identificación de errores', level: 'A', how: 'aria-invalid y mensaje en texto, con icono y borde de 2px. Si el mensaje llega vacío, se muestra «Revisa este campo.».' },
    { id: '3.3.3', name: 'Sugerencias ante errores', level: 'AA', how: 'El mensaje dice cómo corregirlo.' },
    { id: '1.3.5', name: 'Identificar el propósito de la entrada', level: 'AA', how: 'Quien lo usa pasa autocomplete en los datos personales.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Input nativo.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Input nativo.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Focus style.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'El error usa texto, icono y grosor, además del color.' },
    { id: '1.4.3', name: 'Contraste mínimo', level: 'AA', how: 'Sobre superficie blanca: etiqueta y placeholder 4,54:1; mensaje de error ≥ 6:1. La etiqueta no llega sobre fondos grises (Surface/Sunken, 3,70:1).' },
    { id: '1.4.11', name: 'Contraste sin texto', level: 'AA', how: 'Borde 4,54:1.' },
    { id: '1.4.12', name: 'Espaciado del texto', level: 'AA', how: 'Altura mínima, no fija.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: '40px (S) y 48px (M) de alto.' },
  ],
  deviations: [
    {
      apg: 'La ficha de Figma pide que un error tenga siempre mensaje, pero no define un texto por defecto.',
      decision: 'Si hay invalid y helpText está vacío, se muestra «Revisa este campo.».',
      reason: 'Un campo en rojo sin texto incumple 3.3.1.',
      approvedBy: 'Carol',
      date: '2026-12-23',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: al entrar se oyen la etiqueta y la ayuda.',
    'Al validar un código incorrecto, el foco vuelve al campo y se oyen «no válido» y cómo corregirlo.',
    'Zoom al 200 % y 320 px, y espaciado de texto aumentado: nada se corta.',
  ],
} satisfies A11yContract;
