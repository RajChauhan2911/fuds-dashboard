import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { EmptyState } from './Card';

const STATUS_COLORS = {
  New: '#94a3b8',
  Assigned: '#93c5fd',
  'In Progress': '#2563eb',
  Completed: '#16a34a',
  Overdue: '#dc2626',
};

export function TicketTrendChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} interval={data.length > 14 ? 2 : 0} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey="tickets" name="Tickets" fill="#2563eb" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonut({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return <EmptyState />;
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={1}>
            {data.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
          </Pie>
          <Tooltip />
          <Legend formatter={(name) => `${name} (${data.find((d) => d.name === name).value})`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// Horizontal bars, used for service type and zone breakdowns
export function HorizontalBarChart({ data, color = '#2563eb' }) {
  if (data.length === 0) return <EmptyState />;
  return (
    <div style={{ height: Math.max(200, data.length * 36 + 20) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey="value" name="Tickets" fill={color} radius={[0, 3, 3, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
