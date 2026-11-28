import api from "./api";
import type { TodayDashboard, CreateTaskPayload, CareTask} from "../types/task";

export const getTodayDashboard = async (recipientId: number): Promise<TodayDashboard> => {
  const response = await api.get<TodayDashboard>(
    "/tasks/today",
    {
      params: {
        recipient_id: recipientId,
      },
    }
  );

  return response.data;
};

export const createTask = async (payload: CreateTaskPayload): Promise<CareTask> => {
  const response = await api.post<CareTask>(
    "/tasks",
    payload
  );

  return response.data;
};


export const completeTask = async (taskId: number,completedById: number): Promise<CareTask> => {
  const response = await api.patch<CareTask>(
    `/tasks/${taskId}/complete`,
    {
      completed_by_id: completedById,
    }
  );

  return response.data;
};
