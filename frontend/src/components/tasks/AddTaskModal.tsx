import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import {
  X,
  Plus,
  LoaderCircle,
  Pill,
  CalendarDays,
  HeartHandshake,
  CalendarClock,
  ChevronDown,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";

import { createTask } from "../../services/taskService";
import { getFamilyMembers } from "../../services/familyService";

import type { TaskType } from "../../types/task";
import type { FamilyMember } from "../../types/family";

interface AddTaskModalProps {
  recipientId: number;
  onClose: () => void;
  onCreated: () => void;
}

const TITLE_MAX = 200;

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50/60 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition hover:border-gray-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

const taskTypeOptions: {
  value: TaskType;
  label: string;
  icon: LucideIcon;
  iconTint: string;
  selected: string;
}[] = [
  {
    value: "medicine",
    label: "Medicine",
    icon: Pill,
    iconTint: "bg-violet-100 text-violet-600",
    selected: "border-violet-400 bg-violet-50/70 ring-4 ring-violet-100",
  },
  {
    value: "appointment",
    label: "Appointment",
    icon: CalendarDays,
    iconTint: "bg-sky-100 text-sky-600",
    selected: "border-sky-400 bg-sky-50/70 ring-4 ring-sky-100",
  },
  {
    value: "check_in",
    label: "Check-in",
    icon: HeartHandshake,
    iconTint: "bg-rose-100 text-rose-600",
    selected: "border-rose-400 bg-rose-50/70 ring-4 ring-rose-100",
  },
];

// Format current local date/time for datetime-local input.
function getLocalDateTimeValue(): string {
  const now = new Date();
  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item: { msg?: string }) => item.msg || "Validation error")
        .join(", ");
    }

    return error.message || "Unable to create task.";
  }

  return "Something went wrong. Please try again.";
}

export default function AddTaskModal({
  recipientId,
  onClose,
  onCreated,
}: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [taskType, setTaskType] = useState<TaskType>("medicine");
  const [dueAt, setDueAt] = useState(getLocalDateTimeValue());
  const [assignedToId, setAssignedToId] = useState("");

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchMembers = async () => {
      try {
        setMembersLoading(true);

        const members = await getFamilyMembers(recipientId);

        if (isMounted) {
          setFamilyMembers(members);
          setMembersError(null);
        }
      } catch (err) {
        console.error("Failed to load family members:", err);

        if (isMounted) {
          setMembersError(
            "Family members could not be loaded. You can still create an unassigned task."
          );
        }
      } finally {
        if (isMounted) {
          setMembersLoading(false);
        }
      }
    };

    fetchMembers();

    return () => {
      isMounted = false;
    };
  }, [recipientId]);

  // Close with the Escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    setError(null);

    try {
      setSaving(true);

      await createTask({
        care_recipient_id: recipientId,
        assigned_to_id: assignedToId ? Number(assignedToId) : null,
        title: title.trim(),
        description: description.trim() || null,
        task_type: taskType,
        due_at: new Date(dueAt).toISOString(),
      });

      onCreated();
    } catch (err) {
      console.error("Failed to create task:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-task-title"
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl ring-1 ring-black/5 sm:rounded-3xl"
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-500 px-5 py-5 text-white sm:px-6">
          <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-32 w-32 rounded-full bg-teal-300/25 blur-2xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30 backdrop-blur">
                <ClipboardList size={24} />
              </div>

              <div>
                <h2
                  id="add-task-title"
                  className="text-xl font-bold tracking-tight"
                >
                  Add a care task
                </h2>

                <p className="mt-0.5 text-sm text-emerald-50">
                  Create a new responsibility for your family.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close add task form"
              className="rounded-xl p-2 text-white/80 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Scrollable body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Task title */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="task-title" className={labelClass}>
                  Task title <span className="text-red-500">*</span>
                </label>

                <span className="mb-1.5 text-xs text-gray-400">
                  {title.length}/{TITLE_MAX}
                </span>
              </div>

              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Take morning medicine"
                minLength={2}
                maxLength={TITLE_MAX}
                required
                autoFocus
                className={inputClass}
              />
            </div>

            {/* Task category */}
            <fieldset>
              <legend className={labelClass}>
                Task category <span className="text-red-500">*</span>
              </legend>

              <div
                role="radiogroup"
                aria-label="Task category"
                className="grid grid-cols-3 gap-2.5"
              >
                {taskTypeOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = taskType === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setTaskType(option.value)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-xs font-semibold transition ${
                        isSelected
                          ? `${option.selected} text-gray-900`
                          : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                          isSelected
                            ? option.iconTint
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <Icon size={18} />
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Description */}
            <div>
              <label htmlFor="task-description" className={labelClass}>
                Description{" "}
                <span className="font-normal text-gray-400">(optional)</span>
              </label>

              <textarea
                id="task-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add any helpful instructions..."
                rows={3}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Due date + assignee */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="task-due-at" className={labelClass}>
                  Due date and time <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <CalendarClock
                    size={17}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="task-due-at"
                    type="datetime-local"
                    value={dueAt}
                    onChange={(event) => setDueAt(event.target.value)}
                    required
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="task-assignee" className={labelClass}>
                  Assign to
                </label>

                <div className="relative">
                  <select
                    id="task-assignee"
                    value={assignedToId}
                    onChange={(event) => setAssignedToId(event.target.value)}
                    disabled={membersLoading || familyMembers.length === 0}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="">Unassigned</option>

                    {familyMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>
            </div>

            {membersLoading && (
              <p className="-mt-2 flex items-center gap-2 text-xs text-gray-400">
                <LoaderCircle size={13} className="animate-spin" />
                Loading family members...
              </p>
            )}

            {membersError && (
              <p className="-mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                {membersError}
              </p>
            )}

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}
          </div>

          {/* Sticky footer actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !title.trim() || !dueAt}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-600 to-teal-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Create task
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}