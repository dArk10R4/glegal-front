import apiClient from "./client";
import type { Conversation, Message, PaginatedResponse } from "@/types";

export const chatApi = {
  getConversations() {
    return apiClient.get<Conversation[]>("/conversations");
  },

  createConversation(lawyerId: string) {
    return apiClient.post<Conversation>("/conversations", { lawyerId });
  },

  getUnreadCount() {
    return apiClient.get<{ count: number }>("/conversations/unread-count");
  },

  getMessages(
    conversationId: string,
    params?: { page?: number; limit?: number },
  ) {
    return apiClient.get<PaginatedResponse<Message>>(
      `/conversations/${conversationId}/messages`,
      { params },
    );
  },

  sendMessage(
    conversationId: string,
    body: string,
    attachmentKey?: string,
    attachmentName?: string,
  ) {
    return apiClient.post<Message>(
      `/conversations/${conversationId}/messages`,
      { body, attachmentKey, attachmentName },
    );
  },

  markAsRead(conversationId: string) {
    return apiClient.put(`/conversations/${conversationId}/read`);
  },
};
