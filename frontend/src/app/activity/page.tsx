"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ItemCard } from "@/components/ItemCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { useAuth } from "@/context/AuthContext";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { listingService } from "@/services/listingService";
import { formatRelativeTime } from "@/lib/date";
import type { ActivityTab, MarketplaceItem } from "@/types/marketplace";

export interface ActivityPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function ActivityContent() {
  const searchParams = useSearchParams();
  const {
    items,
    myItems,
    savedIds,
    requestedItems,
    receivedRequests,
    reservations,
    offers,
    messages,
    unreadMessageCount,
    withdrawRequest,
    acceptRequest,
    declineRequest,
    cancelReservation,
    confirmCollection,
    error,
    reloadData,
  } = useMarketplaceData();
  const { currentUser, openSignIn, signOutDemo, switchAccount, isApiMode } = useAuth();
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [resolvedListings, setResolvedListings] = useState<
    Readonly<Record<string, MarketplaceItem>>
  >({});

  const [activeTab, setActiveTab] = useState<ActivityTab>("saved");

  useEffect(() => {
    const param = searchParams.get("tab");
    if (param === "saved" || param === "requests" || param === "giveaways") {
      setActiveTab(param);
    }
  }, [searchParams]);

  const savedItems = items.filter((item) => savedIds.includes(item.id));
  const myGiveaways =
    myItems.length > 0 ? myItems : items.filter((item) => item.isMine);

  // Hydrate listings referenced by requests/reservations/bookmarks that are no
  // longer returned by public GET /listings (e.g. RESERVED or COLLECTED).
  useEffect(() => {
    if (!isApiMode) return;
    const knownIds = new Set([
      ...items.map((i) => i.id),
      ...myGiveaways.map((i) => i.id),
      ...Object.keys(resolvedListings),
    ]);
    const missingIds = [
      ...new Set([
        ...requestedItems.map((r) => r.itemId),
        ...receivedRequests.map((r) => r.itemId),
        ...reservations.map((r) => r.listingId),
        ...savedIds,
      ]),
    ].filter((id) => !knownIds.has(id));

    if (missingIds.length === 0) return;
    let active = true;
    Promise.all(
      missingIds.map((id) => listingService.getById(id).catch(() => null))
    ).then((results) => {
      if (!active) return;
      const updates: Record<string, MarketplaceItem> = {};
      for (const detail of results) {
        if (detail) {
          updates[detail.id] = detail;
        }
      }
      if (Object.keys(updates).length > 0) {
        setResolvedListings((prev) => ({ ...prev, ...updates }));
      }
    });
    return () => {
      active = false;
    };
  }, [
    isApiMode,
    items,
    myGiveaways,
    requestedItems,
    receivedRequests,
    reservations,
    savedIds,
    resolvedListings,
  ]);

  function findListingTitle(listingId: string, fallback: string): string {
    return (
      myGiveaways.find((i) => i.id === listingId)?.title ??
      items.find((i) => i.id === listingId)?.title ??
      resolvedListings[listingId]?.title ??
      messages.find((m) => m.listingId === listingId)?.itemTitle ??
      fallback
    );
  }

  async function runAction(id: string, fn: () => Promise<void>) {
    setActionError(null);
    setActionBusyId(id);
    try {
      await fn();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Action failed. Please try again."
      );
    } finally {
      setActionBusyId(null);
    }
  }

  const tabs: readonly {
    readonly id: ActivityTab;
    readonly label: string;
    readonly icon: string;
    readonly count: number;
  }[] = [
    {
      id: "saved",
      label: "Saved",
      icon: "bookmark",
      count: savedItems.length,
    },
    {
      id: "requests",
      label: "Requests & Offers",
      icon: "handshake",
      count:
        requestedItems.length +
        receivedRequests.length +
        reservations.length +
        offers.length,
    },
    {
      id: "giveaways",
      label: "My Giveaways",
      icon: "volunteer_activism",
      count: myGiveaways.length,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-headline-lg md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            My Activity
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {currentUser
              ? `Signed in as ${currentUser.name} · ${currentUser.town}`
              : "Your saved items, handover requests, offers, and giveaways."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          <Link
            href="/messages"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
          >
            <span
              className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              forum
            </span>
            <span>Messages</span>
            {unreadMessageCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-medium tabular-nums">
                {unreadMessageCount}
              </span>
            )}
          </Link>

          {currentUser ? (
            <>
              {isApiMode && (
                <button
                  type="button"
                  onClick={() => void switchAccount()}
                  className="h-10 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                >
                  Switch account
                </button>
              )}
              <button
                type="button"
                onClick={() => void signOutDemo()}
                className="h-10 px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={openSignIn}
              className="h-10 px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              {isApiMode ? "Sign in" : "Switch demo profile"}
            </button>
          )}
        </div>
      </div>

      {(error || actionError) && (
        <ErrorBanner
          message={actionError ?? error ?? ""}
          onRetry={() => void reloadData()}
          className="mb-6"
        />
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Activity sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-light-outline-variant/60 dark:border-dark-outline-variant pb-3 mb-6"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-full font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                active
                  ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                  : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
              <span className="font-mono text-mono-md tabular-nums opacity-80">
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === "saved" && (
        <section>
          {savedItems.length === 0 ? (
            <EmptyActivityCard
              icon="bookmark_border"
              title="No saved items yet"
              description="Tap the bookmark icon on any free listing to keep track of it here."
              actionHref="/"
              actionLabel="Browse free items"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "requests" && (
        <section className="flex flex-col gap-6">
          {receivedRequests.length > 0 && (
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-3">
                Requests received on your giveaways
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {receivedRequests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-4 flex flex-col gap-2"
                    >
                      <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
                        {req.status} · {formatRelativeTime(req.createdAt)}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {findListingTitle(req.itemId, "Free item")}
                      </h3>
                      {req.note && (
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          “{req.note}”
                        </p>
                      )}
                      {req.status === "PENDING" && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={actionBusyId === req.id}
                            onClick={() =>
                              void runAction(req.id, () => acceptRequest(req.id))
                            }
                            className="h-9 px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md disabled:opacity-60"
                          >
                            Accept & Reserve
                          </button>
                          <button
                            type="button"
                            disabled={actionBusyId === req.id}
                            onClick={() =>
                              void runAction(req.id, () => declineRequest(req.id))
                            }
                            className="h-9 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-md disabled:opacity-60"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                ))}
              </div>
            </div>
          )}

          {reservations.length > 0 && (
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-3">
                Reservations
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reservations.map((res) => {
                  const isGiver = currentUser?.id === res.giverId;
                  const isActive =
                    res.status === "PENDING" || res.status === "CONFIRMED";
                  return (
                    <div
                      key={res.id}
                      className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-4 flex flex-col gap-2"
                    >
                      <span className="font-body text-label-md text-success dark:text-dark-primary">
                        {res.status} · {formatRelativeTime(res.createdAt)}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {findListingTitle(res.listingId, "Reserved item")}
                      </h3>
                      {isActive && (
                        <div className="flex items-center gap-2 pt-1">
                          {isGiver && res.status === "CONFIRMED" && (
                            <button
                              type="button"
                              disabled={actionBusyId === res.id}
                              onClick={() =>
                                void runAction(res.id, () =>
                                  confirmCollection(res.id)
                                )
                              }
                              className="h-9 px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md disabled:opacity-60"
                            >
                              Confirm Collected
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={actionBusyId === res.id}
                            onClick={() =>
                              void runAction(res.id, () =>
                                cancelReservation(res.id)
                              )
                            }
                            className="h-9 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-md disabled:opacity-60"
                          >
                            Cancel Reservation
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-3">
              Items you requested
            </h2>
            {requestedItems.length === 0 ? (
              <EmptyActivityCard
                icon="inventory_2"
                title="No item requests sent yet"
                description="Open any available listing and send a quick handover note to request it."
                actionHref="/"
                actionLabel="Find free items"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {requestedItems.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-4 flex flex-col gap-1.5"
                    >
                      <span className="font-body text-label-md text-success dark:text-dark-primary">
                        {req.status} · {formatRelativeTime(req.createdAt)}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {findListingTitle(req.itemId, "Free item")}
                      </h3>
                      {req.note && (
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          “{req.note}”
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-1">
                        <Link
                          href={`/items/${req.itemId}`}
                          className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline"
                        >
                          View listing
                        </Link>
                        {isApiMode && req.status === "PENDING" && (
                          <button
                            type="button"
                            disabled={actionBusyId === req.id}
                            onClick={() =>
                              void runAction(req.id, () =>
                                withdrawRequest(req.id)
                              )
                            }
                            className="font-body text-label-md text-urgent dark:text-dark-secondary hover:underline disabled:opacity-60"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-3">
              Offers sent to Wanted Requests
            </h2>
            {offers.length === 0 ? (
              <EmptyActivityCard
                icon="campaign"
                title="No offers sent yet"
                description="Browse community wanted requests and click Offer Item if you have one at home."
                actionHref="/wanted"
                actionLabel="View Wanted Board"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-4 flex flex-col gap-1"
                  >
                    <span className="font-body text-label-md text-light-secondary dark:text-dark-secondary">
                      {offer.status} · {formatRelativeTime(offer.createdAt)}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {offer.requestTitle}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {offer.itemSummary}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {offer.town} · {offer.availability}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === "giveaways" && (
        <section>
          {myGiveaways.length === 0 ? (
            <EmptyActivityCard
              icon="volunteer_activism"
              title="You haven't listed any items yet"
              description="Share an item you no longer need—it takes less than a minute and helps a neighbour nearby."
              actionHref="/give-away"
              actionLabel="Give Away an Item"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {myGiveaways.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

interface EmptyActivityCardProps {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly actionHref: string;
  readonly actionLabel: string;
}

function EmptyActivityCard({
  icon,
  title,
  description,
  actionHref,
  actionLabel,
}: EmptyActivityCardProps) {
  return (
    <div className="rounded-xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container/50 p-8 text-center">
      <span className="material-symbols-outlined text-[34px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
        {icon}
      </span>
      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-1">
        {title}
      </h3>
      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md mx-auto mb-4">
        {description}
      </p>
      <Link
        href={actionHref}
        className="inline-flex items-center h-10 px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
      >
        {actionLabel}
      </Link>
    </div>
  );
}

export default function ActivityPage(_props: ActivityPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading activity...
        </div>
      }
    >
      <ActivityContent />
    </Suspense>
  );
}
