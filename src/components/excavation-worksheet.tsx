'use client';

import { CheckCircle2, Clock, Shovel, Undo2 } from 'lucide-react';
import { PhotoPicker, Thumb } from './photo-picker';
import type { Application, ExcavationWorksheet, PermitType, PtwFormDetails, User } from '@/lib/types';

/** Excavations deeper than this need the worksheet, approved by the PM and Artelia HSSE. */
export const EXCAVATION_LIMIT_M = 1.5;

type Field = { key: string; label: string; group: 'site' | 'exc' | 'supports'; yesNo?: boolean; optional?: boolean; date?: boolean; long?: boolean };

/** Rows of the client's Excavation Worksheet (Shell / Artelia), word for word. */
export const EXCAVATION_FIELDS: Field[] = [
  { key: 'siteName', label: 'Site name and number', group: 'site' },
  { key: 'siteAddress', label: 'Site address', group: 'site' },
  { key: 'startDate', label: 'Date excavation planned to take place', group: 'exc', date: true },
  { key: 'endDate', label: 'Date excavation planned to be finished', group: 'exc', date: true },
  { key: 'location', label: 'Location of excavation on the site (attach drawing)', group: 'exc' },
  { key: 'purpose', label: 'Purpose of excavation', group: 'exc' },
  { key: 'widthLength', label: 'Planned width and length', group: 'exc' },
  { key: 'hazards', label: 'What are the above ground hazards (e.g. overhead cables, canopy, machinery to be used, workers, boundaries, existing structures etc.)', group: 'exc', long: true },
  { key: 'designer', label: 'Who is the excavation designer', group: 'exc' },
  { key: 'designerCompetency', label: 'Competency of excavation designer (trained, experienced, skilled, appointed)', group: 'exc' },
  { key: 'soil', label: 'Soil profile', group: 'exc' },
  { key: 'type', label: 'Excavation type identified by designer (sloped sides / trench sheeting etc.)', group: 'exc' },
  { key: 'utilityDrawings', label: 'Utility etc. drawings obtained and excavation area of them', group: 'exc', yesNo: true },
  { key: 'visualCheck', label: 'Visual check on site for lines of pipes (e.g. non-metallic and without tracing wire)', group: 'exc', yesNo: true },
  { key: 'catScan', label: 'CAT scan carried out before excavation commences and rescanned to depth of 750 mm where anomalies are found', group: 'exc', yesNo: true },
  { key: 'methodStatement', label: 'Work method statement satisfactory', group: 'exc', yesNo: true },
  { key: 'machinery', label: 'Machinery to be used identified', group: 'exc', yesNo: true },
  { key: 'permitIssuer', label: 'Name of Permit Issuer', group: 'exc' },
  { key: 'entry', label: 'Can work be carried out without entry into excavation?', group: 'exc', yesNo: true },
  { key: 'supports', label: 'Excavation supports (if required)', group: 'supports' },
  { key: 'supportInstaller', label: 'Who is the excavation support installer', group: 'supports', optional: true },
  { key: 'supportCompetency', label: 'Competency of excavation support installer (trained, experienced, skilled, appointed)', group: 'supports', optional: true },
];

const GROUPS: Record<Field['group'], string> = { site: 'The site', exc: 'The excavation', supports: 'Excavation supports' };

/** Does this permit cover excavation work? */
export function isExcavationWork(f?: PtwFormDetails, pt?: Pick<PermitType, 'name'>) {
  return !!f?.activities?.some((a) => /excavat/i.test(a)) || !!f?.startWorkChecks?.includes('EXCAVATION') || (!!pt && /excavat/i.test(pt.name));
}

const supportsNeeded = (w: ExcavationWorksheet) => {
  const v = (w.fields.supports?.value ?? '').trim().toLowerCase();
  return !!v && !/^(not required|none|n\/?a|no)$/.test(v);
};

export function excavationComplete(w?: ExcavationWorksheet) {
  if (!w) return false;
  if (!(w.depthM > 0)) return false;
  if (!w.required) return true;
  return EXCAVATION_FIELDS.every((f) => (f.optional && !supportsNeeded(w)) || !!w.fields[f.key]?.value?.trim());
}

/** Both approvals in place (or not needed). */
export const excavationCleared = (a: Pick<Application, 'excavation'>) =>
  !a.excavation?.required || (a.excavation.pmApproval?.decision === 'APPROVED' && a.excavation.hsseApproval?.decision === 'APPROVED');

export const excavationPending = (a: Pick<Application, 'excavation'>) => !!a.excavation?.required && !excavationCleared(a);

/** PM / ROM of the site (or any PM / ROM when the site has none) — the Project Manager approval. */
export function isSitePm(u: User | null | undefined, stationId: string, users: User[]) {
  if (!u || u.role !== 'ROM') return false;
  const owners = users.filter((x) => x.role === 'ROM' && x.stationIds?.includes(stationId));
  return owners.length ? owners.some((x) => x.id === u.id) : true;
}

/** Filled by the Permit Holder while requesting the permit. */
export function ExcavationWorksheetForm({ value, onChange, defaults }: { value: ExcavationWorksheet | undefined; onChange: (w: ExcavationWorksheet) => void; defaults?: Record<string, string> }) {
  const w: ExcavationWorksheet = value ?? { depthM: 0, required: false, fields: {} };
  const setDepth = (d: string) => {
    const depthM = Number(d.replace(',', '.')) || 0;
    const fields = { ...w.fields };
    if (depthM > EXCAVATION_LIMIT_M) for (const [k, v] of Object.entries(defaults ?? {})) if (!fields[k]?.value) fields[k] = { ...fields[k], value: v };
    onChange({ ...w, depthM, required: depthM > EXCAVATION_LIMIT_M, fields });
  };
  const setField = (k: string, patch: { value?: string; comment?: string }) => onChange({ ...w, fields: { ...w.fields, [k]: { ...w.fields[k], ...patch } } });
  return (
    <section className="rounded-2xl border border-sand-200 bg-sand-50/40 p-4">
      <p className="flex items-center gap-2 font-semibold text-ink"><Shovel size={17} /> Excavation</p>
      <div className="mt-3 max-w-xs">
        <label className="label" htmlFor="exc-depth">Planned depth (metres) <span className="text-rust-500">*</span></label>
        <input id="exc-depth" inputMode="decimal" className="input app-number" defaultValue={w.depthM || ''} onChange={(e) => setDepth(e.target.value)} placeholder="e.g. 3" />
      </div>
      {w.depthM > 0 && !w.required && <p className="mt-2 text-xs text-slate-500">Up to {EXCAVATION_LIMIT_M} m: no excavation worksheet needed.</p>}
      {w.required && (
        <>
          <p className="mt-3 rounded-lg bg-sand-100/70 p-2.5 text-xs text-sand-800">
            Deeper than {EXCAVATION_LIMIT_M} m: the Excavation Worksheet is mandatory. The permit can only be issued after the <b>Project Manager</b> and <b>Artelia HSSE</b> approve it.
          </p>
          {(['site', 'exc', 'supports'] as const).map((g) => (
            <div key={g} className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-petrol-600">{GROUPS[g]}</p>
              <div className="mt-2 space-y-3">
                {EXCAVATION_FIELDS.filter((f) => f.group === g).map((f) => {
                  const cur = w.fields[f.key] ?? {};
                  return (
                    <div key={f.key} className="grid gap-2 sm:grid-cols-[1.2fr_1fr]">
                      <div>
                        <label className="text-xs font-medium text-slate-700" htmlFor={`exc-${f.key}`}>{f.label}{!f.optional && <span className="text-rust-500"> *</span>}</label>
                        {f.yesNo ? (
                          <div className="mt-1 flex gap-1.5">
                            {['Yes', 'No'].map((o) => (
                              <button type="button" key={o} onClick={() => setField(f.key, { value: o })} className={`rounded-lg border px-3 py-1 text-xs font-semibold ${cur.value === o ? 'border-petrol-500 bg-petrol-500 text-white' : 'border-petrol-100 bg-white text-slate-600'}`}>{o}</button>
                            ))}
                          </div>
                        ) : f.long ? (
                          <textarea id={`exc-${f.key}`} className="input mt-1 min-h-[60px] text-sm" value={cur.value ?? ''} onChange={(e) => setField(f.key, { value: e.target.value })} />
                        ) : (
                          <input id={`exc-${f.key}`} type={f.date ? 'date' : 'text'} className="input mt-1 text-sm" value={cur.value ?? ''} onChange={(e) => setField(f.key, { value: e.target.value })}
                            placeholder={f.key === 'supports' ? 'e.g. Not required / trench sheets / drag box' : undefined} />
                        )}
                      </div>
                      <div>
                        <span className="text-xs text-slate-400">Comments</span>
                        <input className="input mt-1 text-sm" value={cur.comment ?? ''} onChange={(e) => setField(f.key, { comment: e.target.value })} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mt-4">
            <span className="text-xs font-medium text-slate-700">Excavation drawing (recommended)</span>
            <div className="mt-1"><PhotoPicker value={w.drawing ?? []} onChange={(d) => onChange({ ...w, drawing: d })} /></div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            For small excavations, such as for oil interceptors, interlocking trench sheets with appropriate supports or a ‘drag box’ as defined by a competent person may be used without requiring a soil analysis — give the details above.
          </p>
        </>
      )}
    </section>
  );
}

/** Read-only worksheet with the PM / Artelia HSSE approvals, shown on the permit. */
export function ExcavationWorksheetView({ a, canPm, canHsse, onDecide }: {
  a: Application;
  canPm: boolean;
  canHsse: boolean;
  onDecide: (who: 'PM' | 'HSSE', decision: 'APPROVED' | 'RETURNED', note: string) => void;
}) {
  const w = a.excavation;
  if (!w) return null;
  const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const Step = ({ who, label, s, can }: { who: 'PM' | 'HSSE'; label: string; s: ExcavationWorksheet['pmApproval']; can: boolean }) => (
    <div className={`rounded-xl border p-3 ${s?.decision === 'APPROVED' ? 'border-leaf-200 bg-leaf-50/50' : s?.decision === 'RETURNED' ? 'border-rust-200 bg-rust-50/40' : 'border-sand-200 bg-sand-50/40'}`}>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        {s?.decision === 'APPROVED' ? <CheckCircle2 size={15} className="text-leaf-600" /> : s?.decision === 'RETURNED' ? <Undo2 size={15} className="text-rust-500" /> : <Clock size={15} className="text-sand-600" />}
        {label}
      </p>
      <p className="mt-0.5 text-xs text-slate-600">{s ? `${s.decision === 'APPROVED' ? 'Approved' : 'Returned'} by ${s.by} · ${fmt(s.at)}${s.note ? ` — “${s.note}”` : ''}` : 'Waiting for approval'}</p>
      {can && w.required && s?.decision !== 'APPROVED' && (
        <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); }}>
          <input name="note" className="input flex-1 py-1.5 text-xs" placeholder="Comment (required to return)" id={`exc-note-${who}`} />
          <button type="button" className="btn-secondary px-3 py-1 text-xs" onClick={() => { const n = (document.getElementById(`exc-note-${who}`) as HTMLInputElement).value.trim(); if (n) onDecide(who, 'RETURNED', n); }}><Undo2 size={13} /> Return</button>
          <button type="button" className="btn-primary px-3 py-1 text-xs" onClick={() => onDecide(who, 'APPROVED', (document.getElementById(`exc-note-${who}`) as HTMLInputElement).value.trim())}><CheckCircle2 size={13} /> Approve</button>
        </form>
      )}
    </div>
  );
  return (
    <section className="card">
      <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink"><Shovel size={17} /> Excavation worksheet · {w.depthM} m deep</h2>
      {!w.required ? (
        <p className="mt-2 text-sm text-slate-500">Up to {EXCAVATION_LIMIT_M} m: no worksheet or extra approvals needed.</p>
      ) : (
        <>
          <p className="mt-1 text-xs text-slate-500">Mandatory for excavations deeper than {EXCAVATION_LIMIT_M} m. The permit is issued only after both approvals.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Step who="PM" label="Project Manager" s={w.pmApproval} can={canPm} />
            <Step who="HSSE" label="Artelia HSSE (Country Lead / QHSSE)" s={w.hsseApproval} can={canHsse} />
          </div>
          <dl className="mt-4 divide-y divide-petrol-50 text-sm">
            {EXCAVATION_FIELDS.filter((f) => w.fields[f.key]?.value || w.fields[f.key]?.comment).map((f) => (
              <div key={f.key} className="grid gap-1 py-2 sm:grid-cols-[1.3fr_1fr]">
                <dt className="text-slate-500">{f.label}</dt>
                <dd className="text-ink">{w.fields[f.key]?.value}{w.fields[f.key]?.comment && <span className="block text-xs text-slate-500">{w.fields[f.key]?.comment}</span>}</dd>
              </div>
            ))}
          </dl>
          {!!w.drawing?.length && <div className="mt-3 flex gap-2">{w.drawing.map((d, i) => <Thumb key={i} doc={d} />)}</div>}
        </>
      )}
    </section>
  );
}
