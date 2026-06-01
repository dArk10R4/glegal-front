import { useChatStore } from "@/stores/chat-store";
import type { Conversation, Message } from "@/types";

const getState = () => useChatStore.getState();

const mockMessage = (overrides: Partial<Message> = {}): Message =>
  ({
    id: "msg-1",
    content: "hello",
    senderId: "user-1",
    conversationId: "conv-1",
    isRead: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  }) as Message;

const mockConversation = (
  overrides: Partial<Conversation> = {},
): Conversation =>
  ({
    id: "conv-1",
    participants: [],
    lastMessage: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  }) as Conversation;

beforeEach(() => {
  useChatStore.setState({
    conversations: [],
    activeConversationId: null,
    messages: {},
    unreadCount: 0,
    typingUsers: {},
  });
});

describe("chat-store", () => {
  it("has empty initial state", () => {
    expect(getState().conversations).toEqual([]);
    expect(getState().activeConversationId).toBeNull();
    expect(getState().messages).toEqual({});
    expect(getState().unreadCount).toBe(0);
  });

  it("setConversations replaces list", () => {
    const convs = [mockConversation()];
    getState().setConversations(convs);
    expect(getState().conversations).toEqual(convs);
  });

  it("setActiveConversation sets ID", () => {
    getState().setActiveConversation("conv-1");
    expect(getState().activeConversationId).toBe("conv-1");
  });

  it("addMessage appends to conversation", () => {
    const msg1 = mockMessage({ id: "msg-1" });
    const msg2 = mockMessage({ id: "msg-2" });
    getState().addMessage("conv-1", msg1);
    getState().addMessage("conv-1", msg2);
    expect(getState().messages["conv-1"]).toHaveLength(2);
    expect(getState().messages["conv-1"][1].id).toBe("msg-2");
  });

  it("addMessage creates array if missing", () => {
    const msg = mockMessage();
    getState().addMessage("new-conv", msg);
    expect(getState().messages["new-conv"]).toHaveLength(1);
  });

  it("setMessages replaces messages for a conversation", () => {
    getState().addMessage("conv-1", mockMessage());
    const newMsgs = [mockMessage({ id: "replaced" })];
    getState().setMessages("conv-1", newMsgs);
    expect(getState().messages["conv-1"]).toEqual(newMsgs);
  });

  it("prependMessages prepends to existing messages", () => {
    getState().addMessage("conv-1", mockMessage({ id: "existing" }));
    getState().prependMessages("conv-1", [mockMessage({ id: "older" })]);
    expect(getState().messages["conv-1"][0].id).toBe("older");
    expect(getState().messages["conv-1"][1].id).toBe("existing");
  });

  it("setUnreadCount updates count", () => {
    getState().setUnreadCount(7);
    expect(getState().unreadCount).toBe(7);
  });

  it("setTyping sets typing flag per conversation", () => {
    getState().setTyping("conv-1", true);
    expect(getState().typingUsers["conv-1"]).toBe(true);
    getState().setTyping("conv-1", false);
    expect(getState().typingUsers["conv-1"]).toBe(false);
  });

  it("markConversationRead sets isRead on all messages", () => {
    getState().addMessage("conv-1", mockMessage({ id: "m1", isRead: false }));
    getState().addMessage("conv-1", mockMessage({ id: "m2", isRead: false }));
    getState().markConversationRead("conv-1");
    const msgs = getState().messages["conv-1"];
    expect(msgs.every((m) => m.isRead)).toBe(true);
  });
});
