export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

export interface AssistantChatResponse {
  reply: string;
  thinking?: string;
}