"use client";

import { useState } from "react";
import { SRI_LANKA_TOWNS } from "@/data/mockData";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { useAuth } from "@/context/AuthContext";
import { validateDemoSignIn } from "@/lib/validation/schemas";
import type { UserProfile } from "@/types/marketplace";

export interface SignInModalProps {
  readonly className?: string;
}

export function SignInModal({ className = "" }: SignInModalProps) {
  const {
    signInOpen,
    closeSignIn,
    signInDemo,
    demoUsers,
    isDemoAuthEnabled,
    isApiMode,
    oidcLoginUrl,
    authError,
  } = useAuth();
  const [name, setName] = useState<string>("");
  const [town, setTown] = useState<string>(SRI_LANKA_TOWNS[0]);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    town?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  async function handleSelectDemoUser(user: UserProfile) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await signInDemo(user);
      setName("");
      setFieldErrors({});
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCustomSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const validation = validateDemoSignIn(name, town, SRI_LANKA_TOWNS);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 24);
      await signInDemo({
        id: `demo-${slug || "member"}`,
        name: name.trim(),
        town,
        role: "Community member",
        isVerified: false,
        isDemo: true,
      });
      setName("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ModalDialog
      open={signInOpen}
      onClose={closeSignIn}
      labelledBy="signin-modal-title"
      maxWidthClassName="max-w-md"
      className={className}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="font-body text-label-md text-light-primary dark:text-dark-primary mb-1">
            {isDemoAuthEnabled ? "Frontend-first preview" : "Account access"}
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

      {authError && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-urgent-container/50 dark:bg-dark-secondary-container/30 px-3.5 py-2.5 font-body text-body-md text-urgent dark:text-dark-secondary"
        >
          {authError}
        </p>
      )}

      {!isDemoAuthEnabled ? (
        isApiMode ? (
          <div className="flex flex-col gap-4">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Continue securely through self-hosted WSO2 Identity Server to
              give away items, send requests, and message neighbours.
            </p>
            <a
              href={oidcLoginUrl}
              className="h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg inline-flex items-center justify-center gap-2 hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[19px]">
                verified_user
              </span>
              <span>Sign in with WSO2 Identity Server</span>
            </a>
          </div>
        ) : (
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Demo profile switching is disabled in production builds. Sign-in
            uses self-hosted WSO2 Identity Server (OIDC) when connected to the
            backend API.
          </div>
        )
      ) : (
        <>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-4">
            Pick a sample Sri Lankan neighbour profile or enter your name to try
            posting items, offers, and requests.
          </p>

          <div className="flex flex-col gap-2 mb-5">
            {demoUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleSelectDemoUser(user)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-left transition-colors duration-state-change disabled:opacity-60"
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
            noValidate
            className="pt-4 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/60 flex flex-col gap-3"
          >
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Or continue with a custom demo profile
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="Your name"
                  aria-label="Your name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                />
                {fieldErrors.name && (
                  <p className="mt-1 font-body text-[11px] text-urgent dark:text-dark-secondary">
                    {fieldErrors.name}
                  </p>
                )}
              </div>
              <div>
                <select
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  aria-label="Your town"
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                >
                  {SRI_LANKA_TOWNS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {fieldErrors.town && (
                  <p className="mt-1 font-body text-[11px] text-urgent dark:text-dark-secondary">
                    {fieldErrors.town}
                  </p>
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Continue"}
            </button>
          </form>
        </>
      )}
    </ModalDialog>
  );
}
