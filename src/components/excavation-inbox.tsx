'use client';

import Link from 'next/link';
import { Shovel } from 'lucide-react';
import { useStore } from '@/lib/store';
import { isSitePm } from './excavation-worksheet';

/** Excavation worksheets (deeper than 1.5 m) waiting for this person's approval: the site's PM, or Artelia HSSE. */
export function ExcavationInbox() {
  const { state, currentUser } = useStore();
  if (!currentUser) return null;
  const live = (s: string) => !['APPROVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DRAFT', 'EXPIRED'].includes(s);
  const waiting = state.applications.filter((a) => a.excavation?.required && live(a.status) && (
    (currentUser.role === 'ROM' && isSitePm(currentUser, a.stationId, state.users) && a.excavation.pmApproval?.decision !== 'APPROVED')
    || ((currentUser.role === 'ARTELIA_MANAGER' || currentUser.role === 'ADMIN') && a.excavation.hsseApproval?.decision !== 'APPROVED')
  ));
  if (!waiting.length) return null;
  const href = (id: string) => (currentUser.role === 'ROM' ? `/station/permits/${id}` : `/approver/applications/${id}`);
  return (
    <div className="rounded-2xl border border-sand-200 bg-sand-50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-sand-800"><Shovel size={16} /> {waiting.length} excavation worksheet{waiting.length === 1 ? '' : 's'} waiting for your approval</p>
      <ul className="mt-2 space-y-1.5">
        {waiting.slice(0, 6).map((a) => (
          <li key={a.id}>
            <Link href={href(a.id)} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm hover:bg-sand-100/50">
              <span><span className="app-number text-slate-500">{a.applicationNumber}</span> · {a.applicantName} · {state.stations.find((s) => s.id === a.stationId)?.name}</span>
              <span className="text-xs text-sand-700">{a.excavation!.depthM} m deep · {currentUser.role === 'ROM' ? 'PM approval' : 'Artelia HSSE approval'} →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
