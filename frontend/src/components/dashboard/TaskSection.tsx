
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import type { CareTask } from "../../types/task";
import TaskCard from "./TaskCard";

interface TaskSectionProps {
  title: string;
  description: string;
  tasks: CareTask[];
  variant: "overdue" | "due" | "done";
  onComplete: (taskId: number) => void;
  completingTaskId: number | null;
}

const sectionConfig = {
  overdue: {
    icon: AlertCircle,
    iconBg: "bg-red-50 text-red-600",
    badge: "bg-red-50 text-red-700",
    emptyTitle: "No overdue tasks",
    emptyText: "You're all caught up.",
  },
  due: {
    icon: Clock,
    iconBg: "bg-amber-50 text-amber-600",
    badge: "bg-amber-50 text-amber-700",
    emptyTitle: "Nothing pending today",
    emptyText: "Your schedule is clear.",
  },
  done: {
    icon: CheckCircle2,
    iconBg: "bg-emerald-50 text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700",
    emptyTitle: "No completed tasks yet",
    emptyText: "Completed tasks will appear here.",
  },
};

export default function TaskSection({ title, description, tasks, variant, onComplete, completingTaskId }: TaskSectionProps) {
  const config = sectionConfig[variant];
  const Icon = config.icon;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${config.iconBg}`}>
            <Icon size={19} />
          </div>
          <div>
            <h2 className="font-semibold leading-tight text-gray-900">{title}</h2>
            <p className="text-xs text-gray-500">{description}</p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${config.badge}`}>
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>
      {tasks.length > 0 ? (
        <div className="grid gap-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              variant={variant}
              onComplete={onComplete}
              isCompleting={completingTaskId === task.id}
            />
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-white/60 px-4 py-3">
          <CheckCircle2 className="shrink-0 text-emerald-500" size={20} />
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-800">{config.emptyTitle}.</span>{" "}
            {config.emptyText}
          </p>
        </div>
      )}
    </section>
  );
}
