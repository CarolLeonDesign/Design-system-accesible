/*
 * ARCHIVO GENERADO: no lo edites a mano.
 * Origen: Figma "Proyecto - Curso weAAAre" (exportado 2026-12-14T13:16:55.759Z).
 * Para actualizarlo: vuelve a exportar tokens/figma-variables.json y ejecuta `npm run tokens`.
 */
export interface Token {
  /** Nombre de la variable en Figma */
  name: string;
  /** Colección de Figma */
  collection: string;
  type: 'COLOR' | 'FLOAT' | 'STRING';
  /** Variable CSS */
  cssVar: string;
  /** Valor final, resuelto a través de los alias */
  value: string;
  /** Valor en px tal como está en Figma (solo medidas) */
  px?: number;
  /** Variable de Figma a la que apunta, si es un alias */
  alias: string | null;
  scopes: string[];
  description: string;
}

export interface EffectStyle {
  name: string;
  cssVar: string;
  css: string;
  description: string;
}

export interface TextStyle {
  name: string;
  fontFamily?: string;
  fontSize?: string;
  lineHeight?: string;
  fontWeight?: string;
  fontStyle: 'normal' | 'italic';
  textDecoration: 'none' | 'underline';
  textTransform: 'none' | 'uppercase';
  /** Valores en Figma, en px */
  figma: { fontStyle: string; fontSize: number; lineHeight: number };
}

export const figmaSource = {
  "fileKey": "PRuMLMUFA37ZjOFAmy5YD4",
  "fileName": "Proyecto - Curso weAAAre",
  "exportedAt": "2026-12-14T13:16:55.759Z"
} as const;

export const tokens: Token[] = [
  {
    "name": "Primary/400",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--primary-400",
    "value": "#701710",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Primary/300",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--primary-300",
    "value": "#A32117",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Primary/200",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--primary-200",
    "value": "#D52B1E",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Primary/100",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--primary-100",
    "value": "#FF3324",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Primary/50",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--primary-50",
    "value": "#FFD6D3",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Neutral/White",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--neutral-white",
    "value": "#FFFFFF",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Neutral/Black",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--neutral-black",
    "value": "#000000",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Grey/100",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--grey-100",
    "value": "#E8E8E8",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Grey/200",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--grey-200",
    "value": "#C6C6C6",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Grey/300",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--grey-300",
    "value": "#A0A0A0",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Grey/400",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--grey-400",
    "value": "#767676",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Grey/500",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--grey-500",
    "value": "#252525",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Seats/Pink",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--seats-pink",
    "value": "#D53186",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Seats/Blue",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--seats-blue",
    "value": "#22799B",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Seats/Purple",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--seats-purple",
    "value": "#7145D6",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Seats/Green",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--seats-green",
    "value": "#577A27",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Info/Dark",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-info-dark",
    "value": "#006AC8",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Info/Light",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-info-light",
    "value": "#D5F5FF",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Success/Dark",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-success-dark",
    "value": "#17884A",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Success/Light",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-success-light",
    "value": "#DDFFD5",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Warning/Dark",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-warning-dark",
    "value": "#BB8E17",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Warning/Light",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-warning-light",
    "value": "#FFF3D5",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Error/Dark",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-error-dark",
    "value": "#B60E01",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Status/Error/Light",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--status-error-light",
    "value": "#FFD5D5",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Grey/50",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--grey-50",
    "value": "#F8F9FA",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Special color/Movilidad reducida",
    "collection": "Colores primitivos",
    "type": "COLOR",
    "cssVar": "--special-color-movilidad-reducida",
    "value": "#202072",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Surface/Default",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-default",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Surface/Sunken",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-sunken",
    "value": "#E8E8E8",
    "alias": "Grey/100",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Surface/Disabled",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-disabled",
    "value": "#C6C6C6",
    "alias": "Grey/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Text/Primary",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--text-primary",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Text/Secondary",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--text-secondary",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Text/Disabled",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--text-disabled",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Text/Inverse",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--text-inverse",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Interaction/Focus/Ring outer",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--interaction-focus-ring-outer",
    "value": "#000000",
    "alias": "Neutral/Black",
    "scopes": [
      "STROKE_COLOR",
      "EFFECT_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Interaction/Focus/Ring inner",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--interaction-focus-ring-inner",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "STROKE_COLOR",
      "EFFECT_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Interaction/General interaction/Hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--interaction-general-interaction-hover",
    "value": "#A32117",
    "alias": "Primary/300",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Interaction/General interaction/Text link",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--interaction-general-interaction-text-link",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Interaction/General interaction/Text link hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--interaction-general-interaction-text-link-hover",
    "value": "#A32117",
    "alias": "Primary/300",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Primary/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-primary-bg",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Primary/bg hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-primary-bg-hover",
    "value": "#A32117",
    "alias": "Primary/300",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Primary/bg focus",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-primary-bg-focus",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Primary/bg pressed",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-primary-bg-pressed",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Primary/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-primary-text",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On light/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-light-bg",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On light/bg hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-light-bg-hover",
    "value": "#E8E8E8",
    "alias": "Grey/100",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On light/bg pressed",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-light-bg-pressed",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On light/bg focus",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-light-bg-focus",
    "value": "#C6C6C6",
    "alias": "Grey/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On light/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-light-text",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On light/border",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-light-border",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On dark/border",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-dark-border",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On dark/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-dark-bg",
    "value": "transparent",
    "alias": null,
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On dark/bg hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-dark-bg-hover",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On dark/bg pressed",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-dark-bg-pressed",
    "value": "transparent",
    "alias": null,
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On dark/bg focus",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-dark-bg-focus",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Secondary/On dark/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-secondary-on-dark-text",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On light/bg focus",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-light-bg-focus",
    "value": "#C6C6C6",
    "alias": "Grey/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On light/bg hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-light-bg-hover",
    "value": "#E8E8E8",
    "alias": "Grey/100",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On light/bg pressed",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-light-bg-pressed",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On light/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-light-text",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On light/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-light-bg",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Error/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-error-bg",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Error/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-error-text",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Error/border",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-error-border",
    "value": "#B60E01",
    "alias": "Status/Error/Dark",
    "scopes": [
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Status/Warning/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-warning-bg",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Warning/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-warning-text",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Warning/border",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-warning-border",
    "value": "#BB8E17",
    "alias": "Status/Warning/Dark",
    "scopes": [
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Status/Success/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-success-bg",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Success/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-success-text",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Success/border",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-success-border",
    "value": "#17884A",
    "alias": "Status/Success/Dark",
    "scopes": [
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Status/Info/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-info-bg",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Info/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-info-text",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Info/border",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-info-border",
    "value": "#006AC8",
    "alias": "Status/Info/Dark",
    "scopes": [
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Default",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-default",
    "value": "#C6C6C6",
    "alias": "Grey/200",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Subtle",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-subtle",
    "value": "#E8E8E8",
    "alias": "Grey/100",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Strong",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-strong",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Seat/bg selected",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--seat-bg-selected",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Seat/bg unavailable",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--seat-bg-unavailable",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Seat/bg available price 1",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--seat-bg-available-price-1",
    "value": "#7145D6",
    "alias": "Seats/Purple",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Seat/bg available price 2",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--seat-bg-available-price-2",
    "value": "#577A27",
    "alias": "Seats/Green",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Seat/bg available price 3",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--seat-bg-available-price-3",
    "value": "#22799B",
    "alias": "Seats/Blue",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Seat/bg available price 4",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--seat-bg-available-price-4",
    "value": "#D53186",
    "alias": "Seats/Pink",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/default",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-default",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/subtle",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-subtle",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/inverse",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-inverse",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/brand",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-brand",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/error",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-error",
    "value": "#B60E01",
    "alias": "Status/Error/Dark",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/warning",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-warning",
    "value": "#BB8E17",
    "alias": "Status/Warning/Dark",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/success",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-success",
    "value": "#17884A",
    "alias": "Status/Success/Dark",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Icon/info",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--icon-info",
    "value": "#006AC8",
    "alias": "Status/Info/Dark",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On dark/bg",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-dark-bg",
    "value": "transparent",
    "alias": null,
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On dark/bg hover",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-dark-bg-hover",
    "value": "#252525",
    "alias": "Grey/500",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On dark/bg pressed",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-dark-bg-pressed",
    "value": "transparent",
    "alias": null,
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On dark/bg focus",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-dark-bg-focus",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Button/Ghost/On dark/text",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--button-ghost-on-dark-text",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Surface/Dark",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-dark",
    "value": "#000000",
    "alias": "Neutral/Black",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Inverse",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-inverse",
    "value": "#FFFFFF",
    "alias": "Neutral/White",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Accent",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-accent",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Surface/Accent",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-accent",
    "value": "#D52B1E",
    "alias": "Primary/200",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Surface/Accent 2",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-accent-2",
    "value": "#FFD6D3",
    "alias": "Primary/50",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Medium",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-medium",
    "value": "#A0A0A0",
    "alias": "Grey/300",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Status/Error/text accent",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-error-text-accent",
    "value": "#B60E01",
    "alias": "Status/Error/Dark",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Success/text accent",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-success-text-accent",
    "value": "#17884A",
    "alias": "Status/Success/Dark",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Status/Info/text accent",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--status-info-text-accent",
    "value": "#006AC8",
    "alias": "Status/Info/Dark",
    "scopes": [
      "TEXT_FILL"
    ],
    "description": ""
  },
  {
    "name": "Borders and dividers/Interactive",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--borders-and-dividers-interactive",
    "value": "#767676",
    "alias": "Grey/400",
    "scopes": [
      "SHAPE_FILL",
      "STROKE_COLOR"
    ],
    "description": ""
  },
  {
    "name": "Surface/Overlay",
    "collection": "Colores semanticos",
    "type": "COLOR",
    "cssVar": "--surface-overlay",
    "value": "rgba(0, 0, 0, 0.5)",
    "alias": "Neutral/Black",
    "scopes": [
      "FRAME_FILL",
      "SHAPE_FILL"
    ],
    "description": "Capa translúcida (scrim) detrás de diálogos y modales. Surface/Dark al 50 %."
  },
  {
    "name": "Font Family/Roboto",
    "collection": "Texto primitivos",
    "type": "STRING",
    "cssVar": "--font-family-roboto",
    "value": "'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif",
    "alias": null,
    "scopes": [
      "FONT_FAMILY"
    ],
    "description": "Font Family variable for Roboto"
  },
  {
    "name": "Font Size/16",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-16",
    "value": "1rem",
    "px": 16,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 16"
  },
  {
    "name": "Font Size/40",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-40",
    "value": "2.5rem",
    "px": 40,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 40"
  },
  {
    "name": "Font Size/32",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-32",
    "value": "2rem",
    "px": 32,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 32"
  },
  {
    "name": "Font Size/24",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-24",
    "value": "1.5rem",
    "px": 24,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 24"
  },
  {
    "name": "Font Size/20",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-20",
    "value": "1.25rem",
    "px": 20,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 20"
  },
  {
    "name": "Font Size/18",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-18",
    "value": "1.125rem",
    "px": 18,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 18"
  },
  {
    "name": "Font Size/14",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-14",
    "value": "0.875rem",
    "px": 14,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 14"
  },
  {
    "name": "Font Size/12",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--font-size-12",
    "value": "0.75rem",
    "px": 12,
    "alias": null,
    "scopes": [],
    "description": "Font Size variable for 12"
  },
  {
    "name": "Line Height/16",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-16",
    "value": "1rem",
    "px": 16,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 16"
  },
  {
    "name": "Line Height/48",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-48",
    "value": "3rem",
    "px": 48,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 48"
  },
  {
    "name": "Line Height/44",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-44",
    "value": "2.75rem",
    "px": 44,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 44"
  },
  {
    "name": "Line Height/32",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-32",
    "value": "2rem",
    "px": 32,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 32"
  },
  {
    "name": "Line Height/28",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-28",
    "value": "1.75rem",
    "px": 28,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 28"
  },
  {
    "name": "Line Height/24",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-24",
    "value": "1.5rem",
    "px": 24,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 24"
  },
  {
    "name": "Line Height/20",
    "collection": "Texto primitivos",
    "type": "FLOAT",
    "cssVar": "--line-height-20",
    "value": "1.25rem",
    "px": 20,
    "alias": null,
    "scopes": [],
    "description": "Line Height variable for 20"
  },
  {
    "name": "Font Weight/Bold",
    "collection": "Texto primitivos",
    "type": "STRING",
    "cssVar": "--font-weight-bold",
    "value": "700",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Font Weight/ExtraBold",
    "collection": "Texto primitivos",
    "type": "STRING",
    "cssVar": "--font-weight-extrabold",
    "value": "800",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Font Weight/Regular",
    "collection": "Texto primitivos",
    "type": "STRING",
    "cssVar": "--font-weight-regular",
    "value": "400",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Decoration/Underline",
    "collection": "Texto primitivos",
    "type": "STRING",
    "cssVar": "--decoration-underline",
    "value": "underline",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Font Weight/Bold Italic",
    "collection": "Texto primitivos",
    "type": "STRING",
    "cssVar": "--font-weight-bold-italic",
    "value": "700",
    "alias": null,
    "scopes": [],
    "description": ""
  },
  {
    "name": "Heading/XL/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-xl-fontsize",
    "value": "2.5rem",
    "alias": "Font Size/40",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Heading/XL/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-xl-lineheight",
    "value": "3rem",
    "alias": "Line Height/48",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Heading/L/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-l-fontsize",
    "value": "2rem",
    "alias": "Font Size/32",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Heading/L/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-l-lineheight",
    "value": "2.75rem",
    "alias": "Line Height/44",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Heading/M/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-m-fontsize",
    "value": "1.5rem",
    "alias": "Font Size/24",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Heading/M/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-m-lineheight",
    "value": "2rem",
    "alias": "Line Height/32",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Heading/S/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-s-fontsize",
    "value": "1.25rem",
    "alias": "Font Size/20",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Heading/S/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--heading-s-lineheight",
    "value": "1.75rem",
    "alias": "Line Height/28",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Text/M Bold/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-m-bold-fontsize",
    "value": "1.125rem",
    "alias": "Font Size/18",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Text/M Bold/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-m-bold-lineheight",
    "value": "1.75rem",
    "alias": "Line Height/28",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Text/M Regular/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-m-regular-fontsize",
    "value": "1.125rem",
    "alias": "Font Size/18",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Text/M Regular/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-m-regular-lineheight",
    "value": "1.75rem",
    "alias": "Line Height/28",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Text/S Bold/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-s-bold-fontsize",
    "value": "1rem",
    "alias": "Font Size/16",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Text/S Bold/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-s-bold-lineheight",
    "value": "1.5rem",
    "alias": "Line Height/24",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Text/S Regular/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-s-regular-fontsize",
    "value": "1rem",
    "alias": "Font Size/16",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Text/S Regular/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-s-regular-lineheight",
    "value": "1.5rem",
    "alias": "Line Height/24",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Text/XS Bold/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-xs-bold-fontsize",
    "value": "0.875rem",
    "alias": "Font Size/14",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Text/XS Bold/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-xs-bold-lineheight",
    "value": "1.25rem",
    "alias": "Line Height/20",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Text/XS Regular/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-xs-regular-fontsize",
    "value": "0.875rem",
    "alias": "Font Size/14",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Text/XS Regular/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--text-xs-regular-lineheight",
    "value": "1.25rem",
    "alias": "Line Height/20",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Regular/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--disclaimer-regular-fontsize",
    "value": "0.75rem",
    "alias": "Font Size/12",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Regular/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--disclaimer-regular-lineheight",
    "value": "1rem",
    "alias": "Line Height/16",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Bold/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--disclaimer-bold-fontsize",
    "value": "0.75rem",
    "alias": "Font Size/12",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Bold/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--disclaimer-bold-lineheight",
    "value": "1rem",
    "alias": "Line Height/16",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Bold Italic/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--disclaimer-bold-italic-fontsize",
    "value": "0.75rem",
    "alias": "Font Size/12",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Bold Italic/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--disclaimer-bold-italic-lineheight",
    "value": "1rem",
    "alias": "Line Height/16",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Heading/XL/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--heading-xl-fontweight",
    "value": "800",
    "alias": "Font Weight/ExtraBold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Heading/L/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--heading-l-fontweight",
    "value": "800",
    "alias": "Font Weight/ExtraBold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Heading/M/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--heading-m-fontweight",
    "value": "800",
    "alias": "Font Weight/ExtraBold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Heading/S/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--heading-s-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Text/M Bold/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--text-m-bold-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Text/M Regular/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--text-m-regular-fontweight",
    "value": "400",
    "alias": "Font Weight/Regular",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Text/S Bold/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--text-s-bold-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Text/S Regular/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--text-s-regular-fontweight",
    "value": "400",
    "alias": "Font Weight/Regular",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Text/XS Bold/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--text-xs-bold-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Text/XS Regular/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--text-xs-regular-fontweight",
    "value": "400",
    "alias": "Font Weight/Regular",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Regular/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--disclaimer-regular-fontweight",
    "value": "400",
    "alias": "Font Weight/Regular",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Bold/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--disclaimer-bold-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Disclaimer/Bold Italic/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--disclaimer-bold-italic-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold Italic",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Highlighted/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--highlighted-fontsize",
    "value": "1rem",
    "alias": "Font Size/16",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Highlighted/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--highlighted-lineheight",
    "value": "1rem",
    "alias": "Line Height/16",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Highlighted/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--highlighted-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Links/M/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--links-m-fontsize",
    "value": "1rem",
    "alias": "Font Size/16",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Links/M/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--links-m-lineheight",
    "value": "1.5rem",
    "alias": "Line Height/24",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Links/M/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--links-m-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Links/M/TextDecoration",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--links-m-textdecoration",
    "value": "underline",
    "alias": "Decoration/Underline",
    "scopes": [],
    "description": ""
  },
  {
    "name": "Links/S/FontSize",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--links-s-fontsize",
    "value": "0.875rem",
    "alias": "Font Size/14",
    "scopes": [
      "FONT_SIZE"
    ],
    "description": ""
  },
  {
    "name": "Links/S/LineHeight",
    "collection": "Texto semanticos",
    "type": "FLOAT",
    "cssVar": "--links-s-lineheight",
    "value": "1.25rem",
    "alias": "Line Height/20",
    "scopes": [
      "LINE_HEIGHT"
    ],
    "description": ""
  },
  {
    "name": "Links/S/FontWeight",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--links-s-fontweight",
    "value": "700",
    "alias": "Font Weight/Bold",
    "scopes": [
      "FONT_STYLE"
    ],
    "description": ""
  },
  {
    "name": "Links/S/TextDecoration",
    "collection": "Texto semanticos",
    "type": "STRING",
    "cssVar": "--links-s-textdecoration",
    "value": "underline",
    "alias": "Decoration/Underline",
    "scopes": [],
    "description": ""
  },
  {
    "name": "0",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-0",
    "value": "0",
    "px": 0,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "2",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-2",
    "value": "0.125rem",
    "px": 2,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "4",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-4",
    "value": "0.25rem",
    "px": 4,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "8",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-8",
    "value": "0.5rem",
    "px": 8,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "12",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-12",
    "value": "0.75rem",
    "px": 12,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "16",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-16",
    "value": "1rem",
    "px": 16,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "20",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-20",
    "value": "1.25rem",
    "px": 20,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "24",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-24",
    "value": "1.5rem",
    "px": 24,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "32",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-32",
    "value": "2rem",
    "px": 32,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "40",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-40",
    "value": "2.5rem",
    "px": 40,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "48",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-48",
    "value": "3rem",
    "px": 48,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "56",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-56",
    "value": "3.5rem",
    "px": 56,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "64",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-64",
    "value": "4rem",
    "px": 64,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "80",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-80",
    "value": "5rem",
    "px": 80,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "88",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-88",
    "value": "5.5rem",
    "px": 88,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "96",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-96",
    "value": "6rem",
    "px": 96,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "104",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-104",
    "value": "6.5rem",
    "px": 104,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "112",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-112",
    "value": "7rem",
    "px": 112,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "120",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-120",
    "value": "7.5rem",
    "px": 120,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "6",
    "collection": "Spacing",
    "type": "FLOAT",
    "cssVar": "--spacing-6",
    "value": "0.375rem",
    "px": 6,
    "alias": null,
    "scopes": [
      "GAP"
    ],
    "description": ""
  },
  {
    "name": "None",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-none",
    "value": "0px",
    "px": 0,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "XS",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-xs",
    "value": "2px",
    "px": 2,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "SM",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-sm",
    "value": "4px",
    "px": 4,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "MD",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-md",
    "value": "6px",
    "px": 6,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "LG",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-lg",
    "value": "8px",
    "px": 8,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "XL",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-xl",
    "value": "12px",
    "px": 12,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "2XL",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-2xl",
    "value": "16px",
    "px": 16,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "3XL",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-3xl",
    "value": "24px",
    "px": 24,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "Full",
    "collection": "Border radius",
    "type": "FLOAT",
    "cssVar": "--border-radius-full",
    "value": "9999px",
    "px": 9999,
    "alias": null,
    "scopes": [
      "CORNER_RADIUS"
    ],
    "description": ""
  },
  {
    "name": "none",
    "collection": "Border width",
    "type": "FLOAT",
    "cssVar": "--border-width-none",
    "value": "0px",
    "px": 0,
    "alias": null,
    "scopes": [
      "STROKE_FLOAT"
    ],
    "description": ""
  },
  {
    "name": "thin",
    "collection": "Border width",
    "type": "FLOAT",
    "cssVar": "--border-width-thin",
    "value": "1px",
    "px": 1,
    "alias": null,
    "scopes": [
      "STROKE_FLOAT"
    ],
    "description": ""
  },
  {
    "name": "medium",
    "collection": "Border width",
    "type": "FLOAT",
    "cssVar": "--border-width-medium",
    "value": "2px",
    "px": 2,
    "alias": null,
    "scopes": [
      "STROKE_FLOAT"
    ],
    "description": ""
  },
  {
    "name": "thick",
    "collection": "Border width",
    "type": "FLOAT",
    "cssVar": "--border-width-thick",
    "value": "4px",
    "px": 4,
    "alias": null,
    "scopes": [
      "STROKE_FLOAT"
    ],
    "description": ""
  }
];

export const effectStyles: EffectStyle[] = [
  {
    "name": "Focus style",
    "cssVar": "--focus-style",
    "css": "0 0 0 2px var(--interaction-focus-ring-inner), 0 0 0 4px var(--interaction-focus-ring-outer)",
    "description": ""
  },
  {
    "name": "Elevation/S",
    "cssVar": "--elevation-s",
    "css": "0 1px 4px 0 rgba(0, 0, 0, 0.2)",
    "description": "Separación sutil del fondo. Para elementos que están sobre la superficie pero muy pegados a ella: pestañas seleccionadas, tarjetas en reposo o cabeceras fijas al hacer scroll. box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2)."
  },
  {
    "name": "Elevation/M",
    "cssVar": "--elevation-m",
    "css": "0 2px 8px 0 rgba(0, 0, 0, 0.2)",
    "description": "Elementos flotantes y temporales que se superponen al contenido sin bloquearlo: tooltips, menús desplegables y popovers. box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2)."
  },
  {
    "name": "Elevation/L",
    "cssVar": "--elevation-l",
    "css": "0 4px 12px 0 rgba(0, 0, 0, 0.2)",
    "description": "La capa más alta: modales, diálogos y paneles laterales que bloquean el contenido de debajo. Úsala junto con un fondo oscurecido (scrim) detrás. box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2)."
  }
];

export const textStyles: TextStyle[] = [
  {
    "name": "Highlighted",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--highlighted-fontsize)",
    "lineHeight": "var(--highlighted-lineheight)",
    "fontWeight": "var(--highlighted-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "uppercase",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 16,
      "lineHeight": 16
    }
  },
  {
    "name": "Heading/XL",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--heading-xl-fontsize)",
    "lineHeight": "var(--heading-xl-lineheight)",
    "fontWeight": "var(--heading-xl-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "ExtraBold",
      "fontSize": 40,
      "lineHeight": 48
    }
  },
  {
    "name": "Heading/L",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--heading-l-fontsize)",
    "lineHeight": "var(--heading-l-lineheight)",
    "fontWeight": "var(--heading-l-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "ExtraBold",
      "fontSize": 32,
      "lineHeight": 44
    }
  },
  {
    "name": "Heading/M",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--heading-m-fontsize)",
    "lineHeight": "var(--heading-m-lineheight)",
    "fontWeight": "var(--heading-m-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "ExtraBold",
      "fontSize": 24,
      "lineHeight": 32
    }
  },
  {
    "name": "Heading/S",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--heading-s-fontsize)",
    "lineHeight": "var(--heading-s-lineheight)",
    "fontWeight": "var(--heading-s-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 20,
      "lineHeight": 28
    }
  },
  {
    "name": "Text/M/Bold",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--text-m-bold-fontsize)",
    "lineHeight": "var(--text-m-bold-lineheight)",
    "fontWeight": "var(--text-m-bold-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 18,
      "lineHeight": 28
    }
  },
  {
    "name": "Text/M/Regular",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--text-m-regular-fontsize)",
    "lineHeight": "var(--text-m-regular-lineheight)",
    "fontWeight": "var(--text-m-regular-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Regular",
      "fontSize": 18,
      "lineHeight": 28
    }
  },
  {
    "name": "Text/S/Bold",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--text-s-bold-fontsize)",
    "lineHeight": "var(--text-s-bold-lineheight)",
    "fontWeight": "var(--text-s-bold-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 16,
      "lineHeight": 24
    }
  },
  {
    "name": "Text/S/Regular",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--text-s-regular-fontsize)",
    "lineHeight": "var(--text-s-regular-lineheight)",
    "fontWeight": "var(--text-s-regular-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Regular",
      "fontSize": 16,
      "lineHeight": 24
    }
  },
  {
    "name": "Text/XS/Bold",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--text-xs-bold-fontsize)",
    "lineHeight": "var(--text-xs-bold-lineheight)",
    "fontWeight": "var(--text-xs-bold-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 14,
      "lineHeight": 20
    }
  },
  {
    "name": "Text/XS/Regular",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--text-xs-regular-fontsize)",
    "lineHeight": "var(--text-xs-regular-lineheight)",
    "fontWeight": "var(--text-xs-regular-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Regular",
      "fontSize": 14,
      "lineHeight": 20
    }
  },
  {
    "name": "Disclaimer/Regular",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--disclaimer-regular-fontsize)",
    "lineHeight": "var(--disclaimer-regular-lineheight)",
    "fontWeight": "var(--disclaimer-regular-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Regular",
      "fontSize": 12,
      "lineHeight": 16
    }
  },
  {
    "name": "Disclaimer/Bold",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--disclaimer-bold-fontsize)",
    "lineHeight": "var(--disclaimer-bold-lineheight)",
    "fontWeight": "var(--disclaimer-bold-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 12,
      "lineHeight": 16
    }
  },
  {
    "name": "Disclaimer/Bold Italic",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--disclaimer-bold-italic-fontsize)",
    "lineHeight": "var(--disclaimer-bold-italic-lineheight)",
    "fontWeight": "var(--disclaimer-bold-italic-fontweight)",
    "fontStyle": "italic",
    "textDecoration": "none",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold Italic",
      "fontSize": 12,
      "lineHeight": 16
    }
  },
  {
    "name": "Link/M",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--links-m-fontsize)",
    "lineHeight": "var(--links-m-lineheight)",
    "fontWeight": "var(--links-m-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "underline",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 16,
      "lineHeight": 24
    }
  },
  {
    "name": "Link/S",
    "fontFamily": "var(--font-family-roboto)",
    "fontSize": "var(--links-s-fontsize)",
    "lineHeight": "var(--links-s-lineheight)",
    "fontWeight": "var(--links-s-fontweight)",
    "fontStyle": "normal",
    "textDecoration": "underline",
    "textTransform": "none",
    "figma": {
      "fontStyle": "Bold",
      "fontSize": 14,
      "lineHeight": 20
    }
  }
];
