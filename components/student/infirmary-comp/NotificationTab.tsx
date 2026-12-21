'use client';

import { useState } from 'react';
import { Bell, Settings, Trash2 } from 'lucide-react';
import { registrarDisplayFont } from '../../../lib/infirmaryFonts';
import type { InfirmaryNotification } from '../../../lib/infirmaryData';

function NotificationItem({
  notification,
  onDelete,
  onMarkRead,
}: {
  notification: InfirmaryNotification;
  onDelete: (id: string) => void;
  onMarkRead: (id: string) => void;
}) {
  const [isRemoving, setIsRemoving] = useState(false);
  const Icon = notification.type === 'certificate' ? Bell : Settings;

  function handleDelete() {
    if (isRemoving) return;
    setIsRemoving(true);
    window.setTimeout(() => onDelete(notification.id), 200);
  }

  return (
    <li
      className={`flex min-h-10 items-center gap-2.5 rounded-md px-3 py-3 text-[#392641] transition-opacity duration-200 sm:gap-3 sm:px-5 sm:py-4 ${
        notification.read ? 'bg-[#e8c3da]' : 'bg-[#c58eb4] ring-2 ring-[#87577d]'
      } ${isRemoving ? 'opacity-0' : 'opacity-100'}`}
    >
      <button type="button" onClick={() => onMarkRead(notification.id)} className="flex min-w-0 flex-1 items-start gap-2.5 text-left sm:items-center sm:gap-3">
        <Icon className="mt-0.5 h-6 w-6 shrink-0 fill-[#d5a0c3] text-[#8c6895] sm:mt-0 sm:h-7 sm:w-7" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-semibold leading-snug sm:text-lg sm:leading-tight">{notification.message}</span>
          <span className="mt-1 block text-xs leading-tight text-[#684f6c] sm:text-sm">{notification.date}</span>
        </span>
      </button>
      <button
        type="button"
        aria-label="Delete notification"
        title="Delete"
        onClick={handleDelete}
        disabled={isRemoving}
        className="shrink-0 rounded-full p-2.5 text-[#765f7a] transition hover:bg-red-100 hover:text-red-600 disabled:opacity-50 sm:p-2"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}

interface Props {
  notifications: InfirmaryNotification[];
  onDelete: (id: string) => void;
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationsTab({ notifications, onDelete, onMarkRead, onClearAll }: Props) {
  const [isClearing, setIsClearing] = useState(false);

  function handleClearAll() {
    if (isClearing || !window.confirm('Delete all notifications?')) return;
    setIsClearing(true);
    window.setTimeout(() => {
      onClearAll();
      setIsClearing(false); // reset, otherwise later notifications would stay invisible (opacity-0)
    }, 200);
  }

  return (
    <section className="w-full min-w-0 rounded-md border border-[#956887] bg-[#f4d4e7] p-3 shadow-sm sm:p-3.5">
      <div className="mb-3 flex min-h-9 items-center justify-between gap-2 sm:relative sm:mb-2 sm:min-h-8 sm:justify-center">
        <h2 className={`${registrarDisplayFont.className} min-w-0 text-[17px] leading-tight text-[#48305d] sm:text-center`}>Notifications</h2>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            disabled={isClearing}
            className="shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold text-[#684f6c] transition-colors hover:bg-[#e8c3da] hover:text-[#48305d] disabled:opacity-50 sm:absolute sm:right-0"
          >
            Clear all
          </button>
        )}
      </div>
      {notifications.length > 0 ? (
        <ul className={`space-y-1.5 transition-opacity duration-200 sm:space-y-1 ${isClearing ? 'opacity-0' : 'opacity-100'}`}>
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} onDelete={onDelete} onMarkRead={onMarkRead} />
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