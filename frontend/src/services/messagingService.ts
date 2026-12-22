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

export function isConversationUnreadFor(
  message: ActivityMessage,
  participantId: string
): boolean {
  return message.unreadByParticipantIds.includes(participantId);
}

export const messagingService = {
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
