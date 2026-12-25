import { FILTERS } from '../utils/calculations';

export default function DateFilter({ filter, onFilterChange, customStart, customEnd, onCustomChange }) {
  const invalid = filter === 'custom' && (!customStart || !customEnd || customStart > customEnd);
  return (
    <div className="flex flex-col gap-2 md:items-end">
      <div className="inline-flex flex-wrap rounded-md border border-slate-200 bg-white p-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            className={`rounded px-3 py-1.5 text-sm ${
              filter === f.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {filter === 'custom' && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <input type="date" value={customStart} onChange={(e) => onCustomChange(e.target.value, customEnd)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1" />
          <span>to</span>
          <input type="date" value={customEnd} onChange={(e) => onCustomChange(customStart, e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1" />
          {invalid && <span className="text-red-600">Pick a valid start and end date.</span>}
        </div>
      )}
    </div>
  );
}
