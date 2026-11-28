export interface FamilyMemberCreate {
  care_recipient_id: number;
  name: string;
  email: string;
}

export interface FamilyMember {
  id: number;
  care_recipient_id: number;
  name: string;
  email: string;
  created_at: string;
}