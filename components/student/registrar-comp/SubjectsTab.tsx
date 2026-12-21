'use client';

import { registrarDisplayFont } from '../../../lib/registrarFonts';
import type { SubjectChange } from '../../../lib/registrarData';
import type { Subject } from '../../../lib/requestForms';

interface Props {
  subjects: Subject[];
  pendingChanges: SubjectChange[];
  /** Parent opens <AddSubjectModal /> */
  onAdd: () => void;
  /** Parent opens <ConfirmModal mode="remove" /> */
  onRemove: (subject: Subject) => void;
}

const panel = 'w-full min-w-0 rounded-md border border-[#775b83] bg-gradient-to-br from-[#a58baa] to-[#715578] p-3 shadow-md';
const th = 'border border-[#a27d9a] px-4 py-3 text-left align-middle text-lg font-semibold';
const td = 'border border-[#a27d9a] px-4 py-3 align-middle';

export default function SubjectsTab({ subjects, pendingChanges, onAdd, onRemove }: Props) {
  const isRemovePending = (code: string) =>
    pendingChanges.some((c) => c.kind === 'remove' && c.subjectCode === code);

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-6">
      <section className={panel}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 sm:mb-1.5 sm:gap-3">
          <h2 className={`${registrarDisplayFont.className} min-w-0 text-[19px] leading-tight text-white sm:text-[21px]`}>
            Current Subjects
          </h2>
          <button
            type="button"
            onClick={onAdd}
            className="min-h-[40px] shrink-0 whitespace-nowrap rounded-md bg-[#87577d] px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#71476b] sm:min-h-0 sm:px-4"
          >
            + Add subject
          </button>
        </div>

        {/* Mobile card layout */}
        <ul className="space-y-2 md:hidden">
          {subjects.map((s) => (
            <li key={s.code} className="rounded-md border border-[#a27d9a] bg-[#d8afcc] p-3 text-[#45324f]">
              <div className="min-w-0">
                <p className="break-words text-sm font-bold text-[#201726]">
                  {s.code} — {s.title}
                </p>
                <p className="mt-1 break-words text-xs text-[#45324f]">
                  {s.units.toFixed(1)} {s.units === 1 ? 'Unit' : 'Units'} &bull; {s.day} &middot; {s.time}
                </p>
              </div>
              <div className="mt-2.5 flex justify-end">
                {isRemovePending(s.code) ? (
                  <span className="inline-flex rounded-full bg-[#87577d] px-2.5 py-1 text-xs font-semibold text-white">
                    Remove pending
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRemove(s)}
                    className="min-h-[40px] rounded-md bg-[#87577d] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#71476b]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* Desktop table layout */}
        <div className="hidden max-h-[60vh] overflow-auto md:block">
          <table className="w-full min-w-[640px] border-collapse bg-[#d8afcc] text-base text-[#45324f]">
            <thead className="sticky top-0 z-10 bg-[#d5a9c9] text-[#201726]">
              <tr>
                <th scope="col" className={th}>Course Code</th>
                <th scope="col" className={th}>Course Name</th>
                <th scope="col" className={`${th} text-center`}>Units</th>
                <th scope="col" className={th}>Schedule</th>
                <th scope="col" className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr key={s.code} className="hover:bg-[#e2bed7]">
                  <td className={td}>{s.code}</td>
                  <td className={td}>{s.title}</td>
                  <td className={`${td} text-center`}>{s.units.toFixed(1)}</td>
                  <td className={`${td} text-sm`}>{s.day} · {s.time}</td>
                  <td className={`${td} text-right`}>
                    {isRemovePending(s.code) ? (
                      <span className="inline-flex rounded-full bg-[#87577d] px-2 py-0.5 text-xs font-semibold text-white">
                        Remove pending
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRemove(s)}
                        className="rounded-md bg-[#87577d] px-3 py-1.5 text-sm font-bold text-white transition-colors hover:bg-[#71476b]"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {pendingChanges.length > 0 && (
        <section className={panel}>
          <h2 className={`${registrarDisplayFont.className} mb-2 text-[19px] leading-tight text-white sm:text-[21px]`}>
            Pending Requests
          </h2>
          <ul className="space-y-2 sm:space-y-1.5">
            {pendingChanges.map((c) => (
              <li key={c.id} className="break-words rounded-md bg-[#d8afcc] px-3 py-2.5 text-sm text-[#45324f] sm:px-4 sm:py-3">
                <strong>{c.kind === 'add' ? 'Add' : 'Remove'}</strong> {c.subjectCode} {c.subjectTitle}
                <span className="mt-0.5 block break-words text-xs">Reason: {c.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}