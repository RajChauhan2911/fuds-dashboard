// Simple white panel with a heading, used for every chart/table
export default function Card({ id, title, subtitle, action, children, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-4 rounded-lg border border-slate-200 bg-white p-4 md:p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-800">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ message = 'No data for the selected period.' }) {
  return <div className="flex h-48 items-center justify-center text-sm text-slate-400">{message}</div>;
}
