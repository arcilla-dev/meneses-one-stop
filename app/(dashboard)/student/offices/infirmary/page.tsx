'use client';

import { useCallback, useEffect, useState } from 'react';
import { UserProfileProvider } from '@/contexts/UserProfileContext';

import InfirmaryHeader, { type InfirmaryTab } from '@/components/student/infirmary-comp/InfirmaryHeader';
import MyAppointmentTab from '@/components/student/infirmary-comp/AppointmentTab';
import NotificationTab from '@/components/student/infirmary-comp/NotificationTab';
import OverviewTab from '@/components/student/infirmary-comp/OverviewTab';
import RequestScheduleTab from '@/components/student/infirmary-comp/RequestScheduleTab';
import type { Appointment, AppointmentDraft, AppointmentStatus, InfirmaryNotification } from '@/lib/infirmaryData';
import * as api from '@/lib/infirmaryApi';

function StudentInfirmaryContent() {
  const [activeTab, setActiveTab] = useState<InfirmaryTab>('Overview');
  const [notifications, setNotifications] = useState<InfirmaryNotification[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [loadError, setLoadError] = useState('');

  /* ---------------- load from Supabase ---------------- */

  const loadAll = useCallback(async () => {
    try {
      const [appts, notifs, available] = await Promise.all([
        api.fetchAppointments(),
        api.fetchNotifications(),
        api.fetchAvailableServices().catch(() => [] as string[]), // empty -> the form falls back to its built-in list
      ]);
      setAppointments(appts);
      setNotifications(notifs);
      setServices(available);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load your infirmary data.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  /* ---------------- notifications ---------------- */
  // New notifications are created by a database trigger when an appointment is
  // submitted or its status changes, so the page never inserts them itself.

  function markNotificationRead(id: string) {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    api.markNotificationRead(id).catch(() => loadAll());
  }

  function deleteNotification(id: string) {
    setNotifications((list) => list.filter((n) => n.id !== id));
    api.deleteNotification(id).catch(() => loadAll());
  }

  function clearAllNotifications() {
    setNotifications([]);
    api.clearNotifications().catch(() => loadAll());
  }

  /* ---------------- appointments ---------------- */

  async function submitAppointment(draft: AppointmentDraft) {
    await api.submitAppointment(draft); // throws -> message shows inside the form
    await loadAll();
  }

  async function cancelAppointment(id: string) {
    const appointment = appointments.find((a) => a.id === id);
    if (!appointment || !['Pending', 'Approved'].includes(appointment.status)) return;

    try {
      await api.cancelAppointment(id);
      await loadAll();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not cancel the appointment.');
    }
  }

  /** Dev-only buttons. Students can't change status; the clinic does it in Supabase (or an admin screen). */
  function changeAppointmentStatus(id: string, status: AppointmentStatus) {
    console.info(
      `Approve/Reject is done on the clinic side. In Supabase run: update appointments set status = '${status.toLowerCase()}' where id = '${id}';`,
    );
  }

  /* ---------------- render ---------------- */

  return (
    <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden overscroll-contain bg-[#ffe0ef] p-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] font-serif sm:p-5">
      <div className="mx-auto flex w-full max-w-[1100px] min-w-0 flex-col gap-3">
        <InfirmaryHeader activeTab={activeTab} onTabChange={setActiveTab} />

        {loadError && (
          <p role="alert" className="mx-auto w-full max-w-5xl break-words rounded-md bg-red-100 px-3.5 py-2.5 text-sm font-semibold text-red-800 sm:px-4">
            {loadError}
          </p>
        )}

        <div className="mx-auto mt-4 min-h-0 w-full max-w-5xl min-w-0 sm:mt-8 sm:min-h-[400px] sm:px-4">
          {activeTab === 'Overview' && (
            <OverviewTab appointments={appointments} notifications={notifications} onNavigate={setActiveTab} />
          )}
          {activeTab === 'Request Schedule' && (
            <RequestScheduleTab
              appointments={appointments}
              services={services.length ? [...services, 'Other'] : undefined}
              onSubmit={submitAppointment}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'My Appointments' && (
            <MyAppointmentTab
              appointments={appointments}
              onCancelAppointment={cancelAppointment}
              onChangeAppointmentStatus={changeAppointmentStatus}
              onTabChange={setActiveTab}
            />
          )}
          {activeTab === 'Notifications' && (
            <NotificationTab
              notifications={notifications}
              onDelete={deleteNotification}
              onMarkRead={markNotificationRead}
              onClearAll={clearAllNotifications}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function StudentInfirmary() {
  return (
    <UserProfileProvider>
      <StudentInfirmaryContent />
    </UserProfileProvider>
  );
}