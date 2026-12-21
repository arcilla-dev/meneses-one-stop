"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  FileText,
  FileSignature,
  GraduationCap,
  PlusSquare,
  Users,
  Search,
} from "lucide-react";
import { createClient } from "@/lib/client";

const supabase = createClient();

type Filters = "Unread" | "Marked as Important";
type TabOption = "All" | Filters;

const TABS: TabOption[] = ["All", "Unread", "Marked as Important"];

interface NotificationItem {
  id: number | string;
  title: string;
  message: string;
  created_at: string; // ISO timestamp — relative time ("2h ago") is derived from this
  is_read: boolean;
  is_important: boolean;
  notification_type: string; // used to pick an icon
}

// Maps notification_type (admin_notifications.module) to a lucide icon.
const ICON_MAP: Record<string, React.ElementType> = {
  registrar: FileSignature,
  infirmary: PlusSquare,
  scholarship: GraduationCap,
  lsc: Users,
};

const getIconForType = (type: string) => ICON_MAP[type] ?? FileText;

// Tab button colors: every tab shares the inactive color; the selected one is darker.
const TAB_INACTIVE = "bg-[#D8ABCA] text-white";
const TAB_ACTIVE = "bg-[#C48AB2] text-white ring-2 ring-offset-2 ring-[#39265f]/30";

const timeAgo = (iso: string) => {
  const minutes = Math.floor(Math.max(0, Date.now() - new Date(iso).getTime()) / 60000);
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

      // Rows come from public.admin_notifications, filled by database triggers whenever a student
      // submits something. RLS limits them to the offices this admin may see.
      const { data, error } = await supabase.rpc("get_admin_notifications");

      if (error) {
        console.error(error.message);
      } else {
        setNotifications((data ?? []) as NotificationItem[]);
      }

      setLoading(false);
    };

    loadNotifications();
  }, []);

  // New student actions appear without a refresh.
  useEffect(() => {
    const channel = supabase
      .channel("admin-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "admin_notifications" },
        (payload) => {
          const row = payload.new as Omit<NotificationItem, "notification_type"> & { module: string };
          const item: NotificationItem = {
            id: row.id,
            title: row.title,
            message: row.message,
            created_at: row.created_at,
            is_read: row.is_read,
            is_important: row.is_important,
            notification_type: row.module,
          };
          setNotifications((prev) => (prev.some((n) => n.id === item.id) ? prev : [item, ...prev]));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const importantCount = notifications.filter((n) => n.is_important).length;

  const countFor = (tab: TabOption) =>
    tab === "All" ? notifications.length : tab === "Unread" ? unreadCount : importantCount;

  const filteredNotifications = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notifications.filter((n) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Unread" && !n.is_read) ||
        (activeTab === "Marked as Important" && n.is_important);
      const matchesQuery =
        q === "" || n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [notifications, activeTab, query]);

  const markAsRead = async (id: NotificationItem["id"]) => {
    const target = notifications.find((n) => n.id === id);
    if (!target || target.is_read) return;

    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));

    const { error } = await supabase.from("admin_notifications").update({ is_read: true }).eq("id", id);
    if (error) {
      console.error(error.message);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: false } : n)));
    }
  };

  const markAllAsRead = async () => {
    const previous = notifications;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));

    // RLS limits this to the offices this admin can see.
    const { error } = await supabase.from("admin_notifications").update({ is_read: true }).eq("is_read", false);
    if (error) {
      console.error(error.message);
      setNotifications(previous);
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#FEEAEE] p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4 text-[#402A5D] min-w-0">
            <Bell
              strokeWidth={1.5}
              className="h-9 w-9 sm:h-12 sm:w-12 shrink-0 fill-[#402A5D] text-[#402A5D]"
            />
            <div className="min-w-0">
              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight tracking-wide"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Notifications
              </h1>
              <p
                className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-[#5a4a75]"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Personal alerts and system update.
              </p>
            </div>
          </div>
        </div>

        {/* Decorative Divider */}
        <div className="flex items-center justify-center my-4 md:my-6 opacity-60">
          <div className="h-[2px] bg-[#39265f] flex-1 rounded-full"></div>
          <div className="mx-4 text-[#39265f] flex gap-1">
            <span className="w-2 h-2 rounded-full bg-[#39265f]"></span>
            <span className="w-4 h-2 rounded-full bg-[#39265f]"></span>
            <span className="w-2 h-2 rounded-full bg-[#39265f]"></span>
          </div>
          <div className="h-[2px] bg-[#39265f] flex-1 rounded-full"></div>
        </div>

        {/* Tabs Section + Search toggle */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:flex sm:gap-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`min-h-[48px] w-full sm:w-auto sm:flex-1 rounded-xl px-2.5 py-2.5 sm:px-3 md:px-6 sm:py-3 text-xs sm:text-base md:text-lg font-bold leading-tight shadow-sm transition-transform hover:scale-[1.03] sm:hover:scale-105 active:scale-95 ${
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
            className={`min-h-[48px] w-full sm:w-14 sm:shrink-0 flex items-center justify-center rounded-xl shadow-sm transition-transform hover:scale-[1.03] sm:hover:scale-105 active:scale-95 ${
              showSearch ? TAB_ACTIVE : TAB_INACTIVE
            }`}
          >
            <Search className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </button>
        </div>

        {/* Search input (revealed by the search button) */}
        {showSearch && (
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notifications..."
            autoFocus
            className="w-full mb-4 px-4 py-2.5 sm:py-3 rounded-xl bg-[#f4e1eb] border border-[#d3bbcc] text-base sm:text-sm md:text-base text-[#39265f] placeholder:text-[#5a4a75]/70 focus:outline-none focus:border-[#9b51e0]"
          />
        )}

        {/* List Section */}
        {loading ? (
          <p className="text-center text-[#5a4a75] py-8">Loading notifications...</p>
        ) : filteredNotifications.length === 0 ? (
          <p className="text-center text-[#5a4a75] py-8">
            {query.trim() !== ""
              ? "No notifications match your search."
              : `No ${activeTab === "Unread" ? "unread " : activeTab === "Marked as Important" ? "important " : ""}notifications yet.`}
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
                  className={`w-full text-left flex items-start sm:items-center gap-3 sm:gap-5 p-3 sm:p-4 rounded-xl cursor-pointer transition-all duration-200 shadow-[0_2px_4px_rgba(0,0,0,0.05)] hover:border-[#9b51e0] ${
                    item.is_read
                      ? "bg-gradient-to-r from-[#efd9e7] to-[#f4e1eb] border border-[#d3bbcc]"
                      : "bg-gradient-to-r from-[#d9b8d0] to-[#e3c6da] border-2 border-[#39265f]/80"
                  }`}
                >
                  {/* Icon */}
                  <div className="relative shrink-0 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#a686b3] to-[#6d5b7a] flex items-center justify-center shadow-inner">
                    <Icon className="h-[22px] w-[22px] sm:h-7 sm:w-7 text-[#e2d5e3]" />
                    {!item.is_read && (
                      <span
                        aria-label="Unread"
                        className="absolute -top-0.5 -right-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[#f53c3d] border-2 border-[#feeaee]"
                      />
                    )}
                  </div>

                  {/* Details + Relative time */}
                  <div className="flex flex-1 min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2 sm:block">
                        <h3
                          className="min-w-0 text-[1rem] sm:text-[1.15rem] font-bold text-[#39265f] mb-0.5 truncate"
                          style={{ fontFamily: "Georgia, serif" }}
                        >
                          {item.title}
                        </h3>
                        <span className="shrink-0 whitespace-nowrap pt-0.5 text-[11px] font-bold text-[#39265f] sm:hidden">
                          {timeAgo(item.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-[#5a4a75] line-clamp-2 sm:truncate">
                        {item.message}
                      </p>
                    </div>

                    <span className="hidden sm:block shrink-0 whitespace-nowrap text-sm font-bold text-[#39265f]">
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
          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="w-full sm:w-auto px-5 py-3 rounded-xl font-bold text-white bg-[#39265f] shadow-md hover:brightness-110 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:active:scale-100"
            >
              Mark all as read
            </button>
          </div>
        )}
      </div>
    </div>
  );
}