'use client';

import { useState } from 'react';
import { SERVICE_ICONS, statusStyles, type Appointment, type AppointmentStatus } from '../../../lib/infirmaryData';
import { formatDisplayDate, formatTimeRange } from '../../../lib/infirmaryUtils';

interface Props {
  appointment: Appointment;
  onCancel: (id: string) => void;
  /** Dev-only: in production the CLINIC approves/rejects, not the student */
  onChangeStatus: (id: string, status: AppointmentStatus) => void;
}

export default function AppointmentItem({ appointment, onCancel, onChangeStatus }: Props) {
  const [isUpdating, setIsUpdating] = useState(false);
  const Icon = SERVICE_ICONS[appointment.service] ?? SERVICE_ICONS.Other;
  const isPending = appointment.status === 'Pending';
  const canCancel = isPending || appointment.status === 'Approved';

  function handleCancel() {
    if (isUpdating || !window.confirm('Cancel this appointment?')) return;
    setIsUpdating(true);
    onCancel(appointment.id);
  }

  function handleStatusChange(status: AppointmentStatus) {
    if (isUpdating) return;
    setIsUpdating(true);
    onChangeStatus(appointment.id, status);
  }

  return (
    <li className="rounded-md bg-[#e8c3da] px-3 py-3 text-[#392641] sm:px-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        <div className="flex min-w-0 items-start gap-3 sm:contents">
          <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#8c6895] sm:mt-0 sm:h-7 sm:w-7" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="break-words font-bold">{appointment.service}</p>
            <p className="text-sm text-[#684f6c]">
              {formatDisplayDate(appointment.date)} &bull; {formatTimeRange(appointment.timeStart, appointment.timeEnd)}
            </p>
            {appointment.remarks && appointment.status !== 'Rejected' && (
              <p className="mt-1 break-words text-xs text-[#684f6c]">Remarks: {appointment.remarks}</p>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 pl-9 sm:contents">
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[appointment.status]}`}>
            {appointment.status}
          </span>
          {canCancel && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isUpdating}
              className="min-h-[38px] rounded-md bg-[#f4d4e7]/70 px-3 py-1.5 text-sm font-semibold text-[#684f6c] transition-colors hover:bg-red-100 hover:text-red-700 disabled:opacity-50 sm:min-h-0 sm:bg-transparent"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
      {appointment.status === 'Rejected' && appointment.remarks && (
        <p className="mt-2 break-words pl-9 text-sm font-medium text-red-700 sm:pl-10">Reason: {appointment.remarks}</p>
      )}
    </li>
  );
}