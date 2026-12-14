import { MapView } from './features/map/MapView';

export default function App() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 bg-petrol px-4 py-3 text-white">
        <h1 className="text-lg font-extrabold">DWMS · Operations</h1>
        <span className="text-sm opacity-80">Waste map</span>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <MapView />
      </main>
    </div>
  );
}
