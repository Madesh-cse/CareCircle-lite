
import api from "./api";
import type { FamilyMember, FamilyMemberCreate } from "../types/family";

export const getFamilyMembers = async (
  recipientId: number
): Promise<FamilyMember[]> => {
  const response = await api.get<FamilyMember[]>("/family-members", {
    params: {
      recipient_id: recipientId,
    },
  });

  return response.data;
};

export const createFamilyMember = async (
  payload: FamilyMemberCreate
): Promise<FamilyMember> => {
  const response = await api.post<FamilyMember>(
    "/family-members",
    payload
  );

  return response.data;
};
