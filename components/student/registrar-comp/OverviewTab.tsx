'use client';

import { Bell, BookOpen, ClipboardList, FileCheck2, Settings } from 'lucide-react';
import { useUserProfile } from '@/contexts/UserProfileContext';
import { registrarDisplayFont } from '../../../lib/registrarFonts';
import { CURRENT_TERM, type NotificationData } from '../../../lib/registrarData';
import type { Subject } from '../../../lib/requestForms';
import type { RegistrarTab } from './RegistrarHeader';

const profileFields: [string, string][] = [
  ['Name', 'full_name'],
  ['Student ID', 'student_number'],
  ['Program', 'program'],
  ['Year & Section', 'year_section'],
];

const quickActions: { label: string; tab: RegistrarTab; icon: typeof Bell }[] = [
  { label: 'Request a Document', tab: 'Requests', icon: FileCheck2 },
  { label: 'Add/Remove Subjects', tab: 'Add/Remove Subjects', icon: BookOpen },
  { label: 'View Notifications', tab: 'Notifications', icon: Bell },
];

interface Props {
  notifications: NotificationData[];
  currentSubjects: Subject[];
  onTabChange: (tab: RegistrarTab) => void;
}

export default function OverviewTab({ notifications, currentSubjects, onTabChange }: Props) {
  const { studentProfile } = useUserProfile();
  const isEnrolled = currentSubjects.length > 0;
  const totalUnits = currentSubjects.reduce((sum, s) => sum + s.units, 0);
  const readyNotification = notifications.find((n) => n.message.toLowerCase().includes('ready for claiming'));
  const stats = [
    { label: 'Current Subjects', value: currentSubjects.length, icon: BookOpen },
    { label: 'Total Units', value: totalUnits.toFixed(1), icon: ClipboardList },
    { label: 'Notifications', value: notifications.length, icon: Bell },
  ];

  function renderProfileValue(field: string) {
    if (!studentProfile) return <span className="block h-4 w-36 max-w-full animate-pulse rounded bg-gray-300" />;
    const value = (studentProfile as unknown as Record<string, string | number | null | undefined>)[field];
    return value == null || value === '' ? '—' : value;
  }

  const panel = 'w-full min-w-0 rounded-md border border-[#956887] bg-[#f4d4e7] p-3.5 shadow-sm';
  const row = 'flex flex-col gap-0.5 border-b border-[#d8afcc] pb-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pb-2';
  const heading = `${registrarDisplayFont.className} min-w-0 text-[17px] leading-tight text-[#48305d]`;

  return (
    <div className="mb-4 flex w-full min-w-0 flex-col gap-4 sm:mb-8 sm:gap-6">
      <section className={panel}>
        <h2 className={`${heading} mb-3`}>Student Information</h2>
        <div className="grid gap-x-8 gap-y-3 text-[#392641] sm:grid-cols-2">
          {profileFields.map(([label, field]) => (
            <div key={field} className={row}>
              <span className="shrink-0 text-xs font-semibold text-[#684f6c] sm:text-sm sm:text-[#392641]">{label}</span>
              <span className="min-w-0 break-words text-sm sm:text-right">{renderProfileValue(field)}</span>
            </div>
          ))}
          <div className={row}>
            <span className="shrink-0 text-xs font-semibold text-[#684f6c] sm:text-sm sm:text-[#392641]">Semester</span>
            <span className="min-w-0 break-words text-sm sm:text-right">{CURRENT_TERM}</span>
          </div>
          <div className={row}>
            <span className="shrink-0 text-xs font-semibold text-[#684f6c] sm:text-sm sm:text-[#392641]">Enrollment Status</span>
            {/* TODO: Replace with the student's real enrollment status from Supabase. */}
            <span className={`self-start rounded-full px-3 py-1 text-xs font-bold text-white sm:self-auto ${isEnrolled ? 'bg-green-700' : 'bg-red-700'}`}>
              {isEnrolled ? 'Enrolled' : 'Not enrolled'}
            </span>
          </div>
        </div>
      </section>

      <section aria-label="Registrar statistics" className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3 rounded-md border border-[#956887] bg-[#e8c3da] p-3.5 text-[#48305d] shadow-sm sm:p-4">
            <Icon className="h-7 w-7 shrink-0 text-[#8c6895]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-2xl font-bold leading-none">{value}</p>
              <p className="mt-1 text-sm font-semibold">{label}</p>
            </div>
          </div>
        ))}
      </section>

      {readyNotification && (
        <section role="status" className="flex items-start gap-3 rounded-md border border-[#956887] bg-[#c58eb4] p-3.5 text-[#392641] shadow-sm sm:p-4">
          <FileCheck2 className="mt-0.5 h-6 w-6 shrink-0 text-[#684f6c]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className={heading}>Ready for claiming</h2>
            <p className="mt-1 break-words text-sm">{readyNotification.message}</p>
            <p className="mt-1 text-xs text-[#684f6c]">{readyNotification.date}</p>
          </div>
        </section>
      )}

      <section className={panel}>
        <h2 className={`${heading} mb-2`}>Latest Notifications</h2>
        {notifications.length > 0 ? (
          <ul className="space-y-1.5 sm:space-y-1">
            {notifications.slice(0, 3).map((n) => (
              <li
                key={n.id}
                className={`flex items-start gap-2.5 rounded-md px-3 py-3 text-[#392641] sm:items-center sm:gap-3 sm:px-5 sm:py-4 ${
                  n.isRead ? 'bg-[#e8c3da]' : 'bg-[#c58eb4] ring-2 ring-[#87577d]'
                }`}
              >
                <Settings className="mt-0.5 h-6 w-6 shrink-0 fill-[#d5a0c3] text-[#8c6895] sm:mt-0 sm:h-7 sm:w-7" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold leading-snug sm:text-lg sm:leading-tight">{n.message}</p>
                  <p className="mt-1 text-xs leading-tight text-[#684f6c] sm:text-sm">{n.date}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-base font-semibold text-[#48305d] sm:text-lg">No notifications.</p>
        )}
      </section>

      <section className={panel}>
        <h2 className={`${heading} mb-3`}>Quick Actions</h2>
        <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-2">
          {quickActions.map(({ label, tab, icon: Icon }) => (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#d8a6c7] px-3 py-3 text-center text-sm font-bold text-[#48305d] transition-colors hover:bg-[#c58bb1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#754c70] sm:min-h-0"
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}