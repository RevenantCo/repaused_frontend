import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../src/context/authContext";
import {
  getNotifications,
  markAllNotificationsRead,
  respondToPrayer,
  updateNotification,
} from "../services";
import { Bell, Check, ChevronDown, Sparkles, X } from "./icons";

const POLL_INTERVAL_MS = 30000;

function formatShortDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function notificationText(notification) {
  const actor = notification.actor_nickname
    ? `@${notification.actor_nickname}`
    : "Someone";
  const project = notification.project?.name || "your project";

  switch (notification.type) {
    case "prayer_accepted":
      return `${actor} accepted your prayer for “${project}”.`;
    case "prayer_rejected":
      return `${actor} declined your prayer for “${project}”.`;
    case "prayer_received":
      return `${actor} sent a prayer for “${project}”.`;
    case "resurrection_declined":
      return `${actor} took back their prayer for “${project}”. The grave stays buried.`;
    default:
      return `${actor} sent an update about “${project}”.`;
  }
}

export default function NotificationBell() {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [actionId, setActionId] = useState(null);
  const [actionError, setActionError] = useState("");
  const rootRef = useRef(null);

  useEffect(() => {
    if (!token) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      try {
        const body = await getNotifications(token, {
          signal: controller.signal,
        });
        if (cancelled) return;
        setItems(Array.isArray(body?.data) ? body.data : []);
        setUnreadCount(Number(body?.unread_count ?? 0));
        setError("");
      } catch (loadError) {
        if (loadError?.name === "AbortError") return;
        if (!cancelled) {
          setError(loadError?.message || "Could not load notifications.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);
    const handleFocus = () => load();
    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [token, refreshTick]);

  // Close the panel on outside click or Escape.
  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function refresh() {
    setIsLoading(true);
    setError("");
    setRefreshTick((tick) => tick + 1);
  }

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      setActionError("");
      setIsLoading(true);
      setRefreshTick((tick) => tick + 1);
    }
  }

  async function markRead(notification) {
    if (!token || notification.read) return;
    setItems((current) =>
      current.map((item) =>
        item.id === notification.id ? { ...item, read: true } : item,
      ),
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    try {
      await updateNotification(token, notification.id, { read: true });
    } catch {
      // The next poll refreshes the real state.
    }
  }

  async function handleMarkAllRead() {
    if (!token || unreadCount === 0) return;
    const previousItems = items;
    const previousCount = unreadCount;
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
    setActionError("");
    try {
      await markAllNotificationsRead(token);
    } catch (markError) {
      setItems(previousItems);
      setUnreadCount(previousCount);
      setActionError(
        markError?.message || "Could not mark notifications as read.",
      );
    }
  }

  async function handleRespond(notification, action) {
    if (!token || !notification.request?.id) return;
    setActionId(notification.id);
    setActionError("");
    try {
      await respondToPrayer(token, notification.request.id, action);
      setItems((current) =>
        current.map((item) => {
          if (item.id !== notification.id) return item;
          if (action === "resurrect") {
            return {
              ...item,
              read: true,
              project: item.project
                ? { ...item.project, resurrected: true }
                : item.project,
            };
          }
          return {
            ...item,
            read: true,
            request: item.request
              ? { ...item.request, status: "declined" }
              : item.request,
          };
        }),
      );
      if (!notification.read) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (respondError) {
      setActionError(
        respondError?.message ||
          (action === "resurrect"
            ? "Could not resurrect this project."
            : "Could not decline this prayer."),
      );
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative flex size-10 items-center justify-center rounded-full border border-[#2D332D] bg-[#151815] text-[#C9CCC5] transition-colors hover:border-[#B3E378]/60 hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-[#B85C55] px-1 font-mono text-[9px] leading-4 text-[#0A0B0A]">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#232823] bg-[#101310] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#232823] px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              Notifications
            </p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.08em] text-[#B3E378] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
              >
                Mark all read
              </button>
            )}
          </div>

          {actionError && (
            <p
              role="alert"
              className="border-b border-[#3A2E2D] bg-[#191514] px-4 py-2.5 text-xs text-[#F0C8C3]"
            >
              {actionError}
            </p>
          )}

          <div className="max-h-96 overflow-y-auto">
            {isLoading && items.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-[#6E726A]">
                Loading notifications...
              </p>
            ) : error && items.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
                <p role="alert" className="text-xs text-[#e9a55b]">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={refresh}
                  className="cursor-pointer rounded-lg border border-[#363c36] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:border-[#B3E378] hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
                >
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-8 text-center font-serif text-sm italic text-[#6E726A]">
                No notifications yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#1E221E]">
                {items.map((notification) => {
                  const isAccepted = notification.type === "prayer_accepted";
                  const awaitingDecision =
                    isAccepted &&
                    notification.request?.status === "accepted" &&
                    !notification.project?.resurrected;
                  const busy = actionId === notification.id;

                  return (
                    <li
                      key={notification.id}
                      className={`flex flex-col gap-1.5 px-4 py-3 ${
                        notification.read
                          ? "bg-transparent"
                          : "border-l-2 border-[#B3E378] bg-[#141812]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs leading-5 text-[#c8ccc4]">
                          {notificationText(notification)}
                        </p>
                        {!notification.read && (
                          <span
                            aria-label="Unread"
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#B3E378]"
                          />
                        )}
                      </div>

                      {notification.message && (
                        <p className="text-xs leading-5 text-[#A3A89F]">
                          “{notification.message}”
                        </p>
                      )}

                      {isAccepted && notification.project?.resurrected && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#B3E378]">
                          <Sparkles size={12} />
                          The project is back from the dead.
                        </p>
                      )}

                      {isAccepted &&
                        notification.request?.status === "declined" && (
                          <p className="text-xs text-[#A3A89F]">
                            You took this prayer back. The keeper was notified.
                          </p>
                        )}

                      {awaitingDecision && (
                        <div className="mt-1 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleRespond(notification, "resurrect")
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#B3E378]/30 bg-[#B3E378]/10 px-2.5 py-1.5 text-[11px] text-[#B3E378] transition-colors hover:bg-[#B3E378]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 disabled:cursor-default disabled:opacity-60"
                          >
                            <Check size={12} />
                            {busy ? "Saving..." : "Resurrect project"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleRespond(notification, "decline")
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3A2E2D] bg-[#191514] px-2.5 py-1.5 text-[11px] text-[#E8CFCB] transition-colors hover:border-[#B96B66]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 disabled:cursor-default disabled:opacity-60"
                          >
                            <X size={12} />
                            Decline
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-3 pt-0.5">
                        {notification.project?.id ? (
                          <Link
                            to={`/projects/${notification.project.id}`}
                            onClick={() => markRead(notification)}
                            className="inline-flex items-center gap-1.5 rounded text-[11px] text-[#A3A89F] transition-colors hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
                          >
                            {notification.project.name || "View project"}
                            <ChevronDown
                              size={11}
                              className="-rotate-90"
                            />
                          </Link>
                        ) : (
                          <span />
                        )}
                        <span className="shrink-0 font-mono text-[10px] text-[#6E726A]">
                          {formatShortDate(notification.created_at)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
