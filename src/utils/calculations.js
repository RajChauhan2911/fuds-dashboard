import dataset from '../data/fuds_dataset.json';

export const STATUSES = ['New', 'Assigned', 'In Progress', 'Completed', 'Overdue'];
export const technicianList = dataset.technicians;

// Flatten the nested client rating so the rest of the code can use ticket.rating
export const allTickets = dataset.tickets.map((t) => ({
  ...t,
  rating: t.clientRating?.rating ?? null,
  feedbackCategory: t.clientRating?.feedbackCategory ?? null,
}));

// ---------- Dates (all dates are 'YYYY-MM-DD' strings) ----------
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return toISO(d); };
export const formatShort = (s) => parseISO(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
export const formatLong = (s) => parseISO(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

// "Today" is the latest date in the dataset, so the dashboard never looks empty when the data gets old
export const REFERENCE_DATE = allTickets.reduce((max, t) => (t.createdDate > max ? t.createdDate : max), '0000-00-00');

export const FILTERS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom Range' },
];

export function getDateRange(filter, customStart, customEnd) {
  const end = REFERENCE_DATE;
  if (filter === 'today') return { start: end, end };
  if (filter === 'week') return { start: addDays(end, -6), end }; // rolling last 7 days
  if (filter === 'month') return { start: `${end.slice(0, 8)}01`, end };
  return { start: customStart, end: customEnd };
}

export const filterByRange = (tickets, { start, end }) =>
  tickets.filter((t) => t.createdDate >= start && t.createdDate <= end);

// ---------- KPIs ----------
const average = (nums) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null);

export function getKpis(tickets) {
  const completed = tickets.filter((t) => t.status === 'Completed');
  return {
    total: tickets.length,
    completed: completed.length,
    pending: tickets.filter((t) => ['New', 'Assigned', 'In Progress'].includes(t.status)).length,
    overdue: tickets.filter((t) => t.status === 'Overdue').length,
    avgRating: average(completed.map((t) => t.rating)),
  };
}

// ---------- Charts ----------
export function getDailyVolume(tickets, { start, end }) {
  if (start > end) return [];
  let first = start;
  if (first < addDays(end, -30)) first = addDays(end, -30);
  const days = [];
  for (let d = first; d <= end; d = addDays(d, 1)) {
    days.push({ date: d, label: formatShort(d), tickets: tickets.filter((t) => t.createdDate === d).length });
  }
  return days;
}

export const getStatusCounts = (tickets) =>
  STATUSES.map((status) => ({ name: status, value: tickets.filter((t) => t.status === status).length }));

export function countBy(tickets, field) {
  const counts = {};
  tickets.forEach((t) => { counts[t[field]] = (counts[t[field]] || 0) + 1; });
  return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

// ---------- Technician performance ----------
export function getTechnicianStats(tickets) {
  const stats = technicianList.map((tech) => {
    const assigned = tickets.filter((t) => t.assignedTechnicianId === tech.id);
    const completed = assigned.filter((t) => t.status === 'Completed');
    const onTime = completed.filter((t) => t.completedDate <= t.dueDate);
    const avgRating = average(completed.map((t) => t.rating));
    return {
      id: tech.id,
      name: tech.name,
      zone: tech.zone,
      skills: tech.skills.join(', '),
      assigned: assigned.length,
      completed: completed.length,
      onTimeRate: completed.length ? (onTime.length / completed.length) * 100 : null,
      avgRating,
    };
  });

  const maxCompleted = Math.max(0, ...stats.map((t) => t.completed));
  const scored = stats.map((t) => ({
    ...t,
    performanceScore: t.completed && maxCompleted
      ? (40 * t.completed / maxCompleted) + (30 * t.onTimeRate / 100) + (30 * t.avgRating / 5)
      : null,
  }));
  const ranked = scored
    .filter((t) => t.performanceScore !== null)
    .sort((a, b) =>
      b.performanceScore - a.performanceScore ||
      b.completed - a.completed ||
      b.onTimeRate - a.onTimeRate ||
      b.avgRating - a.avgRating ||
      a.name.localeCompare(b.name)
    );
  const ranks = new Map(ranked.map((t, index) => [t.id, index + 1]));
  return scored.map((t) => ({ ...t, rank: ranks.get(t.id) ?? null }));
}

// Top 3 by combined performance score (only technicians with completed jobs)
export function getTopTechnicians(stats) {
  return stats
    .filter((t) => t.completed > 0)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3);
}

// ---------- Insight ----------
const getLeaders = (tickets, field) => {
  const counts = countBy(tickets, field);
  if (counts.length === 0) return [];
  const highest = counts[0].value;
  return counts.filter((item) => item.value === highest);
};

export function getInsight(tickets) {
  if (tickets.length < 5) return null;
  const zoneLeaders = getLeaders(tickets, 'zone');
  const serviceLeaders = getLeaders(tickets, 'serviceType');
  const overdueLeaders = getLeaders(tickets.filter((t) => t.status === 'Overdue'), 'zone');
  const zoneNames = zoneLeaders.map((zone) => zone.name).join(', ');
  const zoneCount = zoneLeaders[0].value;
  const zoneShare = Math.round((zoneCount / tickets.length) * 100);
  const zoneText = zoneLeaders.length === 1
    ? `${zoneNames} is the busiest zone with ${zoneCount} of ${tickets.length} tickets (${zoneShare}%).`
    : `${zoneNames} are tied as the busiest zones with ${zoneCount} of ${tickets.length} tickets each (${zoneShare}% each).`;
  const serviceNames = serviceLeaders.map((service) => service.name).join(', ');
  const serviceCount = serviceLeaders[0].value;
  const serviceText = serviceLeaders.length === 1
    ? `${serviceNames} is the most requested service (${serviceCount} ${serviceCount === 1 ? 'ticket' : 'tickets'}).`
    : `${serviceNames} are tied as the most requested services (${serviceCount} tickets each).`;
  const overdueText = overdueLeaders.length
    ? `The most overdue tickets are in ${overdueLeaders.map((zone) => zone.name).join(', ')} (${overdueLeaders[0].value} each).`
    : 'No tickets are overdue in this period.';
  return `${zoneText} ${serviceText} ${overdueText}`;
}

// ---------- CSV export ----------
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export function exportTechnicianCsv(rows, range) {
  const headers = ['Rank', 'Technician', 'Performance Score (/100)', 'Skills', 'Zone', 'Tasks Assigned', 'Tasks Completed', 'On-time Rate (%)', 'Avg Rating'];
  const lines = rows.map((r) =>
    [
      r.rank ?? 'N/A',
      r.name,
      r.performanceScore === null ? 'N/A' : r.performanceScore.toFixed(1),
      r.skills,
      r.zone,
      r.assigned,
      r.completed,
      r.onTimeRate === null ? 'N/A' : r.onTimeRate.toFixed(1),
      r.avgRating === null ? 'N/A' : r.avgRating.toFixed(1),
    ].map(csvCell).join(',')
  );
  const blob = new Blob([[headers.map(csvCell).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `technician-performance_${range.start}_to_${range.end}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
