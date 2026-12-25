import { getRuntimeConfig } from "@/config/env";
import { GUEST_PARTICIPANT_ID } from "@/data/mockData";
import { apiRequest } from "@/lib/api/httpClient";
import {
  assertMockHealthy,
  loadMockStore,
  updateMockStore,
} from "@/mocks/mockStore";
import type {
  ActivityMessage,
  ChatBubble,
  UserProfile,
} from "@/types/marketplace";

export interface IncomingMessageEvent {
  readonly conversationId: string;
  readonly messageId: string;
  readonly senderId: string;
  readonly text: string;
  readonly createdAt: string;
}

export function isConversationUnreadFor(
  message: ActivityMessage,
  participantId: string
): boolean {
  return message.unreadByParticipantIds.includes(participantId);
}

export const messagingService = {
  /**
   * Opens a credentialed SSE stream (`/api/v1/events`) in API mode with
   * exponential-backoff reconnection. Returns a cleanup function.
   */
  subscribeToEvents(
    onMessageCreated: (event: IncomingMessageEvent) => void
  ): () => void {
    const config = getRuntimeConfig();
    if (config.dataMode !== "api" || typeof EventSource === "undefined") {
      return () => undefined;
    }

    let disposed = false;
    let source: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    const connect = () => {
      if (disposed) return;
      source = new EventSource(`${config.apiBaseUrl}/events`, {
        withCredentials: true,
      });

      source.addEventListener("connected", () => {
        attempt = 0;
      });

      source.addEventListener("message.created", (rawEvent) => {
        try {
          const data = JSON.parse(
            (rawEvent as MessageEvent<string>).data
          ) as IncomingMessageEvent;
          if (data && typeof data.conversationId === "string") {
            onMessageCreated(data);
          }
        } catch {
          // Ignore malformed SSE payload
        }
      });

      source.onerror = () => {
        source?.close();
        source = null;
        if (disposed) return;
        const delayMs = Math.min(1000 * 2 ** attempt, 30000);
        attempt += 1;
        reconnectTimer = setTimeout(connect, delayMs);
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) {
        clearTimeout(reconnectTimer);
      }
      source?.close();
    };
  },

  async listConversations(): Promise<{
    readonly messages: readonly ActivityMessage[];
    readonly chatThreads: Readonly<Record<string, readonly ChatBubble[]>>;
  }> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<{
        readonly messages: readonly ActivityMessage[];
        readonly chatThreads: Readonly<Record<string, readonly ChatBubble[]>>;
      }>("/conversations");
    }
    assertMockHealthy();
    const store = loadMockStore();
    return {
      messages: store.messages,
      chatThreads: store.chatThreads,
    };
  },

  async markRead(
    conversationId: string,
    actor: UserProfile | null
  ): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<void>(
        `/conversations/${encodeURIComponent(conversationId)}/read`,
        { method: "POST" }
      );
      return;
    }

    const actorId = actor?.id ?? GUEST_PARTICIPANT_ID;
    updateMockStore((store) => ({
      ...store,
      messages: store.messages.map((msg) => {
        if (msg.id !== conversationId) return msg;
        if (!msg.unreadByParticipantIds.includes(actorId)) return msg;
        return {
          ...msg,
          unreadByParticipantIds: msg.unreadByParticipantIds.filter(
            (id) => id !== actorId
          ),
        };
      }),
      chatThreads: {
        ...store.chatThreads,
        [conversationId]: (store.chatThreads[conversationId] ?? []).map((b) =>
          b.readByParticipantIds.includes(actorId)
            ? b
            : { ...b, readByParticipantIds: [...b.readByParticipantIds, actorId] }
        ),
      },
    }));
  },

  async sendReply(
    conversationId: string,
    text: string,
    actor: UserProfile | null
  ): Promise<ChatBubble> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<ChatBubble>(
        `/conversations/${encodeURIComponent(conversationId)}/messages`,
        {
          method: "POST",
          body: { text: text.trim() },
        }
      );
    }

    const trimmed = text.trim();
    const actorId = actor?.id ?? GUEST_PARTICIPANT_ID;
    const nowIso = new Date().toISOString();

    const bubble: ChatBubble = {
      id: `bubble-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      conversationId,
      senderId: actorId,
      sender: "me",
      text: trimmed,
      createdAt: nowIso,
      readByParticipantIds: [actorId],
    };

    updateMockStore((store) => ({
      ...store,
      messages: store.messages.map((msg) => {
        if (msg.id !== conversationId) return msg;
        const recipients = msg.participantIds.filter((id) => id !== actorId);
        return {
          ...msg,
          lastMessage: trimmed,
          lastMessageAt: nowIso,
          unreadByParticipantIds: recipients,
        };
      }),
      chatThreads: {
        ...store.chatThreads,
        [conversationId]: [...(store.chatThreads[conversationId] ?? []), bubble],
      },
    }));

    return bubble;
  },
};
