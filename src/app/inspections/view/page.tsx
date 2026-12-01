'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, CircleDot, Clock, MinusCircle, Printer, ShieldCheck, XCircle } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { PhotoPicker, Thumb } from '@/components/photo-picker';
import { useStore } from '@/lib/store';
import { INSPECTION_LABEL, INSPECTION_TEMPLATE, answerLabel, PRIORITY_LABEL, canSeeInspection, isArteliaStaff, l3Company, openActions, overdue } from '@/lib/inspections';
import { ROLE_ORDER, roleLabelOf, type InspectionAction, type StoredDoc } from '@/lib/types';

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');

function ActionRow({ a, canClose, canEdit, onClose, onEdit }: {
  a: InspectionAction;
  canClose: boolean;
  canEdit: boolean;
  onClose: (note: string, evidence: StoredDoc[]) => void;
  onEdit: (patch: Partial<InspectionAction>) => void;
}) {
  const [closing, setClosing] = useState(false);
  const [note, setNote] = useState('');
  const [ev, setEv] = useState<StoredDoc[]>([]);
  const late = overdue(a);
  return (
    <li className={`rounded-xl border p-3 ${a.done ? 'border-leaf-100 bg-leaf-50/40' : late ? 'border-rust-200 bg-rust-50/40' : 'border-petrol-100'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink">{a.text}</p>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${a.done ? 'bg-leaf-100 text-leaf-700' : late || a.priority === 'A' ? 'bg-rust-500 text-white' : 'bg-sand-50 text-sand-700'}`}>{a.done ? 'Closed' : a.priority === 'A' ? 'Stop work' : late ? 'Overdue' : 'Open'}</span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        {a.priority && <span title={PRIORITY_LABEL[a.priority]}>Priority <b className="text-ink">{a.priority}</b></span>}
        {canEdit && !a.done ? (
          <>
            <label className="flex items-center gap-1">Owner <input className="rounded border border-petrol-100 px-1.5 py-0.5 text-xs" defaultValue={a.owner ?? ''} onBlur={(e) => e.target.value.trim() !== (a.owner ?? '') && onEdit({ owner: e.target.value.trim() || undefined })} /></label>
            <label className="flex items-center gap-1">Due <input type="date" className="rounded border border-petrol-100 px-1.5 py-0.5 text-xs" defaultValue={a.dueAt?.slice(0, 10)} onChange={(e) => e.target.value && onEdit({ dueAt: new Date(`${e.target.value}T23:59:00`).toISOString() })} /></label>
          </>
        ) : (
          <>
            {a.owner && <span>Owner <b className="text-ink">{a.owner}</b></span>}
            {a.dueAt && <span>Due <b className={late ? 'text-rust-600' : 'text-ink'}>{a.priority === 'A' ? 'Immediately (stop work)' : fmt(a.dueAt)}</b></span>}
          </>
        )}
      </div>
      {a.done && (
        <div className="mt-2 text-xs text-leaf-800">
          <p><CheckCircle2 size={12} className="mr-1 inline" /> Closed by {a.doneBy} · {fmt(a.doneAt)}{a.doneNote ? ` — ${a.doneNote}` : ''}</p>
          {!!a.evidence?.length && <div className="mt-1.5 flex gap-2">{a.evidence.map((p, i) => <Thumb key={i} doc={p} size={48} />)}</div>}
        </div>
      )}
      {!a.done && canClose && (
        closing ? (
          <div className="mt-2 space-y-2">
            <input className="input py-1.5 text-sm" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What was done to close it?" />
            <PhotoPicker compact value={ev} onChange={setEv} />
            <div className="flex gap-2">
              <button className="btn-secondary px-3 py-1 text-xs" onClick={() => setClosing(false)}>Cancel</button>
              <button disabled={!note.trim()} className="btn-primary px-3 py-1 text-xs disabled:opacity-50" onClick={() => { onClose(note.trim(), ev); setClosing(false); }}><CheckCircle2 size={13} /> Close action</button>
            </div>
          </div>
        ) : (
          <button className="btn-secondary mt-2 px-3 py-1 text-xs" onClick={() => setClosing(true)}><CheckCircle2 size={13} /> Close with evidence</button>
        )
      )}
    </li>
  );
}

function View() {
  const params = useSearchParams();
  const id = params.get('id') ?? '';
  const { state, currentUser, updateInspection } = useStore();
  const i = state.inspections.find((x) => x.id === id);
  if (!i || !canSeeInspection(currentUser, i)) return <p className="p-12 text-center text-sm text-slate-500">This report could not be found on your account.</p>;
  const sections = INSPECTION_TEMPLATE[i.kind];
  const counts = { OK: 0, FAIR: 0, NOT_OK: 0, NA: 0 };
  Object.values(i.answers).forEach((a) => counts[a.v]++);
  const open = openActions(i);
  const isInspector = i.inspectorId === currentUser?.id;
  const arteliaHsse = currentUser?.role === 'ARTELIA_MANAGER' || currentUser?.role === 'ADMIN';
  const companyL3 = !!l3Company(currentUser) && l3Company(currentUser) === i.company;
  const canClose = isInspector || arteliaHsse || companyL3 || isArteliaStaff(currentUser);
  const canEdit = isInspector || arteliaHsse;
  const station = state.stations.find((s) => s.id === i.stationId);

  const patchAction = (aid: string, patch: Partial<InspectionAction>, note?: string) =>
    updateInspection(i.id, { actions: i.actions.map((a) => (a.id === aid ? { ...a, ...patch } : a)) }, note);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
      <div className="mb-4 flex items-center justify-between no-print">
        <Link href="/inspections" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink"><ArrowLeft size={15} /> Inspections &amp; audits</Link>
        <button onClick={() => window.print()} className="btn-secondary"><Printer size={15} /> Print / save as PDF</button>
      </div>
      {params.get('new') && (
        <p className="mb-4 flex items-center gap-2 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-800 no-print">
          <ShieldCheck size={17} /> Submitted. The report was sent to {i.kind === 'SITE' ? `${i.company ?? 'the contractor'}'s Contractor Manager and ` : ''}Artelia HSSE{open.length ? `, with ${open.length} action${open.length === 1 ? '' : 's'} to track` : ''}.
        </p>
      )}

      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-petrol-600">{i.kind === 'ASSET' ? 'ACS Asset Condition Survey Report' : INSPECTION_LABEL[i.kind]}</p>
            <h1 className="mt-0.5 font-display text-2xl font-semibold text-ink">{i.place}</h1>
            <p className="app-number text-sm text-slate-500">{i.refNo}</p>
          </div>
          <div className="flex gap-2 text-center text-xs">
            <span className="rounded-xl bg-leaf-50 px-3 py-2 text-leaf-700"><b className="block font-display text-xl">{counts.OK}</b>{answerLabel(i.kind, 'OK')}</span>
            <span className="rounded-xl bg-rust-50 px-3 py-2 text-rust-600"><b className="block font-display text-xl">{counts.NOT_OK}</b>{i.kind === 'ASSET' ? 'Bad (WO)' : answerLabel(i.kind, 'NOT_OK')}</span>
            {i.kind === 'ASSET' && <span className="rounded-xl bg-sand-50 px-3 py-2 text-sand-700"><b className="block font-display text-xl">{counts.FAIR}</b>Add to MYP</span>}
            <span className="rounded-xl bg-slate-50 px-3 py-2 text-slate-500"><b className="block font-display text-xl">{counts.NA}</b>N/A</span>
          </div>
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {([
            ['Contractor', i.company], ['Site', station ? `${station.name} (${station.code})` : undefined], ['Date', i.date],
            ['Inspected by', `${i.inspectorName} · ${roleLabelOf({ role: i.inspectorRole, romType: state.users.find((u) => u.id === i.inspectorId)?.romType })}`],
            ['Project Manager', i.projectManager], ['Site manager', i.siteManager],
          ] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex gap-2"><dt className="w-32 shrink-0 text-slate-500">{k}</dt><dd className="text-ink">{v}</dd></div>
          ))}
        </dl>
        {i.summary && <p className="mt-4 rounded-xl bg-petrol-50 p-3 text-sm text-slate-700">{i.summary}</p>}
      </div>

      {i.kind === 'ASSET' && (
        <section className="card mt-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink"><AlertTriangle size={17} className="text-sand-600" /> Summary – flagged items</h2>
          {(() => {
            const flagged = sections.flatMap((sec) => sec.items).filter((it) => i.answers[it.key]?.v === 'NOT_OK' || i.answers[it.key]?.v === 'FAIR');
            return !flagged.length ? <p className="mt-2 text-sm text-leaf-700">No flagged items.</p> : (
              <ul className="mt-3 divide-y divide-petrol-50">
                {flagged.map((it) => {
                  const a = i.answers[it.key];
                  return (
                    <li key={it.key} className="py-2 text-sm">
                      <p className="font-semibold uppercase text-ink">{it.text}</p>
                      <p className="text-xs"><span className="text-slate-500">Response:</span> <b className={a.v === 'NOT_OK' ? 'text-rust-600' : 'text-sand-700'}>{a.v === 'NOT_OK' ? 'Bad (Create WO)' : `Add to MYP - Year: ${a.year ?? '—'}`}</b></p>
                      <p className="text-xs"><span className="text-slate-500">Notes:</span> {a.comment ?? ''}</p>
                    </li>
                  );
                })}
              </ul>
            );
          })()}
        </section>
      )}

      <section className="card mt-5">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink">
          <AlertTriangle size={17} className="text-rust-500" /> {i.kind === 'ASSET' ? 'Work orders' : 'Actions'} <span className="text-sm font-normal text-slate-500">{open.length} open · {i.actions.length - open.length} closed</span>
        </h2>
        {!i.actions.length ? (
          <p className="mt-2 text-sm text-leaf-700">No findings: nothing to action.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {i.actions.map((a) => (
              <ActionRow key={a.id} a={a} canClose={canClose} canEdit={canEdit}
                onEdit={(patch) => patchAction(a.id, patch)}
                onClose={(note, evidence) => patchAction(a.id, { done: true, doneBy: currentUser?.fullName, doneAt: new Date().toISOString(), doneNote: note, evidence: evidence.length ? evidence : undefined }, `Action closed: ${a.text}`)} />
            ))}
          </ul>
        )}
      </section>

      <section className="card mt-5">
        <h2 className="font-display text-base font-semibold text-ink">{i.kind === 'ASSET' ? 'Asset condition survey results' : 'Findings'}</h2>
        <div className="mt-3 space-y-4">
          {sections.map((s) => (
            <div key={s.key}>
              {i.kind !== 'ASSET' && <h3 className="text-sm font-semibold text-petrol-700">{s.title}</h3>}
              <ul className="mt-1 divide-y divide-petrol-50">
                {s.items.map((it) => {
                  const a = i.answers[it.key];
                  const Icon = a?.v === 'OK' ? CheckCircle2 : a?.v === 'NOT_OK' ? XCircle : a?.v === 'FAIR' ? CircleDot : MinusCircle;
                  return (
                    <li key={it.key} className={`flex gap-2 py-1.5 text-sm ${a?.v === 'NOT_OK' ? 'text-rust-700' : 'text-slate-700'}`}>
                      <Icon size={15} className={`mt-0.5 shrink-0 ${a?.v === 'OK' ? 'text-leaf-600' : a?.v === 'NOT_OK' ? 'text-rust-500' : a?.v === 'FAIR' ? 'text-sand-600' : 'text-slate-400'}`} />
                      <div className="min-w-0">
                        <p><span className="app-number mr-1 text-xs text-slate-400">{it.n}</span>{it.text}{i.kind === 'ASSET' && a?.v && <b className="ml-1.5 text-xs">· {a.v === 'FAIR' ? `Add to MYP - Year: ${a.year ?? '—'}` : answerLabel(i.kind, a.v)}</b>}</p>
                        {a?.comment && <p className="text-xs text-slate-500">“{a.comment}”</p>}
                        {!!a?.photos?.length && <div className="mt-1 flex gap-1.5">{a.photos.map((p, k) => <Thumb key={k} doc={p} size={44} />)}</div>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-4 hidden text-center text-[10px] text-slate-500 print:block">Generated on: {new Date().toLocaleDateString('en-GB')} | ARTELIA - Confidential</p>
      <section className="card mt-5 print:hidden">
        <h2 className="font-display text-base font-semibold text-ink">History</h2>
        <ol className="mt-2 space-y-1 text-xs text-slate-500">{i.timeline.map((t) => <li key={t.id}><Clock size={11} className="mr-1 inline" />{fmt(t.at)} · {t.actor}: {t.label}</li>)}</ol>
      </section>
    </div>
  );
}

export default function InspectionViewPage() {
  return (
    <RoleGuard role={ROLE_ORDER}>
      <Suspense fallback={null}><View /></Suspense>
    </RoleGuard>
  );
}
