
import { useEffect, useState } from "react";
import { AlertCircle, CalendarDays, CheckCircle2, Clock, Plus, RefreshCw, Sparkles } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import TaskSection from "../components/dashboard/TaskSection";
import AddTaskModal from "../components/tasks/AddTaskModal";
import { getTodayDashboard, completeTask } from "../services/taskService";
import type { TodayDashboard } from "../types/task";

const RECIPIENT_ID = 1;
const CURRENT_FAMILY_MEMBER_ID = 1;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function ProgressRing({ value }: { value: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative h-28 w-28 shrink-0" role="progressbar" aria-label="Daily task completion" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="9" className="stroke-gray-100" />
        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="9" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="stroke-emerald-500 transition-all duration-700" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-gray-900">{value}%</span>
    </div>
  );
}

export default function TodayPage() {
  const [dashboard, setDashboard] = useState<TodayDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showAddTask, setShowAddTask] = useState(false);
  const [completingTaskId, setCompletingTaskId] = useState<number | null>(null);
  const [completionError, setCompletionError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getTodayDashboard(RECIPIENT_ID);

        if (isMounted) {
          setDashboard(data);
        }
      } catch (err) {
        console.error("Failed to fetch today dashboard:", err);

        if (isMounted) {
          setDashboard(null);
          setError("Unable to load today's care tasks. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const handleRetry = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleTaskCreated = () => {
    setShowAddTask(false);
    setRefreshKey((previous) => previous + 1);
  };

  const handleCompleteTask = async (taskId: number) => {
    if (completingTaskId !== null) return;

    try {
      setCompletingTaskId(taskId);
      setCompletionError(null);

      await completeTask(taskId, CURRENT_FAMILY_MEMBER_ID);

      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      console.error("Failed to complete task:", err);
      setCompletionError("Unable to complete this task. Please try again.");
    } finally {
      setCompletingTaskId(null);
    }
  };

  if (loading && !dashboard) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-44 animate-pulse rounded-3xl bg-gray-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-2xl bg-gray-200" />
            ))}
          </div>
          <div className="space-y-4">
            <div className="h-40 animate-pulse rounded-2xl bg-gray-200" />
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-20 animate-pulse rounded-2xl bg-gray-200" />
            ))}
          </div>
        </div>
        <p className="text-center text-sm text-gray-500">Loading your care dashboard...</p>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="max-w-md rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={28} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Dashboard unavailable</h2>
          <p className="mt-2 text-sm text-gray-500">{error || "We couldn't retrieve your care information."}</p>
          <button type="button" onClick={handleRetry} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-emerald-600 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] hover:shadow-lg">
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const totalTasks = dashboard.overdue.length + dashboard.due.length + dashboard.done.length;
  const pendingTasks = dashboard.overdue.length + dashboard.due.length;
  const completionRate = totalTasks === 0 ? 0 : Math.round((dashboard.done.length / totalTasks) * 100);

  const formattedDate = new Date(`${dashboard.date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: dashboard.timezone,
  });

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-500 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-teal-300/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
              <CalendarDays size={14} />
              {formattedDate}
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              {getGreeting()} <span aria-hidden="true">👋</span>
            </h1>

            <p className="mt-2 flex items-center gap-2 text-sm text-emerald-50 sm:text-base">
              <Sparkles size={16} className="shrink-0" />
              {totalTasks === 0
                ? "No care tasks scheduled for today."
                : pendingTasks === 0
                  ? "Everything is taken care of today. Great job!"
                  : `${pendingTasks} ${pendingTasks === 1 ? "task needs" : "tasks need"} attention today. Let's take care of every little thing.`}
            </p>
          </div>

          <button type="button" onClick={() => setShowAddTask(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-md transition hover:scale-[1.02] hover:shadow-xl">
            <Plus size={18} />
            Add Task
          </button>
        </div>
      </header>

      {completionError && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {completionError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <TaskSection
            title="Overdue tasks"
            description="These tasks need your attention."
            tasks={dashboard.overdue}
            variant="overdue"
            onComplete={handleCompleteTask}
            completingTaskId={completingTaskId}
          />

          <TaskSection
            title="Due today"
            description="Your upcoming care responsibilities."
            tasks={dashboard.due}
            variant="due"
            onComplete={handleCompleteTask}
            completingTaskId={completingTaskId}
          />

          <TaskSection
            title="Completed tasks"
            description="Care activities completed by your family."
            tasks={dashboard.done}
            variant="done"
            onComplete={handleCompleteTask}
            completingTaskId={completingTaskId}
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-5">
              <ProgressRing value={completionRate} />
              <div>
                <h2 className="font-semibold text-gray-900">Daily progress</h2>
                <p className="mt-1 text-sm text-gray-500">{dashboard.done.length} of {totalTasks} tasks completed</p>
                <p className="mt-2 text-xs font-medium text-emerald-600">
                  {totalTasks === 0
                    ? "Add a task to get started."
                    : completionRate === 100
                      ? "Amazing, all done! 🎉"
                      : "Keep going, you're doing great!"}
                </p>
              </div>
            </div>
          </section>

          <SummaryCard title="Overdue" count={dashboard.overdue.length} description="Tasks that need attention" icon={AlertCircle} gradient="from-red-500 to-rose-500" />
          <SummaryCard title="Due Today" count={dashboard.due.length} description="Tasks waiting to be completed" icon={Clock} gradient="from-amber-400 to-orange-500" />
          <SummaryCard title="Completed" count={dashboard.done.length} description="Tasks successfully completed" icon={CheckCircle2} gradient="from-emerald-500 to-teal-500" />
        </aside>
      </div>

      {showAddTask && (
        <AddTaskModal
          recipientId={RECIPIENT_ID}
          onClose={() => setShowAddTask(false)}
          onCreated={handleTaskCreated}
        />
      )}
    </div>
  );
}
