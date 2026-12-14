import type { ReactNode } from 'react';
import { NO_FILTERS, WASTE_TYPES, type Filters, type RequestFilter } from './filters';

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-1 text-sm font-semibold">
    {label}
    {children}
  </label>
);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const set = (part: Partial<Filters>) => onChange({ ...value, ...part });
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-1">
      <Field label="Find a location">
        <input
          type="search"
          className="field font-normal"
          data-testid="map-search"
          placeholder="Location id"
          value={value.search}
          onChange={(e) => set({ search: e.target.value })}
        />
      </Field>
      <Field label="Waste type">
        <select
          className="field font-normal"
          data-testid="filter-waste-type"
          value={value.wasteType}
          onChange={(e) => set({ wasteType: e.target.value })}
        >
          <option value="">Any</option>
          {WASTE_TYPES.map((w) => (
            <option key={w} value={w}>
              {capital(w)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="SPF request">
        <select
          className="field font-normal"
          data-testid="filter-request"
          value={value.request}
          onChange={(e) => set({ request: e.target.value as RequestFilter })}
        >
          <option value="">Any</option>
          <option value="NONE">No request</option>
          <option value="REQUESTED">Requested</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="COLLECTED">Collected</option>
        </select>
      </Field>
      <Field label="Last report">
        <select
          className="field font-normal"
          data-testid="filter-age"
          value={value.maxAge}
          onChange={(e) => set({ maxAge: Number(e.target.value) })}
        >
          <option value={0}>Any time</option>
          <option value={24}>Last 24 hours</option>
          <option value={72}>Last 3 days</option>
          <option value={168}>Last 7 days</option>
        </select>
      </Field>
      <button
        type="button"
        className="btn col-span-2 xl:col-span-1"
        data-testid="filter-reset"
        onClick={() => onChange(NO_FILTERS)}
      >
        Reset filters
      </button>
    </div>
  );
}
