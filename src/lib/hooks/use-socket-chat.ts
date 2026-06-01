"use client";

import { useEffect, useRef, useCallback } from "react";
import { getSocket, connectSocket } from "@/lib/socket";
import { useChatStore } from "@/stores/chat-store";
import { chatApi } from "@/lib/api/chat";
import type { Message } from "@/types";

interface UseSocketChatOptions {
  conversationId: string;
  userId: string;
}

export function useSocketChat({ conversationId, userId }: UseSocketChatOptions) {
  const addMessage = useChatStore((s) => s.addMessage);
  const setTyping = useChatStore((s) => s.setTyping);
  const markConversationRead = useChatStore((s) => s.markConversationRead);
  const lastTypingEmit = useRef(0);

  useEffect(() => {
    connectSocket();
    const socket = getSocket();

    function onNewMessage(message: Message) {
      if (message.conversationId === conversationId) {
        if (message.senderId !== userId) {
          addMessage(conversationId, message);
        }
      }
    }

    function onUserTyping(data: { userId: string; conversationId: string }) {
      if (data.conversationId === conversationId && data.userId !== userId) {
        setTyping(conversationId, true);
        setTimeout(() => setTyping(conversationId, false), 3000);
      }
    }

    function onMessagesRead(data: { userId: string; conversationId: string }) {
      if (data.conversationId === conversationId) {
        markConversationRead(conversationId);
      }
    }

    socket.on("new_message", onNewMessage);
    socket.on("user_typing", onUserTyping);
    socket.on("messages_read", onMessagesRead);

    chatApi.markAsRead(conversationId).catch(() => {});

    return () => {
      socket.off("new_message", onNewMessage);
      socket.off("user_typing", onUserTyping);
      socket.off("messages_read", onMessagesRead);
    };
  }, [conversationId, userId, addMessage, setTyping, markConversationRead]);

  const sendMessage = useCallback(
    async (body: string, attachmentKey?: string, attachmentName?: string) => {
      const { data: message } = await chatApi.sendMessage(
        conversationId,
        body,
        attachmentKey,
        attachmentName,
      );
      addMessage(conversationId, message);
      return message;
    },
    [conversationId, addMessage],
  );

  const sendTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastTypingEmit.current < 2000) return;
    lastTypingEmit.current = now;
    const socket = getSocket();
    socket.emit("typing", { conversationId });
  }, [conversationId]);

  const sendReadReceipt = useCallback(() => {
    const socket = getSocket();
    socket.emit("read_receipt", { conversationId });
    chatApi.markAsRead(conversationId).catch(() => {});
  }, [conversationId]);

  return { sendMessage, sendTyping, sendReadReceipt };
}
