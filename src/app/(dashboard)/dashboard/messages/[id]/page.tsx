"use client";

import { useEffect, useRef, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { format, isToday, isYesterday } from "date-fns";
import {
  ChevronLeft,
  Send,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

import { chatApi } from "@/lib/api/chat";
import { useSocketChat } from "@/lib/hooks/use-socket-chat";
import { useAuthStore } from "@/stores/auth-store";
import { useChatStore } from "@/stores/chat-store";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { formatMessageTime } from "@/lib/utils/format-date";
import { useLocale } from "@/lib/i18n/use-locale";
import { cn } from "@/lib/utils";
import type { Message, Conversation } from "@/types";

function getDateLabel(dateStr: string): string {
  const d = new Date(dateStr);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd MMM yyyy");
}

export default function ChatThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: conversationId } = use(params);
  const router = useRouter();
  const { t } = useDictionary();
  const { locale } = useLocale();
  const user = useAuthStore((s) => s.user);
  const messages = useChatStore((s) => s.messages[conversationId] || []);
  const setMessages = useChatStore((s) => s.setMessages);
  const isTyping = useChatStore((s) => s.typingUsers[conversationId]);

  const [inputValue, setInputValue] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { sendMessage, sendTyping, sendReadReceipt } = useSocketChat({
    conversationId,
    userId: user?.id || "",
  });

  const { data: convData } = useQuery({
    queryKey: ["conversation", conversationId],
    queryFn: () => chatApi.getConversations(),
  });

  const { isLoading: messagesLoading } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data } = await chatApi.getMessages(conversationId, { page: 1, limit: 50 });
      const items = data.items ?? data ?? [];
      setMessages(conversationId, items);
      return items;
    },
  });

  const conversations: Conversation[] = convData?.data ?? [];
  const conversation = conversations.find((c) => c.id === conversationId);
  const otherName = conversation?.lawyer?.user?.name || "Lawyer";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    sendReadReceipt();
  }, [sendReadReceipt]);

  async function handleSend() {
    const body = inputValue.trim();
    if (!body || sending) return;
    setSending(true);
    setInputValue("");
    try {
      await sendMessage(body);
    } catch {
      setInputValue(body);
    }
    setSending(false);
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  let lastDate = "";

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col -m-4 md:-m-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Button variant="ghost" size="icon-sm" render={<Link href="/dashboard/messages" />}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-9 w-9">
          <AvatarFallback className="text-sm font-semibold">
            {otherName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium text-sm">{otherName}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messagesLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={cn("flex", i % 2 ? "justify-end" : "")}>
                <Skeleton className={cn("h-10 rounded-2xl", i % 2 ? "w-48" : "w-56")} />
              </div>
            ))}
          </div>
        ) : (
          messages.map((msg: Message) => {
            const isOwn = msg.senderId === user?.id;
            const msgDate = getDateLabel(msg.createdAt);
            let showDate = false;
            if (msgDate !== lastDate) {
              showDate = true;
              lastDate = msgDate;
            }

            return (
              <div key={msg.id}>
                {showDate && (
                  <div className="flex justify-center py-3">
                    <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                      {msgDate}
                    </span>
                  </div>
                )}
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex mb-1", isOwn ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                      isOwn
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted rounded-bl-md",
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                    {msg.attachmentName && (
                      <p className="mt-1 text-xs opacity-70">📎 {msg.attachmentName}</p>
                    )}
                    <p className={cn("mt-1 text-[10px]", isOwn ? "text-primary-foreground/60" : "text-muted-foreground")}>
                      {formatMessageTime(msg.createdAt, locale)}
                    </p>
                  </div>
                </motion.div>
              </div>
            );
          })
        )}

        {isTyping && (
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-muted-foreground/50"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t p-4">
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); sendTyping(); }}
            onKeyDown={handleKeyDown}
            placeholder={t("dashboard.messages")}
            rows={1}
            className="flex-1 resize-none rounded-xl border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-h-[44px] max-h-32"
            style={{ height: "auto", overflow: "hidden" }}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
            }}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!inputValue.trim() || sending}
            className="rounded-xl h-[44px] w-[44px]"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
