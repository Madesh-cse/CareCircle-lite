export type TaskType =| "medicine"| "appointment"| "check_in";

export type TaskStatus =| "pending"| "completed";

export interface CareTask {
  id: number;
  care_recipient_id: number;
  assigned_to_id: number | null;
  completed_by_id: number | null;
  title: string;
  description: string | null;
  task_type: TaskType;
  status: TaskStatus;
  due_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TodayDashboard {
  recipient_id: number;
  date: string;
  timezone: string;
  overdue: CareTask[];
  due: CareTask[];
  done: CareTask[];
}

export interface CreateTaskPayload {
  care_recipient_id: number;
  assigned_to_id: number | null;
  title: string;
  description: string | null;
  task_type: TaskType;
  due_at: string;
}