"use client";

import { useEffect, useState } from "react";
import { DEMO_USERS, SRI_LANKA_TOWNS } from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";

export interface SignInModalProps {
  readonly className?: string;
}

export function SignInModal({ className = "" }: SignInModalProps) {
  const { signInOpen, closeSignIn, signInDemo } = useMarketplace();
  const [name, setName] = useState<string>("");
  const [town, setTown] = useState<string>("Kandy");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && signInOpen) {
        closeSignIn();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [signInOpen, closeSignIn]);

  if (!signInOpen) return null;

  function handleCustomSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    signInDemo({
      name: name.trim(),
      town,
      role: "Community member",
    });
    setName("");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50 dark:bg-dark-surface-container-lowest/75 backdrop-blur-sm ${className}`}
      onClick={closeSignIn}
    >
      <div
        className="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="font-body text-label-md text-light-primary dark:text-dark-primary mb-1">
              Frontend-first preview
            </p>
            <h2
              id="signin-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Sign in to Nikang
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSignIn}
            aria-label="Close sign in dialog"
            className="h-8 w-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-4">
          Pick a sample Sri Lankan neighbour profile or enter your name to try
          posting items, offers, and requests.
        </p>

        <div className="flex flex-col gap-2 mb-5">
          {DEMO_USERS.map((user) => (
            <button
              key={user.name}
              type="button"
              onClick={() => signInDemo(user)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-left transition-colors duration-state-change"
            >
              <div className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center font-title text-title-md">
                  {user.name.charAt(0)}
                </span>
                <div>
                  <p className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {user.name}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {user.role} · {user.town}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                arrow_forward
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleCustomSubmit}
          className="pt-4 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/60 flex flex-col gap-3"
        >
          <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Or continue with a custom demo profile
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              required
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
            />
            <select
              value={town}
              onChange={(e) => setTown(e.target.value)}
              aria-label="Your town"
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
            >
              {SRI_LANKA_TOWNS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
