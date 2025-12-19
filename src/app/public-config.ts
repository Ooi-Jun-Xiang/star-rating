import { WidgetConfig } from "@v-one/canvas";

export default {
  settingsFormlyConfig: [
    {
      key: 'maxStars',
      type: 'input',
      defaultValue: 5,
      props: { label: 'Max Stars', type: 'number', min: 1, max: 10 },
    },
    {
      key: 'allowHalf',
      type: 'checkbox',
      defaultValue: false,
      props: { label: 'Allow Half Stars' },
    },
    {
      key: 'allowClear',
      type: 'checkbox',
      defaultValue: true,
      props: { label: 'Allow Clear (click same star to reset)' },
    },
    {
      key: 'disabled',
      type: 'checkbox',
      defaultValue: false,
      props: { label: 'Disabled (Read-only)' },
    },
    {
      key: 'starColor',
      type: 'input',
      defaultValue: '#facc15',
      props: { label: 'Filled Star Color' },
    },
    {
      key: 'emptyColor',
      type: 'input',
      defaultValue: '#d1d5db',
      props: { label: 'Empty Star Color' },
    },
    {
      key: 'size',
      type: 'input',
      defaultValue: 24,
      props: { label: 'Star Size (px)', type: 'number', min: 12, max: 64 },
    },
  ],
  settingsSchema: {
    type: 'object',
    properties: {
      maxStars: { type: 'number', minimum: 1, maximum: 10 },
      allowHalf: { type: 'boolean' },
      allowClear: { type: 'boolean' },
      disabled: { type: 'boolean' },
      starColor: { type: 'string' },
      emptyColor: { type: 'string' },
      size: { type: 'number', minimum: 12, maximum: 64 },
    },
  },
  widgetEvents: [
    {
      label: 'On Rating Change',
      id: 'onRatingChange',
      eventDataSchema: {
        type: 'object',
        properties: {
          value: { type: 'number' },
          previousValue: { type: 'number' },
        },
      },
    },
  ],
  widgetActions: [
    {
      label: 'Set Rating',
      id: 'setRating',
      widgetDependent: true,
      getForm: () => [
        {
          key: 'value',
          type: 'input',
          props: { label: 'Rating Value', type: 'number', min: 0 },
        },
      ],
      actionResultSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          value: { type: 'number' },
        },
      },
    },
    {
      label: 'Clear Rating',
      id: 'clearRating',
      widgetDependent: true,
      getForm: () => [],
      actionResultSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
        },
      },
    },
  ],
  initialWidthPx: 200,
  initialHeightPx: 50,
} satisfies WidgetConfig;