import { useMemo, useState } from 'react';
import { ViewportError, type Bounds, type WasteLocation } from '../../api/viewport';
import { Amount, RoadLine } from '../../components/Glyph';
import { config } from '../../lib/env';
import { bucketOf, roadOf } from '../../palette';
import { FilterBar } from './FilterBar';
import { applyFilters, NO_FILTERS, stageOf, type RequestStatus } from './filters';
import { Legend } from './Legend';
import { LocationList } from './LocationList';
import MapCanvas, { type Basemap, type Marked } from './MapCanvas';
import { useViewport } from './useViewport';

const NO_REQUESTS: ReadonlyMap<string, RequestStatus> = new Map();

const describe = (l: WasteLocation) =>
  `${bucketOf(l.bucket).label} waste, ${roadOf(l.road ?? '')?.label ?? 'unknown'} road, location ${l.id}`;

const errorText = (e: unknown) =>
  e instanceof ViewportError && e.status === 401
    ? 'Your session has ended. Sign in again to load the map.'
    : 'The map data could not be loaded.';

interface Props {
  /** Request state of each location, provided by the SPF queue (Feature 41). */
  requests?: ReadonlyMap<string, RequestStatus>;
}

/** Feature 40: viewport-scoped map of waste locations, with legend and filters. */
export function MapView({ requests = NO_REQUESTS }: Props) {
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noWebGl, setNoWebGl] = useState(false);
  const [basemap, setBasemap] = useState<Basemap>(config.osmTiles ? 'osm' : 'outlines');
  const [focus, setFocus] = useState<{ lng: number; lat: number } | null>(null);
  const q = useViewport(bounds);

  const all = q.data?.locations;
  const shown = useMemo<Marked[]>(
    () =>
      applyFilters(all ?? [], filters, requests).map((l) => ({
        ...l,
        name: describe(l),
        requested: ['REQUESTED', 'IN_PROGRESS'].includes(stageOf(requests.get(l.id))),
      })),
    [all, filters, requests],
  );
  const selected = all?.find((l) => l.id === selectedId) ?? null;
  const empty = q.isSuccess && !q.isPlaceholderData && all?.length === 0;
  const notice = 'rounded-md border bg-white px-3 py-2 text-[15px] shadow';

  return (
    <div className="grid min-h-0 flex-1 xl:grid-cols-[300px_1fr]">
      <aside className="grid content-start gap-4 overflow-y-auto border-b border-line p-4 xl:border-r xl:border-b-0">
        <FilterBar value={filters} onChange={setFilters} />
        <Legend value={filters} onChange={setFilters} />
      </aside>

      <div className="grid min-h-0 grid-rows-[minmax(360px,1fr)_minmax(0,220px)]">
        <section className="relative">
          {noWebGl ? (
            <p role="alert" className="p-6">
              This browser cannot draw the map (WebGL is turned off or not supported).
            </p>
          ) : (
            <MapCanvas
              locations={shown}
              selected={selectedId}
              dimmed={q.isError}
              basemap={basemap}
              focus={focus}
              onSelect={setSelectedId}
              onMove={setBounds}
              onFail={() => setNoWebGl(true)}
            />
          )}

          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 grid justify-items-start gap-2">
            {all && (
              <p data-testid="map-count" className={`${notice} border-line`} aria-live="polite">
                {shown.length} of {all.length} locations shown
              </p>
            )}
            {q.isFetching && (
              <p data-testid="map-state-loading" role="status" className={`${notice} border-line`}>
                Loading…
              </p>
            )}
            {q.data?.truncated && (
              <p data-testid="map-truncated" className={`${notice} border-late bg-late-bg`}>
                Not every location is shown here. Zoom in to see them all.
              </p>
            )}
            {empty && (
              <p data-testid="map-state-empty" className={`${notice} border-line`}>
                No waste location in this area.
              </p>
            )}
            {q.isError && !q.isFetching && (
              <div
                data-testid="map-state-error"
                role="alert"
                className={`${notice} pointer-events-auto flex items-center gap-3 border-late bg-late-bg`}
              >
                {errorText(q.error)}
                <button type="button" className="btn" onClick={() => void q.refetch()}>
                  Retry
                </button>
              </div>
            )}
          </div>

          {selected && (
            <aside
              data-testid="location-detail-drawer"
              aria-label={`Location ${selected.id}`}
              className="absolute top-3 right-3 z-20 w-[min(340px,calc(100%-24px))] rounded-md border border-line bg-white p-4 shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-bold">Location {selected.id}</h2>
                <button
                  type="button"
                  className="btn"
                  aria-label="Close details"
                  onClick={() => setSelectedId(null)}
                >
                  ×
                </button>
              </div>
              <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-[15px]">
                <dt className="font-semibold">Amount</dt>
                <dd className="flex items-center gap-2">
                  <Amount id={selected.bucket} />
                  {bucketOf(selected.bucket).label}
                </dd>
                <dt className="font-semibold">Road</dt>
                <dd className="flex items-center gap-2">
                  {selected.road && <RoadLine id={selected.road} />}
                  {roadOf(selected.road ?? '')?.label ?? 'Unknown'}
                </dd>
                <dt className="font-semibold">Waste type</dt>
                <dd>{selected.wasteType ?? 'Unknown'}</dd>
                <dt className="font-semibold">Last report</dt>
                <dd>
                  {selected.reportedAt ? new Date(selected.reportedAt).toLocaleString() : 'None'}
                </dd>
              </dl>
            </aside>
          )}

          {!config.mapStyleUrl && !noWebGl && (
            <button
              type="button"
              data-testid="map-basemap-toggle"
              className="btn absolute bottom-8 left-3 z-10 shadow"
              onClick={() => setBasemap((b) => (b === 'osm' ? 'outlines' : 'osm'))}
            >
              {basemap === 'osm' ? 'Districts only' : 'Street map'}
            </button>
          )}
        </section>

        <LocationList
          locations={shown}
          total={all?.length ?? 0}
          selected={selectedId}
          onPick={(l) => {
            setSelectedId(l.id);
            setFocus({ lng: l.lng, lat: l.lat });
          }}
        />
      </div>
    </div>
  );
}
