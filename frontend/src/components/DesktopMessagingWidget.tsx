"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { MessageFilterBar } from "@/features/messaging/components/MessageFilterBar";
import { MessageThreadList } from "@/features/messaging/components/MessageThreadList";
import { ChatThreadPanel } from "@/features/messaging/components/ChatThreadPanel";
import type { MessageFilter } from "@/types/marketplace";

export interface DesktopMessagingWidgetProps {
  readonly className?: string;
}

export function DesktopMessagingWidget({
  className = "",
}: DesktopMessagingWidgetProps) {
  const {
    messages,
    chatThreads,
    unreadMessageCount,
    isMessageUnread,
    markMessageRead,
    replyToMessage,
  } = useMarketplaceData();
  const [open, setOpen] = useState<boolean>(false);
  const [filter, setFilter] = useState<MessageFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredMessages = useMemo(
    () =>
      filter === "all"
        ? messages
        : messages.filter((msg) => msg.type === filter),
    [messages, filter]
  );

  const activeMessage = activeId
    ? messages.find((msg) => msg.id === activeId) ?? null
    : null;
  const activeBubbles = activeId ? chatThreads[activeId] ?? [] : [];

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleSelectThread(messageId: string) {
    setActiveId(messageId);
    void markMessageRead(messageId);
  }

  return (
    <div
      ref={containerRef}
      className={`hidden md:block fixed bottom-6 right-6 z-40 ${className}`}
    >
      {/* Floating Frosted-Glass Desktop Messaging Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Messages"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="absolute bottom-[68px] right-0 w-[360px] h-[460px] flex flex-col rounded-2xl overflow-hidden bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-xl backdrop-saturate-150 border border-light-outline-variant/80 dark:border-dark-outline-variant shadow-[0_18px_48px_rgba(0,68,76,0.16)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant flex items-center justify-between gap-2 shrink-0">
              {activeMessage ? (
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    aria-label="Back to messages"
                    className="h-8 w-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high shrink-0"
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      arrow_back
                    </span>
                  </button>
                  <div className="min-w-0">
                    <p className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate leading-tight">
                      {activeMessage.counterpartName}
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {activeMessage.itemTitle}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    forum
                  </span>
                  <h2 className="font-display text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Messages
                  </h2>
                  {unreadMessageCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-medium tabular-nums">
                      {unreadMessageCount}
                    </span>
                  )}
                </div>
              )}

              <Link
                href="/messages"
                onClick={() => setOpen(false)}
                className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
              >
                Open all
              </Link>
            </div>

            {activeMessage ? (
              <ChatThreadPanel
                message={activeMessage}
                bubbles={activeBubbles}
                onSendReply={replyToMessage}
                autoFocusInput
                compact
              />
            ) : (
              <div className="flex-1 flex flex-col min-h-0">
                <MessageFilterBar
                  value={filter}
                  onChange={setFilter}
                  compact
                />
                <MessageThreadList
                  messages={filteredMessages}
                  selectedId={activeId}
                  onSelect={handleSelectThread}
                  isUnread={isMessageUnread}
                  filter={filter}
                  compact
                />
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Round Floating Messaging Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close messages" : "Open messages"}
        aria-expanded={open}
        className="relative h-14 w-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center ring-1 ring-white/25 dark:ring-white/15 shadow-[0_12px_30px_rgba(0,68,76,0.28)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.55)] hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors"
      >
        <span
          className="material-symbols-outlined text-[24px]"
          aria-hidden="true"
        >
          {open ? "close" : "forum"}
        </span>
        {!open && unreadMessageCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 flex items-center justify-center rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-medium tabular-nums ring-2 ring-light-background dark:ring-dark-background">
            {unreadMessageCount}
          </span>
        )}
      </motion.button>
    </div>
  );
}
