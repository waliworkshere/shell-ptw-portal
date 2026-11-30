'use client';

import Link from 'next/link';
import { HeartHandshake } from 'lucide-react';

/** Worker welfare grievance: open to everyone, sits above the SOS button. Reports go straight to Artelia HSSE. */
export function WelfareButton() {
  return (
    <Link
      href="/welfare"
      className="no-print fixed bottom-[5.25rem] end-4 z-[60] flex h-12 w-12 flex-col items-center justify-center rounded-full bg-petrol-500 text-white shadow-xl ring-4 ring-white transition hover:scale-105 hover:bg-petrol-600 sm:bottom-[6.25rem] sm:end-5 sm:h-14 sm:w-14"
      aria-label="Worker welfare grievance"
      title="Worker welfare grievance"
    >
      <HeartHandshake size={19} />
      <span className="text-[8px] font-bold tracking-wide sm:text-[9px]">WELFARE</span>
    </Link>
  );
}
