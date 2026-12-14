const env = import.meta.env;

/** Settings read at build time. */
export const config = {
  /** Gateway address. Empty means the same origin as the dashboard. */
  apiBase: (env.VITE_API_BASE_URL as string | undefined) ?? '',
  /** Optional MapLibre style. Without it, the map shows district outlines only. */
  mapStyleUrl: env.VITE_MAP_STYLE_URL as string | undefined,
  /** Serves fixture data instead of calling the gateway (development and E2E tests). */
  useMock: env.VITE_USE_MOCK === 'true',
};
