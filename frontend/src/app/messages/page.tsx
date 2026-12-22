"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { ChatThreadPanel } from "@/features/messaging/components/ChatThreadPanel";
import { MessageFilterBar } from "@/features/messaging/components/MessageFilterBar";
import { MessageThreadList } from "@/features/messaging/components/MessageThreadList";
import type { MessageFilter } from "@/types/marketplace";

export interface MessagesPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default function MessagesPage(_props: MessagesPageProps) {
  const {
    messages,
    chatThreads,
    unreadMessageCount,
    isMessageUnread,
    markMessageRead,
    replyToMessage,
    error,
    reloadData,
  } = useMarketplaceData();

  const [filter, setFilter] = useState<MessageFilter>("all");
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);

  const filteredMessages = useMemo(() => {
    if (filter === "all") return messages;
    return messages.filter((msg) => msg.type === filter);
  }, [messages, filter]);

  const counts = useMemo(
    () => ({
      all: messages.length,
      request: messages.filter((msg) => msg.type === "request").length,
      offer: messages.filter((msg) => msg.type === "offer").length,
    }),
    [messages]
  );

  const selectedMobileMessage = activeMessageId
    ? filteredMessages.find((msg) => msg.id === activeMessageId) ?? null
    : null;
  const selectedDesktopMessage =
    selectedMobileMessage ?? filteredMessages[0] ?? null;

  function handleSelectThread(messageId: string) {
    setActiveMessageId(messageId);
    void markMessageRead(messageId);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-headline-lg md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
              Messages
            </h1>
            {unreadMessageCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-label-md tabular-nums">
                {unreadMessageCount} new
              </span>
            )}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Coordinate free pickups and giveaways safely in public places.
          </p>
        </div>

        <Link
          href="/activity"
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-lg text-light-on-surface dark:text-dark-on-surface self-start sm:self-auto hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            person
          </span>
          <span>Account</span>
        </Link>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void reloadData()}
          className="mb-5"
        />
      )}

      {/* Main Messaging Shell */}
      <section
        aria-label="Handover conversations"
        className="rounded-2xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/80 dark:border-dark-outline-variant shadow-sm"
      >
        <div className="md:grid md:grid-cols-12 md:h-[580px]">
          {/* Inbox Pane */}
          <div
            className={`${
              selectedMobileMessage ? "hidden md:flex" : "flex"
            } md:col-span-5 flex-col md:border-r border-light-outline-variant/60 dark:border-dark-outline-variant min-h-[420px] md:min-h-0 md:h-full`}
          >
            <MessageFilterBar
              value={filter}
              onChange={(next) => {
                setFilter(next);
                setActiveMessageId(null);
              }}
              counts={counts}
            />

            <MessageThreadList
              messages={filteredMessages}
              selectedId={selectedDesktopMessage?.id ?? null}
              onSelect={handleSelectThread}
              isUnread={isMessageUnread}
              filter={filter}
            />
          </div>

          {/* Active Chat Thread Pane */}
          {selectedDesktopMessage ? (
            <div
              className={`${
                selectedMobileMessage ? "flex" : "hidden md:flex"
              } md:col-span-7 flex-col h-[520px] md:h-full`}
            >
              <div className="px-4 py-3.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveMessageId(null)}
                  aria-label="Back to messages"
                  className="md:hidden h-9 w-9 -ml-1 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_back
                  </span>
                </button>
                <span className="hidden md:flex h-9 w-9 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary items-center justify-center font-display text-[14px] font-bold shrink-0">
                  {selectedDesktopMessage.counterpartName.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate leading-tight">
                    {selectedDesktopMessage.counterpartName}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {selectedDesktopMessage.type === "offer"
                      ? "Giving Away · "
                      : "Requested · "}
                    {selectedDesktopMessage.itemTitle}
                  </p>
                </div>
              </div>

              <ChatThreadPanel
                message={selectedDesktopMessage}
                bubbles={chatThreads[selectedDesktopMessage.id] ?? []}
                onSendReply={replyToMessage}
              />
            </div>
          ) : (
            <div className="hidden md:flex md:col-span-7 items-center justify-center p-10 text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Select a conversation to view messages.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
