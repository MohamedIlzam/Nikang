"use client";

import { useEffect, useRef, useState } from "react";
import { formatRelativeTime } from "@/lib/date";
import { validateChatReply } from "@/lib/validation/schemas";
import type { ActivityMessage, ChatBubble } from "@/types/marketplace";

export interface ChatThreadPanelProps {
  readonly message: ActivityMessage;
  readonly bubbles: readonly ChatBubble[];
  readonly onSendReply: (messageId: string, text: string) => Promise<void>;
  readonly autoFocusInput?: boolean;
  readonly compact?: boolean;
}

export function ChatThreadPanel({
  message,
  bubbles,
  onSendReply,
  autoFocusInput = false,
  compact = false,
}: ChatThreadPanelProps) {
  const [draft, setDraft] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setError(null);
    if (autoFocusInput) {
      inputRef.current?.focus();
    }
  }, [message.id, autoFocusInput]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const validationError = validateChatReply(draft);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSending(true);
    setError(null);
    try {
      await onSendReply(message.id, draft);
      setDraft("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send message. Please try again."
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-4 py-2 bg-light-surface-container-low/70 dark:bg-dark-surface-container/60 border-b border-light-outline-variant/40 dark:border-dark-outline-variant/50 flex items-center gap-1.5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
        <span
          className="material-symbols-outlined text-[14px] text-success dark:text-dark-primary"
          aria-hidden="true"
        >
          verified_user
        </span>
        <span>Public handover · 100% Free · {message.town}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3.5 flex flex-col gap-2.5">
        {bubbles.map((bubble) => {
          const isMe = bubble.sender === "me";
          return (
            <div
              key={bubble.id}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl font-body text-body-md leading-snug ${
                  isMe
                    ? "rounded-br-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "rounded-bl-sm bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                }`}
              >
                {bubble.text}
              </div>
              <span className="mt-1 px-1 font-mono text-[10px] text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80">
                {formatRelativeTime(bubble.createdAt)}
              </span>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant flex flex-col gap-1.5 shrink-0 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/90"
      >
        {error && (
          <p
            role="alert"
            className="px-2 font-body text-[11px] text-urgent dark:text-dark-secondary"
          >
            {error}
          </p>
        )}
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Write a reply..."
            aria-label="Write a reply"
            disabled={isSending}
            className={`flex-1 min-w-0 px-4 rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/20 ${
              compact ? "h-10" : "h-11"
            }`}
          />
          <button
            type="submit"
            aria-label="Send reply"
            disabled={!draft.trim() || isSending}
            className={`rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 disabled:opacity-40 active:scale-95 transition-all ${
              compact ? "h-10 w-10" : "h-11 w-11"
            }`}
          >
            <span
              className="material-symbols-outlined text-[19px]"
              aria-hidden="true"
            >
              send
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
