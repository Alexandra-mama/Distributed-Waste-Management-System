const env = import.meta.env;

/** Settings read at build time. */
export const config = {
  /** Gateway address. Empty means the same origin as the dashboard. */
  apiBase: (env.VITE_API_BASE_URL as string | undefined) ?? '',
  /** Optional MapLibre style. When set, it replaces the built-in base map. */
  mapStyleUrl: env.VITE_MAP_STYLE_URL as string | undefined,
  /** OpenStreetMap tiles under the district outlines. `false` keeps the outlines only. */
  osmTiles: env.VITE_OSM_TILES !== 'false',
  /** Serves fixture data instead of calling the gateway (development and E2E tests). */
  useMock: env.VITE_USE_MOCK === 'true',
};
