import { useState } from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown, Download } from 'lucide-react';
import Card, { EmptyState } from './Card';
import { exportTechnicianCsv } from '../utils/calculations';

const columns = [
  { key: 'name', label: 'Technician' },
  { key: 'assigned', label: 'Assigned', align: 'right' },
  { key: 'completed', label: 'Completed', align: 'right' },
  { key: 'onTimeRate', label: 'On-time Rate', align: 'right' },
  { key: 'avgRating', label: 'Avg Rating', align: 'right' },
];

export default function TechnicianTable({ stats, range }) {
  const [sort, setSort] = useState({ key: 'completed', dir: 'desc' });

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' ? 'asc' : 'desc' }));

  // Technicians with no value (e.g. no completed jobs) always sort to the bottom
  const sorted = [...stats].sort((a, b) => {
    const x = a[sort.key], y = b[sort.key];
    if (x === null && y === null) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    const result = typeof x === 'string' ? x.localeCompare(y) : x - y;
    return sort.dir === 'asc' ? result : -result;
  });

  const exportButton = (
    <button
      onClick={() => exportTechnicianCsv(sorted, range)}
      className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
    >
      <Download className="h-4 w-4" /> Export CSV
    </button>
  );

  return (
    <Card id="technicians" title="Technician Performance" subtitle="Click a column heading to sort" action={exportButton}>
      {stats.every((s) => s.assigned === 0) ? (
        <EmptyState message="No tickets assigned in this period." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                {columns.map((c) => {
                  const Icon = sort.key === c.key ? (sort.dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
                  return (
                    <th key={c.key} className={`py-2 font-medium ${c.align === 'right' ? 'text-right' : 'text-left'}`}>
                      <button onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-slate-800">
                        {c.label}
                        <Icon className={`h-3.5 w-3.5 ${sort.key === c.key ? 'text-blue-600' : 'text-slate-300'}`} />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => (
                <tr key={t.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2.5 pr-3">
                    <p className="font-medium text-slate-800">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.skills}</p>
                  </td>
                  <td className="py-2.5 text-right">{t.assigned}</td>
                  <td className="py-2.5 text-right">{t.completed}</td>
                  <td className="py-2.5 text-right">{t.onTimeRate === null ? '–' : `${t.onTimeRate.toFixed(1)}%`}</td>
                  <td className="py-2.5 text-right">{t.avgRating === null ? '–' : t.avgRating.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
