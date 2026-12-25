import Card, { EmptyState } from './Card';

export default function Leaderboard({ top }) {
  return (
    <Card title="Top Technicians" subtitle="Ranked by combined performance score">
      {top.length === 0 ? (
        <EmptyState message="No completed tickets in this period." />
      ) : (
        <ol className="space-y-3">
          {top.map((t, i) => (
            <li key={t.id} className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                {t.rank ?? i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-800">{t.name}</p>
                <p className="text-xs text-slate-500">
                  {t.completed} completed · {t.onTimeRate.toFixed(1)}% on time
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-800">{t.performanceScore.toFixed(1)} / 100</p>
                <p className="text-xs text-slate-500">{t.avgRating.toFixed(1)} / 5 rating</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
