import { useNotificationStore } from "@/stores/notification-store";

const getState = () => useNotificationStore.getState();

beforeEach(() => {
  useNotificationStore.setState({ unreadCount: 0 });
});

describe("notification-store", () => {
  it("has initial unreadCount of 0", () => {
    expect(getState().unreadCount).toBe(0);
  });

  it("setUnreadCount sets count", () => {
    getState().setUnreadCount(5);
    expect(getState().unreadCount).toBe(5);
  });

  it("decrementUnread decrements by 1", () => {
    getState().setUnreadCount(3);
    getState().decrementUnread();
    expect(getState().unreadCount).toBe(2);
  });

  it("decrementUnread does not go below 0", () => {
    getState().setUnreadCount(0);
    getState().decrementUnread();
    expect(getState().unreadCount).toBe(0);
  });

  it("clearUnread sets count to 0", () => {
    getState().setUnreadCount(10);
    getState().clearUnread();
    expect(getState().unreadCount).toBe(0);
  });
});
