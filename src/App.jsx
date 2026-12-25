import { useMemo, useState } from 'react';
import { Ticket, CheckCircle2, Clock, AlertTriangle, Star, Lightbulb } from 'lucide-react';
import Sidebar from './components/Sidebar';
import KpiCard from './components/KpiCard';
import DateFilter from './components/DateFilter';
import Card, { EmptyState } from './components/Card';
import { TicketTrendChart, StatusDonut, HorizontalBarChart } from './components/Charts';
import TechnicianTable from './components/TechnicianTable';
import Leaderboard from './components/Leaderboard';
import {
  allTickets, REFERENCE_DATE, addDays, formatShort, formatLong, getDateRange, filterByRange,
  getKpis, getDailyVolume, getStatusCounts, countBy, getTechnicianStats, getTopTechnicians, getInsight,
} from './utils/calculations';

const PERIOD_NAMES = { today: 'Today', week: 'This Week', month: 'This Month', custom: 'Selected Period' };

export default function App() {
  const [filter, setFilter] = useState('week');
  const [customStart, setCustomStart] = useState(addDays(REFERENCE_DATE, -13));
  const [customEnd, setCustomEnd] = useState(REFERENCE_DATE);

  const range = getDateRange(filter, customStart, customEnd);

  // Every number on the page is calculated from the tickets inside the selected range
  const data = useMemo(() => {
    const tickets = filterByRange(allTickets, range);
    const techStats = getTechnicianStats(tickets);
    return {
      tickets,
      kpis: getKpis(tickets),
      daily: getDailyVolume(tickets, range),
      statusCounts: getStatusCounts(tickets),
      services: countBy(tickets, 'serviceType'),
      zones: countBy(tickets, 'zone'),
      techStats,
      top: getTopTechnicians(techStats),
      insight: getInsight(tickets),
    };
  }, [range.start, range.end]);

  const { kpis } = data;
  const period = PERIOD_NAMES[filter];
  const rangeText = range.start === range.end ? formatLong(range.start) : `${formatShort(range.start)} – ${formatLong(range.end)}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 md:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 space-y-6 p-4 md:p-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">Field Service Analytics</h1>
            <p className="text-sm text-slate-500">{period}: {rangeText} · data up to {formatLong(REFERENCE_DATE)}</p>
          </div>
          <DateFilter
            filter={filter}
            onFilterChange={setFilter}
            customStart={customStart}
            customEnd={customEnd}
            onCustomChange={(s, e) => { setCustomStart(s); setCustomEnd(e); }}
          />
        </header>

        <section id="overview" className="scroll-mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <KpiCard label={`Total Tickets ${filter === 'custom' ? '(Selected Period)' : period}`} value={kpis.total} icon={Ticket} />
          <KpiCard label="Completed Tickets" value={kpis.completed} icon={CheckCircle2} tone="text-green-600 bg-green-50" />
          <KpiCard label="Pending / In-Progress" value={kpis.pending} icon={Clock} tone="text-amber-600 bg-amber-50" />
          <KpiCard label="Overdue Tickets" value={kpis.overdue} icon={AlertTriangle} tone="text-red-600 bg-red-50" />
          <KpiCard
            label="Average Client Rating"
            value={kpis.avgRating === null ? '–' : `${kpis.avgRating.toFixed(1)} / 5`}
            icon={Star}
            tone="text-yellow-600 bg-yellow-50"
          />
        </section>

        {data.tickets.length === 0 ? (
          <Card title="No tickets found">
            <EmptyState message="There are no tickets in this date range. Try a wider range." />
          </Card>
        ) : (
          <>
            {data.insight && (
              <div className="flex gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                <p><span className="font-semibold text-slate-800">Insight: </span>{data.insight}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <Card
                id="trends"
                title="Daily Ticket Volume"
                subtitle={`Tickets created per day, ending ${formatShort(range.end)}`}
                className="xl:col-span-2"
              >
                <TicketTrendChart data={data.daily} />
              </Card>
              <Card title="Ticket Status Breakdown" subtitle="Tickets in selected period">
                <StatusDonut data={data.statusCounts} />
              </Card>
            </div>

            <div id="breakdown" className="scroll-mt-4 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <Card title="Tickets by Service Type">
                <HorizontalBarChart data={data.services} />
              </Card>
              <Card title="Tickets by Zone">
                <HorizontalBarChart data={data.zones} color="#0ea5e9" />
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <TechnicianTable stats={data.techStats} range={range} />
              </div>
              <Leaderboard top={data.top} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
