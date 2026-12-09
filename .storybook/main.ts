import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    // Los títulos de los componentes se derivan de la carpeta: src/components/Button → Componentes/Button
    { "directory": "../src/components", "files": "**/*.stories.@(js|jsx|mjs|ts|tsx)", "titlePrefix": "Componentes" }
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    // Fuerza :hover, :active y :focus-visible para documentar los estados de Figma sin una prop State
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/react-vite",
  // Orden de la barra lateral. Fundamentos sigue el orden de los frames de Figma.
  "storySorts": [
    {
      "order": [
        "Introducción",
        "Fundamentos",
        [
          "Tipografía",
          "Color primitivo",
          "Color semántico",
          "Accesibilidad del color",
          "Elevaciones",
          "Iconos",
          "Espaciado",
          "Radios y bordes",
          "Foco"
        ],
        "Componentes",
        [
          "Button",
          "Icon",
          "NavBar",
          "DateHourSelector",
          "Availability",
          "TicketSelector",
          "SmallTab",
          "MapZones",
          "MapSeats",
          "SeatsTypes",
          "Tooltip",
          "TimerAdvice",
          "Ticket",
          "Notification",
          "TextField"
        ]
      ]
    }
  ]
});
