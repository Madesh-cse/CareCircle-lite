import type { LucideIcon } from "lucide-react";

interface SummaryCardProps {
  title: string;
  count: number;
  description: string;
  icon: LucideIcon;
  gradient: string; // e.g. "from-red-500 to-rose-500"
}

export default function SummaryCard({
  title,
  count,
  description,
  icon: Icon,
  gradient,
}: SummaryCardProps) {
  return (
    <article
      className="group flex min-w-0 items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
      aria-label={`${title}: ${count}`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br ${gradient} text-white shadow-md transition group-hover:scale-105`}
        aria-hidden="true"
      >
        <Icon size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="truncate text-xs text-gray-400">{description}</p>
      </div>

      <p className="shrink-0 text-3xl font-bold tracking-tight text-gray-900">
        {count}
      </p>
    </article>
  );
}