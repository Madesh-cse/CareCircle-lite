
export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface AssistantRequest {
  recipient_id: number;
  question: string;
}

export interface AssistantStreamMetadata {
  latency_ms: number;
}
