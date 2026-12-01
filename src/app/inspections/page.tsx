'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, BedDouble, ClipboardCheck, Clock, HardHat, Inbox, Search, Wrench } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { useStore } from '@/lib/store';
import { INSPECTION_LABEL, canInspect, canSeeInspection, openActions, overdue } from '@/lib/inspections';
import { ROLE_ORDER, type InspectionKind } from '@/lib/types';

export default function InspectionsPage() {
  return <Suspense fallback={null}><Inspections /></Suspense>;
}

function Inspections() {
  const { state, currentUser } = useStore();
  const qKind = useSearchParams().get('kind');
  const [kind, setKind] = useState<InspectionKind | 'ALL'>('ALL');
  useEffect(() => {
    setKind(qKind === 'SITE' || qKind === 'ASSET' || qKind === 'ACCOMMODATION' ? qKind : 'ALL');
  }, [qKind]);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [q, setQ] = useState('');
  const mine = useMemo(() => state.inspections.filter((i) => canSeeInspection(currentUser, i)), [state.inspections, currentUser]);
  const list = mine
    .filter((i) => kind === 'ALL' || i.kind === kind)
    .filter((i) => !onlyOpen || openActions(i).length > 0)
    .filter((i) => !q || `${i.refNo} ${i.place} ${i.company ?? ''} ${i.inspectorName}`.toLowerCase().includes(q.toLowerCase()));
  const allActions = mine.flatMap((i) => i.actions);
  const openN = allActions.filter((a) => !a.done).length;
  const lateN = allActions.filter((a) => overdue(a)).length;

  return (
    <RoleGuard role={ROLE_ORDER}>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink"><ClipboardCheck size={22} /> Inspections &amp; audits</h1>
            <p className="mt-1 text-sm text-slate-500">Site HSSE inspections, asset condition surveys and worker accommodation audits, with every finding tracked as an action until it is closed.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canInspect(currentUser, 'SITE') && <Link href="/inspections/new?kind=SITE" className="btn-primary"><HardHat size={16} /> New site inspection</Link>}
            {canInspect(currentUser, 'ASSET') && <Link href="/inspections/new?kind=ASSET" className="btn-secondary"><Wrench size={16} /> New asset condition survey</Link>}
            {canInspect(currentUser, 'ACCOMMODATION') && <Link href="/inspections/new?kind=ACCOMMODATION" className="btn-secondary"><BedDouble size={16} /> New accommodation audit</Link>}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="card py-3"><p className="text-xs text-slate-500">Reports</p><p className="font-display text-2xl font-semibold text-ink">{mine.length}</p></div>
          <div className="card py-3"><p className="text-xs text-slate-500">Open actions</p><p className="font-display text-2xl font-semibold text-sand-700">{openN}</p></div>
          <div className="card py-3"><p className="text-xs text-slate-500">Overdue actions</p><p className="font-display text-2xl font-semibold text-rust-600">{lateN}</p></div>
        </div>

        <div className="card mt-5 p-0">
          <div className="flex flex-wrap items-center gap-2 border-b border-petrol-100 p-4">
            <div className="relative min-w-[200px] flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search reference, site, contractor, inspector" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {(['ALL', 'SITE', 'ASSET', 'ACCOMMODATION'] as const).map((k) => (
              <button key={k} onClick={() => setKind(k)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${kind === k ? 'bg-petrol-500 text-white' : 'bg-petrol-50 text-slate-600 hover:bg-petrol-100'}`}>{k === 'ALL' ? 'All' : INSPECTION_LABEL[k]}</button>
            ))}
            <label className="flex items-center gap-1.5 text-xs text-slate-600"><input type="checkbox" className="accent-petrol-500" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Open actions only</label>
          </div>
          {!list.length ? (
            <p className="flex items-center justify-center gap-2 p-10 text-sm text-slate-400"><Inbox size={16} /> No reports yet.</p>
          ) : (
            <ul className="divide-y divide-petrol-50">
              {list.map((i) => {
                const open = openActions(i);
                const late = i.actions.filter((a) => overdue(a)).length;
                return (
                  <li key={i.id}>
                    <Link href={`/inspections/view?id=${i.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-petrol-50/50">
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink">{i.place}</span>
                        <span className="block text-xs text-slate-500"><span className="app-number">{i.refNo}</span> · {INSPECTION_LABEL[i.kind]} · {i.company ?? '—'} · {i.inspectorName} · {i.date}</span>
                      </span>
                      <span className="flex items-center gap-2 text-xs">
                        {late > 0 && <span className="flex items-center gap-1 rounded-full bg-rust-500 px-2 py-0.5 font-semibold text-white"><Clock size={11} /> {late} overdue</span>}
                        {open.length > 0 ? <span className="flex items-center gap-1 rounded-full bg-sand-50 px-2 py-0.5 font-semibold text-sand-700"><AlertTriangle size={11} /> {open.length} open</span>
                          : <span className="rounded-full bg-leaf-50 px-2 py-0.5 font-semibold text-leaf-700">{i.actions.length ? 'All actions closed' : 'No findings'}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </RoleGuard>
  );
}
