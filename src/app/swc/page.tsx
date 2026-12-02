'use client';

import Link from 'next/link';
import { RoleGuard } from '@/components/role-guard';
import { WorkCheckList } from '@/components/work-check-form';
import { useStore } from '@/lib/store';
import { approverCompany } from '@/lib/access';
import { activityLabel } from '@/lib/work-checks';
import { ListChecks, Plus } from 'lucide-react';

const ROLES = ['APPLICANT', 'TRAINEE', 'APPROVER', 'ARTELIA_MANAGER', 'COMPANY_MANAGER', 'STATION', 'ROM', 'ADMIN'] as const;

export default function SwcListPage() {
  const { state, currentUser } = useStore();
  const all = ['ADMIN', 'ARTELIA_MANAGER', 'APPROVER'].includes(currentUser?.role ?? '');
  const co = approverCompany(currentUser);
  const list = state.workChecks
    .filter((c) => c.kind === 'SWC' && (all || c.userId === currentUser?.id || (co && c.company === co)))
    .map((c) => ({ ...c, activity: activityLabel(c.activity) }));
  return (
    <RoleGuard role={[...ROLES]}>
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink"><ListChecks size={22} /> Start Work Checks</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">Done at the job immediately before work starts, by the person doing the work and confirmed by a second person. Choose the activity, check every safeguard — any &ldquo;No&rdquo; means stop.</p>
          </div>
          <Link href="/swc/new" className="btn-primary"><Plus size={15} /> New Start Work Check</Link>
        </div>
        {(() => {
          // Isolations done with no Re-Energise check yet for the same permit / journey.
          const isoOpen = state.workChecks.filter((c) => c.kind === 'SWC' && c.activity === 'ISOLATION' && (all || c.userId === currentUser?.id || (co && c.company === co))
            && !state.workChecks.some((r) => r.kind === 'SWC' && r.activity === 'REENERGISE' && r.createdAt >= c.createdAt
              && ((c.applicationId && r.applicationId === c.applicationId) || (c.journeyId && r.journeyId === c.journeyId))));
          if (!isoOpen.length) return null;
          return (
            <div className="mt-6 rounded-2xl border border-sand-200 bg-sand-50 p-4">
              <p className="text-sm font-semibold text-sand-800">{isoOpen.length} isolation{isoOpen.length === 1 ? '' : 's'} not re-energised yet</p>
              <p className="text-xs text-sand-700">When the work is finished, do the Re-Energise check before the equipment goes back in service.</p>
              <ul className="mt-2 space-y-1.5">
                {isoOpen.map((c) => {
                  const p = c.applicationId ? state.applications.find((a) => a.id === c.applicationId) : undefined;
                  const j = c.journeyId ? state.journeys.find((x) => x.id === c.journeyId) : undefined;
                  const q = c.applicationId ? `permit=${c.applicationId}` : c.journeyId ? `jmp=${c.journeyId}` : '';
                  return (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm">
                      <span>{p?.permitNumber ?? p?.applicationNumber ?? j?.jmpNumber ?? 'Isolation'} · {c.userName} · isolated {new Date(c.createdAt).toLocaleString('en-GB')}</span>
                      <Link href={`/swc/new?activity=REENERGISE${q ? `&${q}` : ''}`} className="btn-secondary px-3 py-1 text-xs">Re-Energise check</Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })()}
        <div className="card mt-6">
          <WorkCheckList items={list} />
        </div>
      </div>
    </RoleGuard>
  );
}
