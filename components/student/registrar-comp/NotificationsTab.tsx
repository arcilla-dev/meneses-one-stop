'use client';

import { Settings, Trash2 } from 'lucide-react';
import { registrarDisplayFont } from '../../../lib/registrarFonts';
import type { NotificationData } from '../../../lib/registrarData';

function NotificationItem({ notification, onDelete }: { notification: NotificationData; onDelete: (id: string) => void }) {
  return (
    <li
      className={`flex min-h-10 items-start gap-2.5 rounded-md px-3 py-3 text-[#392641] sm:items-center sm:gap-3 sm:px-5 sm:py-4 ${
        notification.isRead ? 'bg-[#e8c3da]' : 'bg-[#c58eb4] ring-2 ring-[#87577d]'
      }`}
    >
      <Settings className="mt-0.5 h-6 w-6 shrink-0 fill-[#d5a0c3] text-[#8c6895] sm:mt-0 sm:h-7 sm:w-7" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold leading-snug sm:text-lg sm:leading-tight">{notification.message}</p>
        <p className="mt-1 text-xs leading-tight text-[#684f6c] sm:text-sm">{notification.date}</p>
      </div>
      <button
        type="button"
        aria-label="Delete notification"
        title="Delete"
        onClick={() => onDelete(notification.id)}
        className="shrink-0 rounded-full p-2.5 text-[#765f7a] transition hover:bg-red-100 hover:text-red-600 sm:p-2"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}

interface Props {
  notifications: NotificationData[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationsTab({ notifications, onDelete, onClearAll }: Props) {
  return (
    <section className="w-full min-w-0 rounded-md border border-[#956887] bg-[#f4d4e7] p-3 shadow-sm sm:p-3.5">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-2 sm:gap-3">
        <h2 className={`${registrarDisplayFont.className} min-w-0 text-[17px] leading-tight text-[#48305d]`}>Notifications</h2>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={() => window.confirm('Delete all notifications?') && onClearAll()}
            className="shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold text-[#684f6c] transition-colors hover:bg-[#e8c3da] hover:text-[#48305d]"
          >
            Clear all
          </button>
        )}
      </div>
      {notifications.length > 0 ? (
        <ul className="space-y-1.5 sm:space-y-1">
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} onDelete={onDelete} />
          ))}
        </ul>
      ) : (
        <div className="flex min-h-48 flex-col items-center justify-center px-2 text-center text-[#48305d]">
          <p className="text-lg font-semibold">No notifications.</p>
          <p className="mt-1 text-sm">You&apos;re all caught up.</p>
        </div>
      )}
    </section>
  );
}