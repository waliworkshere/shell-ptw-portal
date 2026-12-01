'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, ChevronDown, CircleDot, ClipboardCheck, MinusCircle, XCircle } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { StationSelect } from '@/components/station-select';
import { CompanySelect } from '@/components/company-select';
import { PhotoPicker } from '@/components/photo-picker';
import { useStore } from '@/lib/store';
import { rid } from '@/lib/live';
import { ANSWERS_OF, INSPECTION_LABEL, INSPECTION_TEMPLATE, PRIORITY_HOURS, PRIORITY_LABEL, answerLabel, canInspect, l3Company, type Priority } from '@/lib/inspections';
import type { InspectionAction, InspectionAnswer, InspectionKind, StoredDoc } from '@/lib/types';

type Ans = { v?: InspectionAnswer; comment?: string; photos?: StoredDoc[]; year?: string };

const BTN: Record<InspectionAnswer, { on: string; icon: typeof CheckCircle2 }> = {
  OK: { on: 'border-leaf-500 bg-leaf-500 text-white', icon: CheckCircle2 },
  FAIR: { on: 'border-sand-500 bg-sand-500 text-white', icon: CircleDot },
  NOT_OK: { on: 'border-rust-500 bg-rust-500 text-white', icon: XCircle },
  NA: { on: 'border-slate-400 bg-slate-400 text-white', icon: MinusCircle },
};

function NewInspection() {
  const k = useSearchParams().get('kind');
  const kind = (k === 'ACCOMMODATION' || k === 'ASSET' ? k : 'SITE') as InspectionKind;
  const { state, currentUser, saveInspection } = useStore();
  const router = useRouter();
  const sections = INSPECTION_TEMPLATE[kind];
  const items = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const myCo = l3Company(currentUser);
  const [stationId, setStationId] = useState('');
  const [place, setPlace] = useState('');
  const [company, setCompany] = useState(myCo ?? '');
  const [pm, setPm] = useState(currentUser?.role === 'ROM' ? currentUser.fullName : '');
  const [siteManager, setSiteManager] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [answers, setAnswers] = useState<Record<string, Ans>>({});
  const [openSec, setOpenSec] = useState<string>(sections[0].key);
  const [summary, setSummary] = useState('');
  const [tried, setTried] = useState(false);

  const answered = items.filter((i) => answers[i.key]?.v).length;
  const notOk = items.filter((i) => answers[i.key]?.v === 'NOT_OK');
  const station = state.stations.find((s) => s.id === stationId);
  const placeText = place.trim() || station?.name || '';
  const missingComment = notOk.filter((i) => !answers[i.key]?.comment?.trim() && kind !== 'ASSET');
  const missingYear = kind === 'ASSET' ? items.filter((i) => answers[i.key]?.v === 'FAIR' && !answers[i.key]?.year) : [];
  const thisYear = new Date().getFullYear();
  const ready = !!placeText && !!company.trim() && answered === items.length && missingComment.length === 0 && missingYear.length === 0;

  const set = (key: string, patch: Ans) => setAnswers((a) => ({ ...a, [key]: { ...a[key], ...patch } }));
  const restOk = (secKey?: string) =>
    setAnswers((a) => {
      const next = { ...a };
      for (const s of sections) if (!secKey || s.key === secKey) for (const i of s.items) if (!next[i.key]?.v) next[i.key] = { ...next[i.key], v: 'OK' };
      return next;
    });

  function submit() {
    setTried(true);
    if (!ready) return;
    const now = Date.now();
    const actions: InspectionAction[] = notOk.map((i) => {
      const p = (i as { priority?: Priority }).priority;
      const hours = p ? PRIORITY_HOURS[p] : 168;
      const text = kind === 'ASSET' ? `Work order: ${i.text}${answers[i.key]?.comment?.trim() ? ` — ${answers[i.key]!.comment!.trim()}` : ''}` : answers[i.key]?.comment?.trim() || i.text;
      return { id: `act-${rid()}`, itemKey: i.key, text, priority: p, dueAt: new Date(now + hours * 3600000).toISOString(), owner: siteManager.trim() || undefined, done: false };
    });
    const saved = saveInspection({
      kind, company: company.trim(), stationId: stationId || undefined, place: placeText, projectManager: kind === 'SITE' ? pm.trim() || undefined : undefined, siteManager: kind === 'SITE' ? siteManager.trim() || undefined : undefined, date,
      answers: Object.fromEntries(Object.entries(answers).filter(([, v]) => v.v).map(([k, v]) => [k, { v: v.v!, comment: v.comment?.trim() || undefined, photos: v.photos?.length ? v.photos : undefined, year: v.v === 'FAIR' && kind === 'ASSET' ? v.year : undefined }])),
      summary: summary.trim() || undefined, actions,
    });
    router.push(`/inspections/view?id=${saved.id}&new=1`);
  }

  if (currentUser && !canInspect(currentUser, kind))
    return <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-slate-500">{kind === 'SITE' ? 'Site HSSE inspections are carried out by Artelia staff, Contractor Managers and HSSE Focals.' : `${INSPECTION_LABEL[kind]}s are carried out by Artelia staff.`}</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink"><ClipboardCheck size={22} /> {INSPECTION_LABEL[kind]}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {kind === 'SITE' ? 'Shell Retail outlet construction works site inspection (PEP 2.5 Appendix B) with a worker welfare section. ' : kind === 'ASSET' ? 'Condition of the station / site assets. ' : 'Artelia worker accommodation audit. '}
        {kind === 'ASSET'
          ? 'ACS Asset Condition Survey. Mark every asset Good, Bad (Create WO) or Add to MYP with the plan year, or N/A, with notes and photos. Each Bad becomes a work order action that is tracked until it is closed. The report goes to Artelia HSSE.'
          : `Answer every item OK, Not OK or N/A. Each Not OK needs a comment and becomes an action that is tracked until it is closed. The report goes to ${kind === 'SITE' ? "the contractor's Contractor Manager (L3) and Artelia HSSE" : 'Artelia HSSE'}.`}
      </p>

      <section className="card mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="i-site">Site</label>
          <StationSelect id="i-site" value={stationId} onChange={setStationId} before={<option value="">{kind === 'ACCOMMODATION' ? 'Accommodation / camp (type below)' : 'Choose a site…'}</option>} />
        </div>
        <div>
          <label className="label" htmlFor="i-place">{kind === 'ACCOMMODATION' ? 'Accommodation / place' : 'Site location'} {!station && <span className="text-rust-500">*</span>}</label>
          <input id="i-place" className="input" value={place} onChange={(e) => setPlace(e.target.value)} placeholder={station?.name ?? (kind === 'ACCOMMODATION' ? 'e.g. Labour camp, Saham, North Al Batinah' : 'Site name and location')} />
        </div>
        <div>
          <label className="label" htmlFor="i-co">{kind === 'SITE' ? 'Main contractor' : kind === 'ASSET' ? 'Maintenance contractor' : 'Contractor (accommodation owner)'} <span className="text-rust-500">*</span></label>
          {myCo && currentUser?.role !== 'ADMIN' && currentUser?.role !== 'ARTELIA_MANAGER' && currentUser?.role !== 'ROM' ? (
            <input id="i-co" className="input" value={myCo} disabled />
          ) : (
            <CompanySelect id="i-co" value={company} onChange={setCompany} required />
          )}
        </div>
        <div>
          <label className="label" htmlFor="i-date">Inspection date</label>
          <input id="i-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        {kind === 'SITE' && (
          <>
            <div><label className="label" htmlFor="i-pm">Project Manager</label><input id="i-pm" className="input" value={pm} onChange={(e) => setPm(e.target.value)} /></div>
            <div><label className="label" htmlFor="i-sm">Site manager</label><input id="i-sm" className="input" value={siteManager} onChange={(e) => setSiteManager(e.target.value)} placeholder="Owner of the actions by default" /></div>
          </>
        )}
      </section>

      <div className="sticky top-0 z-10 mt-5 rounded-xl border border-petrol-100 bg-white/95 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-slate-600"><b className="app-number text-ink">{answered}</b> of {items.length} answered · <b className="text-rust-600">{notOk.length}</b> {answerLabel(kind, 'NOT_OK')}</span>
          <button type="button" onClick={() => restOk()} className="text-petrol-600 hover:underline">Mark all unanswered as {answerLabel(kind, 'OK')}</button>
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-petrol-50"><div className="h-1.5 rounded-full bg-petrol-500 transition-all" style={{ width: `${(answered / items.length) * 100}%` }} /></div>
      </div>

      <div className="mt-4 space-y-3">
        {sections.map((s, si) => {
          const done = s.items.filter((i) => answers[i.key]?.v).length;
          const bad = s.items.filter((i) => answers[i.key]?.v === 'NOT_OK').length;
          const isOpen = openSec === s.key;
          return (
            <section key={s.key} className={`card p-0 ${s.title === 'Worker welfare' ? 'ring-1 ring-petrol-200' : ''}`}>
              <button type="button" onClick={() => setOpenSec(isOpen ? '' : s.key)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
                <span className="font-semibold text-ink"><span className="mr-2 text-slate-400">{si + 1}</span>{s.title}</span>
                <span className="flex items-center gap-2 text-xs">
                  {bad > 0 && <span className="rounded-full bg-rust-50 px-2 py-0.5 font-semibold text-rust-600">{bad} {answerLabel(kind, 'NOT_OK')}</span>}
                  <span className={done === s.items.length ? 'text-leaf-700' : 'text-slate-400'}>{done}/{s.items.length}</span>
                  <ChevronDown size={16} className={`transition ${isOpen ? 'rotate-180' : ''}`} />
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-petrol-50 px-4 pb-4">
                  {s.note && <p className="mt-3 rounded-lg bg-petrol-50 p-2.5 text-[11px] leading-relaxed text-slate-600">{s.note}</p>}
                  <ul className="divide-y divide-petrol-50">
                    {s.items.map((i) => {
                      const a = answers[i.key] ?? {};
                      const p = (i as { priority?: Priority }).priority;
                      const missing = tried && (!a.v || (a.v === 'NOT_OK' && kind !== 'ASSET' && !a.comment?.trim()) || (kind === 'ASSET' && a.v === 'FAIR' && !a.year));
                      return (
                        <li key={i.key} className={`py-3 ${missing ? 'rounded-lg bg-rust-50/50 px-2' : ''}`}>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <p className="text-sm text-ink"><span className="app-number mr-1.5 text-xs text-slate-400">{i.n}</span>{i.text}
                              {p && <span title={PRIORITY_LABEL[p]} className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold ${p === 'A' ? 'bg-rust-50 text-rust-600' : 'bg-sand-50 text-sand-700'}`}>{p}</span>}
                            </p>
                            <div className="flex shrink-0 gap-1.5">
                              {ANSWERS_OF[kind].map((k) => {
                                const B = BTN[k];
                                return (
                                  <button type="button" key={k} onClick={() => set(i.key, { v: a.v === k ? undefined : k })} className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${a.v === k ? B.on : 'border-petrol-100 text-slate-500 hover:bg-petrol-50'}`}>
                                    <B.icon size={13} /> {answerLabel(kind, k)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          {a.v && (
                            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-start">
                              <input className="input py-1.5 text-sm" value={a.comment ?? ''} onChange={(e) => set(i.key, { comment: e.target.value })}
                                placeholder={kind === 'ASSET' ? 'Notes' : a.v === 'NOT_OK' ? 'What is wrong and what must be done? (required)' : 'Comment (optional)'} />
                              <PhotoPicker compact value={a.photos ?? []} onChange={(ph) => set(i.key, { photos: ph })} />
                            </div>
                          )}
                          {a.v === 'NOT_OK' && p && <p className="mt-1 text-[11px] text-rust-600">{PRIORITY_LABEL[p]}</p>}
                          {kind === 'ASSET' && a.v === 'FAIR' && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="text-slate-500">MYP year <span className="text-rust-500">*</span></span>
                              {[0, 1, 2, 3, 4].map((d) => String(thisYear + d)).map((y) => (
                                <button type="button" key={y} onClick={() => set(i.key, { year: y })} className={`rounded-md border px-2 py-0.5 font-semibold ${a.year === y ? 'border-sand-500 bg-sand-500 text-white' : 'border-petrol-100 text-slate-600'}`}>{y}</button>
                              ))}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-2 flex justify-between">
                    <button type="button" onClick={() => restOk(s.key)} className="text-xs text-petrol-600 hover:underline">Mark the rest of this section {answerLabel(kind, 'OK')}</button>
                    {si < sections.length - 1 && <button type="button" onClick={() => setOpenSec(sections[si + 1].key)} className="btn-secondary px-3 py-1 text-xs">Next section</button>}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="card mt-4">
        <label className="label" htmlFor="i-sum">Comments note (optional)</label>
        <textarea id="i-sum" className="input min-h-[80px]" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Overall observations, good practice seen, points discussed on site" />
      </section>

      {tried && !ready && (
        <p className="mt-4 rounded-lg bg-rust-50 p-3 text-sm text-rust-700">
          {!placeText ? 'Add the site or place. ' : ''}{!company.trim() ? 'Choose the contractor. ' : ''}
          {answered < items.length ? `${items.length - answered} item(s) not answered yet. ` : ''}
          {missingComment.length ? `${missingComment.length} ${answerLabel(kind, 'NOT_OK')} item(s) need a comment.` : ''}
          {missingYear.length ? ` ${missingYear.length} MYP item(s) need the plan year.` : ''}
        </p>
      )}
      <div className="mt-4 flex justify-end">
        <button onClick={submit} className="btn-primary"><CheckCircle2 size={16} /> Submit {kind === 'SITE' ? 'inspection' : kind === 'ASSET' ? 'survey' : 'audit'}{notOk.length ? ` · ${notOk.length} action${notOk.length === 1 ? '' : 's'}` : ''}</button>
      </div>
    </div>
  );
}

export default function NewInspectionPage() {
  return (
    <RoleGuard role={['ADMIN', 'ARTELIA_MANAGER', 'ROM', 'COMPANY_MANAGER', 'APPLICANT', 'TRAINEE', 'APPROVER', 'STATION']}>
      <Suspense fallback={null}><NewInspection /></Suspense>
    </RoleGuard>
  );
}
