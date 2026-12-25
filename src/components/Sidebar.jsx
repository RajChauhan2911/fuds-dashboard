import { LayoutDashboard, BarChart3, PieChart, Users, ShieldCheck } from 'lucide-react';

const links = [
  { href: '#overview', label: 'Overview', icon: LayoutDashboard },
  { href: '#trends', label: 'Ticket Trend', icon: BarChart3 },
  { href: '#breakdown', label: 'Breakdowns', icon: PieChart },
  { href: '#technicians', label: 'Technicians', icon: Users },
];

export default function Sidebar() {
  return (
    <aside className="bg-slate-900 text-slate-300 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
      <div className="flex items-center gap-2 px-4 py-4 md:px-5 md:py-6">
        <ShieldCheck className="h-6 w-6 text-blue-400" />
        <div>
          <p className="text-base font-semibold leading-tight text-white">FUDS International</p>
          <p className="text-xs text-slate-400">Security &amp; Home Automation</p>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        {links.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={href}
            className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-800 hover:text-white"
          >
            <Icon className="h-4 w-4" />
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
