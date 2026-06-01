import { io, type Socket } from "socket.io-client";
import { tokenManager } from "@/lib/auth/token-manager";
import { WS_URL } from "@/lib/utils/constants";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(`${WS_URL}/chat`, {
      autoConnect: false,
      auth: {
        token: tokenManager.getAccessToken(),
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });

    socket.on("connect_error", async (err) => {
      if (err.message === "unauthorized") {
        const refreshToken = tokenManager.getRefreshToken();
        if (refreshToken) {
          try {
            const { authApi } = await import("@/lib/api/auth");
            const { data } = await authApi.refresh(refreshToken);
            tokenManager.setTokens(data.accessToken, data.refreshToken);
            socket!.auth = { token: data.accessToken };
            socket!.connect();
          } catch {
            disconnectSocket();
          }
        }
      }
    });
  }
  return socket;
}

export function connectSocket(): void {
  const s = getSocket();
  s.auth = { token: tokenManager.getAccessToken() };
  if (!s.connected) {
    s.connect();
  }
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
