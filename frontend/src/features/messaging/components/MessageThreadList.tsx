"use client";

import Link from "next/link";
import { formatRelativeTime } from "@/lib/date";
import type { ActivityMessage, MessageFilter } from "@/types/marketplace";

export interface MessageThreadListProps {
  readonly messages: readonly ActivityMessage[];
  readonly selectedId?: string | null;
  readonly onSelect: (messageId: string) => void;
  readonly isUnread: (message: ActivityMessage) => boolean;
  readonly filter: MessageFilter;
  readonly compact?: boolean;
}

export function MessageThreadList({
  messages,
  selectedId = null,
  onSelect,
  isUnread,
  filter,
  compact = false,
}: MessageThreadListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-8 text-center">
        <span
          className="material-symbols-outlined text-[34px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2"
          aria-hidden="true"
        >
          forum
        </span>
        {compact ? (
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No messages in this filter yet.
          </p>
        ) : (
          <>
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-1">
              {filter === "request"
                ? "No requested item chats yet"
                : filter === "offer"
                  ? "No giveaway chats yet"
                  : "No handover messages yet"}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs mb-4">
              {filter === "offer"
                ? "Offer a free item on the Wanted Board to start a giveaway chat."
                : "Request any free listing to coordinate a pickup here."}
            </p>
            <Link
              href={filter === "offer" ? "/wanted" : "/"}
              className="inline-flex items-center h-9 px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md"
            >
              {filter === "offer" ? "Browse Wanted" : "Browse Items"}
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-light-outline-variant/45 dark:divide-dark-outline-variant/60">
      {messages.map((msg) => {
        const unread = isUnread(msg);
        const isSelected = selectedId === msg.id;
        return (
          <button
            key={msg.id}
            type="button"
            onClick={() => onSelect(msg.id)}
            aria-current={isSelected ? "true" : undefined}
            className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
              isSelected
                ? "md:bg-light-surface-container-low/90 md:dark:bg-dark-surface-container"
                : "hover:bg-light-surface-container-low/75 dark:hover:bg-dark-surface-container/55"
            }`}
          >
            <span className="h-10 w-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center font-display text-title-md font-bold shrink-0">
              {msg.counterpartName.charAt(0)}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                    {msg.counterpartName}
                  </span>
                  {unread && (
                    <span
                      className="h-2 w-2 rounded-full bg-light-secondary dark:bg-dark-secondary shrink-0"
                      aria-label="Unread"
                    />
                  )}
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  {formatRelativeTime(msg.lastMessageAt)}
                </span>
              </div>
              <p
                className={`font-body text-[12px] truncate ${
                  msg.type === "offer"
                    ? "text-light-secondary dark:text-dark-secondary"
                    : "text-light-primary dark:text-dark-primary"
                }`}
              >
                {msg.type === "offer" ? "Giving Away · " : "Requested · "}
                {msg.itemTitle}
              </p>
              <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                {msg.lastMessage}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
