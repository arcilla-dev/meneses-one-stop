'use client';

import { ChevronRight, FileText } from 'lucide-react';
import { registrarDisplayFont } from '../../../lib/registrarFonts';
import { CLAIM_REQUIREMENTS, requestCards } from '../../../lib/registrarData';
import { requestForms, type RequestFormConfig } from '../../../lib/requestForms';

interface Props {
  /** Parent opens <RequestFormModal /> for the chosen config */
  onSelect: (config: RequestFormConfig) => void;
}

export default function RequestsTab({ onSelect }: Props) {
  return (
    <section className="w-full min-w-0 rounded-md border border-[#956887] bg-gradient-to-br from-[#bd91ad] to-[#a47a9d] p-3 shadow-sm">
      <h2 className={`${registrarDisplayFont.className} mb-2 text-center text-[17px] leading-tight text-[#48305d]`}>
        Document Requests
      </h2>
      <ul className="space-y-1.5">
        {Object.values(requestForms).map((config) => {
          const card = requestCards[config.id];
          return (
            <li key={config.id}>
              <button
                type="button"
                onClick={() => onSelect(config)}
                className="flex w-full items-start gap-2.5 rounded-md border border-[#a96f98] bg-[#f4d2e6] px-3.5 py-3 text-left text-[#493352] transition-colors hover:bg-[#f8deed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#754c70] sm:items-center sm:gap-3 sm:px-5 sm:py-4"
              >
                <FileText className="mt-0.5 h-6 w-6 shrink-0 text-[#b878a2] sm:mt-0" strokeWidth={1.7} aria-hidden="true" />
                <span className="flex min-w-0 flex-1 flex-col gap-1 sm:contents">
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-base font-bold leading-snug sm:truncate sm:text-lg sm:leading-normal">
                      {config.title}
                    </span>
                    <span className="block break-words text-sm leading-snug sm:truncate sm:text-base sm:leading-tight">
                      {card.description}
                    </span>
                  </span>
                  <span className="text-xs leading-tight text-[#684f6c] sm:shrink-0 sm:text-right">{card.processingTime}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 self-center text-[#64435f]" strokeWidth={3} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 break-words px-1 text-center text-xs text-[#493352]">When claiming: {CLAIM_REQUIREMENTS}</p>
    </section>
  );
}