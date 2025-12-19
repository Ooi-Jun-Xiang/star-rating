import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {
  CANVAS_UTILS,
  CanvasUtils,
  DYNAMIC_DATA_UTILS,
  DynamicDataUtils,
  EVENTS_UTILS,
  EventsUtils,
  generateCanvasNode,
  GET_CANVAS_NODE_BY_ID,
  GET_CANVAS_NODE_SETTINGS,
  GET_CANVAS_NODE_STYLE,
  GET_CANVAS_NODE_UNRESOLVED_SETTINGS,
  GET_CANVAS_NODE_VIEWPORT_STYLE,
  GET_CANVAS_NODE_EVENTS,
  GET_STATE,
  GetCanvasNodeByIdFn,
  GetCanvasNodeEventsFn,
  GetCanvasNodeSettingsFn,
  GetCanvasNodeStyleFn,
  GetCanvasNodeUnresolvedSettingsFn,
  GetCanvasNodeViewportStyleFn,
  RUNTIME_UTILS,
  RuntimeUtils,
  SET_STATE,
  VONE_URL,
} from '@v-one/canvas';
import { BehaviorSubject, map, of } from 'rxjs';

// Default settings for the star rating widget
const defaultSettings = {
  maxStars: 5,
  allowHalf: true,
  allowClear: true,
  disabled: false,
  starColor: '#facc15',
  emptyColor: '#d1d5db',
  size: 24,
};

const state$ = new BehaviorSubject<Record<string, any>>({});
export const node$ = new BehaviorSubject(
  generateCanvasNode({
    widgetId: 'star-rating',
    name: 'Star Rating',
    id: 'test-node-123',
    childrenIds: [],
    parentId: '',
    data: defaultSettings,
    styles: {},
    events: [],
  })
);

export const appConfig: ApplicationConfig = {
  /**
   * These providers will NOT be used in builder,
   * it's for local development only.
   * Feel free to modify the return value of the providers
   * as long as they satisfy the corresponding type.
   */
  providers: [
    provideRouter(routes),
    
    {
      provide: GET_STATE,
      useValue: (nodeId: string) => state$.pipe(map((x) => x[nodeId])),
    },
    {
      provide: SET_STATE,
      useValue: (nodeId: string, state: Record<string, any>) => {
        state$.next({
          ...state$.value,
          [nodeId]: state,
        });
      },
    },
    {
      provide: GET_CANVAS_NODE_BY_ID,
      useValue: ((id: string) => {
        return node$.pipe(
          map((node) => ({ ...node, data: undefined, styles: undefined, events: undefined }))
        );
      }) satisfies GetCanvasNodeByIdFn,
    },
    {
      provide: GET_CANVAS_NODE_SETTINGS,
      useValue: ((nodeId: string, contextIds: string[] | undefined) => {
        return node$.pipe(map((node) => node.data || defaultSettings));
      }) satisfies GetCanvasNodeSettingsFn,
    },
    {
      provide: GET_CANVAS_NODE_STYLE,
      useValue: ((nodeId: string) => {
        return node$.pipe(map((n) => n.styles));
      }) satisfies GetCanvasNodeStyleFn,
    },
    {
      provide: GET_CANVAS_NODE_UNRESOLVED_SETTINGS,
      useValue: ((nodeId: string) => {
        return node$.pipe(map((n) => n.data || defaultSettings));
      }) satisfies GetCanvasNodeUnresolvedSettingsFn,
    },
    {
      provide: GET_CANVAS_NODE_VIEWPORT_STYLE,
      useValue: ((nodeId: string) => {
        return node$.pipe(map((n) => Object.values(n.styles)[0] || {}));
      }) satisfies GetCanvasNodeViewportStyleFn,
    },
    {
      provide: GET_CANVAS_NODE_EVENTS,
      useValue: ((nodeId) => {
        return of([]);
      }) satisfies GetCanvasNodeEventsFn,
    },
    {
      provide: CANVAS_UTILS,
      useValue: {
        updateNode(nodeId, node, options) {
          console.log('updateNode', nodeId, node, options);
        },
        updateNodePartially(nodeId, node, options) {
          console.log('updateNodePartially', nodeId, node, options);
        },
      } satisfies CanvasUtils,
    },
    {
      provide: EVENTS_UTILS,
      useValue: {
        dispatchEvent({ eventName, runtimeNodeId, data }) {
          console.log('dispatchEvent', { eventName, runtimeNodeId, data });
        },
        async getEvents(widgetId) {
          console.log('getEvents', { widgetId });
          return [];
        },
        registerAction({ actionId, nodeId, callback }) {
          console.log('registerAction', { actionId, nodeId, callback });
        },
        setEvent(widgetId, evs, addDefault) {
          console.log('setEvent', { widgetId, evs, addDefault });
        },
      } satisfies EventsUtils,
    },
    // BaseSettingsComponent / BaseCanvasSettingsComponent depend on this provider
    {
      provide: RUNTIME_UTILS,
      useValue: {
        getContextIds(transformedNodeId, widgetId) {
          console.log('getContextIds', { transformedNodeId, widgetId });
          return [];
        },
        getErrors$(nodeId) {
          console.log('getErrors$', { nodeId });
          return of([]);
        },
        setLogs(logId, logs) {
          console.log('setLogs', { logId, logs });
        },
        isProductionView$: of(false),
        viewportWidth$: of(1920),
      } satisfies RuntimeUtils,
    },
    // DynamicDataInput default DYNAMIC_DATA_UTILS provider value,
    {
      provide: DYNAMIC_DATA_UTILS,
      useValue: {
        resolveDynamicDataString$(str, { contextIds, runtimeContext }) {
          return of({ result: str, errors: [] });
        },
        getSuggestions$(keyPath, { contextIds, runtimeContext }) {
          return of({});
        },
        dynamicDataMetadata$: new BehaviorSubject([]).asObservable(),
        dynamicDataTypes$: new BehaviorSubject({}).asObservable(),
        async extractBindingString(bindingString) {
          return [bindingString];
        },
        openDynamicDataPopover$(args) {
          return of();
        },
      } satisfies DynamicDataUtils,
    },
    {
      provide: VONE_URL,
      useValue: 'http://localhost:8080',
    },
  ],
};
