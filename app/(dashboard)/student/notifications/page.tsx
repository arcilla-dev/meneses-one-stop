"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  FileText,
  FileSignature,
  GraduationCap,
  PlusSquare,
  Users,
  Search,
} from "lucide-react";
import { Dela_Gothic_One } from "next/font/google";
import Image from "next/image";
import { createClient } from "@/lib/client";

const supabase = createClient();

const delaGothicOne = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
});

type Filters = "Unread" | "Marked as Important";
type TabOption = "All" | Filters;

const TABS: TabOption[] = ["All", "Unread", "Marked as Important"];

interface NotificationItem {
  id: number | string;
  title: string;
  message: string;
  created_at: string;
  is_read: boolean;
  is_important: boolean;
  notification_type: string;
}

// Maps notification_type (the notifications.module column) to a lucide icon.
const ICON_MAP: Record<string, React.ElementType> = {
  registrar: FileSignature,
  infirmary: PlusSquare,
  scholarship: GraduationCap,
  lsc: Users,
  documents: FileText,
};

const getIconForType = (type: string) => ICON_MAP[type] ?? FileText;

/* ---------- Shared UI tokens (identical across all pages) ---------- */
const NAV_BTN =
  "flex h-12 sm:h-14 w-full items-center justify-center rounded-lg border-2 border-[#956084] px-2 sm:px-3 text-center text-xs sm:text-sm leading-tight tracking-wide shadow-sm transition hover:brightness-105 active:scale-95 md:h-16 md:text-base";
const TAB_INACTIVE = "bg-[#D8ABCA] text-[#39265f]";
const TAB_ACTIVE =
  "bg-[#956084] text-white ring-2 ring-offset-2 ring-[#39265f]/30";
const ACTION_BTN =
  "h-12 w-full sm:w-auto rounded-lg border-2 border-[#39265f] bg-[#39265f] px-5 text-sm tracking-wide text-white shadow-sm transition hover:bg-[#503778] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 md:h-14 md:px-6 md:text-base";
const CARD_TITLE = "text-base font-bold text-[#39265f] sm:text-lg";
const CARD_TEXT = "text-sm text-[#6d5b7a]";
const ICON_BADGE =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#956084] bg-[#c48ab2]/70 sm:h-14 sm:w-14";

const timeAgo = (iso: string) => {
  const minutes = Math.floor(
    Math.max(0, Date.now() - new Date(iso).getTime()) / 60000
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<TabOption>("All");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);

      // RLS limits this to the signed-in student's own rows.
      const { data, error } = await supabase.rpc("get_my_notifications");

      if (error) {
        console.error(error.message);
      } else {
        setNotifications((data ?? []) as NotificationItem[]);
      }

      setLoading(false);
    };

    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const importantCount = notifications.filter((n) => n.is_important).length;

  const countFor = (tab: TabOption) =>
    tab === "All"
      ? notifications.length
      : tab === "Unread"
        ? unreadCount
        : importantCount;

  const filteredNotifications = useMemo(() => {
    const q = query.trim().toLowerCase();

    return notifications.filter((n) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Unread" && !n.is_read) ||
        (activeTab === "Marked as Important" && n.is_important);

      const matchesQuery =
        q === "" ||
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q);

      return matchesTab && matchesQuery;
    });
  }, [notifications, activeTab, query]);

  const markAsRead = async (id: NotificationItem["id"]) => {
    const target = notifications.find((n) => n.id === id);
    if (!target || target.is_read) return;

    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));

    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    if (error) {
      console.error(error.message);
      // roll back so the UI matches the database
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: false } : n)));
    }
  };

  const markAllAsRead = async () => {
    const previous = notifications;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));

    // RLS already scopes this to the signed-in student's own rows.
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
    if (error) {
      console.error(error.message);
      setNotifications(previous);
    }
  };

  return (
    <div className="relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#ffd9e8] p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-8">
      {/* Background logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 z-0 h-0"
      >
        <div className="absolute left-0 top-0 flex h-[calc(100dvh-4rem)] lg:h-screen w-full items-center justify-center overflow-hidden">
          <img
            src="/icons/notif-bg.png"
            alt=""
            className="w-[85vw] max-w-[420px] h-auto sm:h-[75vh] sm:w-auto sm:max-w-none lg:h-[90vh] -translate-y-[4%] select-none opacity-25"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-3 sm:gap-4 text-[#39265f]">
          <Image
            src="/icons/notification-icon.png"
            alt="Notifications"
            width={56}
            height={56}
            className="h-10 w-10 shrink-0 object-contain sm:h-14 sm:w-14"
          />

          <div className="min-w-0">
            <h1
              className={`${delaGothicOne.className} text-[1.4rem] leading-tight sm:text-3xl tracking-wide md:text-5xl md:leading-normal`}
            >
              Notifications
            </h1>

            <p
              className="mt-0.5 sm:mt-1 text-xs sm:text-sm tracking-wide sm:tracking-widest text-[#6d5b7a]"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Personal alerts and system updates
            </p>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="my-4 flex items-center justify-center opacity-60 md:my-6">
          <div className="h-[2px] flex-1 rounded-full bg-[#39265f]" />

          <div className="mx-4 flex gap-1 text-[#39265f]">
            <span className="h-2 w-2 rounded-full bg-[#39265f]" />
            <span className="h-2 w-4 rounded-full bg-[#39265f]" />
            <span className="h-2 w-2 rounded-full bg-[#39265f]" />
          </div>

          <div className="h-[2px] flex-1 rounded-full bg-[#39265f]" />
        </div>

        {/* Tabs and search */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 md:mb-6 md:gap-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`${delaGothicOne.className} ${NAV_BTN} ${
                activeTab === tab ? TAB_ACTIVE : TAB_INACTIVE
              }`}
            >
              {tab} ({countFor(tab)})
            </button>
          ))}

          <button
            type="button"
            aria-label="Search notifications"
            aria-pressed={showSearch}
            onClick={() => {
              setShowSearch((prev) => !prev);
              if (showSearch) setQuery("");
            }}
            className={`${NAV_BTN} ${
              showSearch ? TAB_ACTIVE : TAB_INACTIVE
            }`}
          >
            <Search className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </button>
        </div>

        {/* Search input */}
        {showSearch && (
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notifications..."
            autoFocus
            className="mb-4 w-full rounded-lg border-2 border-[#956084] bg-[#fff0f6]/90 px-4 py-2.5 sm:py-3 text-base text-[#39265f] placeholder:text-[#6d5b7a]/70 focus:outline-none focus:ring-2 focus:ring-[#956084]/50"
          />
        )}

        {/* Notifications list */}
        {loading ? (
          <p className="py-8 text-center text-[#6d5b7a]">
            Loading notifications...
          </p>
        ) : filteredNotifications.length === 0 ? (
          <p className="py-8 text-center text-[#6d5b7a]">
            {query.trim() !== ""
              ? "No notifications match your search."
              : `No ${
                  activeTab === "Unread"
                    ? "unread "
                    : activeTab === "Marked as Important"
                      ? "important "
                      : ""
                }notifications yet.`}
          </p>
        ) : (
          <div className="flex max-h-[60dvh] lg:max-h-[60vh] flex-col gap-2.5 sm:gap-3 overflow-y-auto overscroll-contain pr-1 sm:pr-2">
            {filteredNotifications.map((item) => {
              const Icon = getIconForType(item.notification_type);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markAsRead(item.id)}
                  className={`flex w-full items-start sm:items-center gap-3 rounded-lg border-2 p-3 text-left shadow-sm transition hover:brightness-[0.98] active:scale-[0.99] sm:gap-4 sm:p-4 ${
                    item.is_read
                      ? "border-[#c48ab2] bg-[#fbe6f0]/90"
                      : "border-[#956084] bg-[#dfb5d1]/90"
                  }`}
                >
                  <div className={`relative ${ICON_BADGE}`}>
                    <Icon size={22} className="text-[#39265f] sm:h-7 sm:w-7" />

                    {!item.is_read && (
                      <span
                        aria-label="Unread"
                        className="absolute -right-0.5 -top-0.5 h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full border-2 border-[#ffd9e8] bg-[#b83250]"
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2 sm:block">
                        <h3
                          className={`mb-0.5 sm:mb-1 min-w-0 truncate ${CARD_TITLE}`}
                          style={{ fontFamily: "Georgia, serif" }}
                        >
                          {item.title}
                        </h3>
                        <span className="shrink-0 whitespace-nowrap pt-0.5 text-[11px] font-semibold text-[#39265f] sm:hidden">
                          {timeAgo(item.created_at)}
                        </span>
                      </div>

                      <p className={`line-clamp-2 ${CARD_TEXT}`}>
                        {item.message}
                      </p>
                    </div>

                    <span className="hidden shrink-0 self-start whitespace-nowrap text-right text-sm font-semibold text-[#39265f] sm:block">
                      {timeAgo(item.created_at)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Mark all as read */}
        {!loading && notifications.length > 0 && (
          <div className="mt-4 flex justify-end pb-2 sm:pb-8">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className={`${delaGothicOne.className} ${ACTION_BTN}`}
            >
              Mark all as read
            </button>
          </div>
        )}
      </div>
    </div>
  );
}