
import { AlertCircle, CalendarDays, CheckCircle2, Clock, HeartHandshake, Pill, type LucideIcon } from "lucide-react";
import type { CareTask } from "../../types/task";

interface TaskCardProps {
  task: CareTask;
  variant: "overdue" | "due" | "done";
  onComplete: (taskId: number) => void;
  isCompleting: boolean;
}

const typeConfig: Record<string, { icon: LucideIcon; tint: string }> = {
  medicine: { icon: Pill, tint: "bg-violet-50 text-violet-600" },
  appointment: { icon: CalendarDays, tint: "bg-sky-50 text-sky-600" },
  check_in: { icon: HeartHandshake, tint: "bg-rose-50 text-rose-600" },
};

const variantConfig = {
  overdue: {
    accent: "bg-red-500",
    badge: "bg-red-50 text-red-700 ring-red-600/20",
    label: "Overdue",
    icon: AlertCircle,
  },
  due: {
    accent: "bg-amber-400",
    badge: "bg-amber-50 text-amber-700 ring-amber-600/20",
    label: "Pending",
    icon: Clock,
  },
  done: {
    accent: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    label: "Completed",
    icon: CheckCircle2,
  },
};

function formatTime(value: string | null) {
  if (!value) return "Not available";
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TaskCard({ task, variant, onComplete, isCompleting }: TaskCardProps) {
  const type = typeConfig[task.task_type] ?? typeConfig.check_in;
  const status = variantConfig[variant];
  const TypeIcon = type.icon;
  const StatusIcon = status.icon;
  const memberId = variant === "done" ? task.completed_by_id : task.assigned_to_id;
  const memberLabel = memberId == null ? "Unassigned" : `Family member #${memberId}`;
  const timeValue = variant === "done" && task.completed_at ? task.completed_at : task.due_at;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 pl-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <span className={`absolute inset-y-0 left-0 w-1.5 ${status.accent}`} aria-hidden="true" />
      <div className="flex items-start gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${type.tint}`}>
          <TypeIcon size={21} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className={`font-semibold ${variant === "done" ? "text-gray-500 line-through decoration-gray-300" : "text-gray-900"}`}>
                {task.title}
              </h3>
              <p className="mt-0.5 text-sm text-gray-500">{task.description || "No additional details"}</p>
            </div>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${status.badge}`}>
              <StatusIcon size={12} />
              {status.label}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 font-medium text-gray-600">
              <Clock size={13} />
              {formatTime(timeValue)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 py-1 pl-1 pr-2.5 font-medium text-gray-600">
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-linear-to-br from-emerald-500 to-teal-500 px-1 text-[10px] font-bold text-white">
                {memberId == null ? "?" : memberId}
              </span>
              {variant === "done" ? "Completed by" : "Assigned to"} {memberLabel}
            </span>
          </div>
          {variant !== "done" && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => onComplete(task.id)}
                disabled={isCompleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCompleting ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Completing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} />
                    Mark as Done
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
