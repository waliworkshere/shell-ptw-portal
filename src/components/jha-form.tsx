'use client';

/**
 * Job Hazard / Risk Assessment (Artelia AO-HSSE-JHA RA), filled in the app.
 * The same record prints on the client's 3-page form (see JhaRaForm in paper-forms.tsx).
 */
import { Plus, Trash2 } from 'lucide-react';
import type { JhaForm, JhaHazard, JhaStep, PtwFormDetails } from '@/lib/types';

/** PPE boxes on the form, in the order of the pictograms. */
export const JHA_PPE: { key: string; label: string }[] = [
  { key: 'mask', label: 'Dust mask / respirator' },
  { key: 'gloves', label: 'Safety gloves' },
  { key: 'goggles', label: 'Safety goggles' },
  { key: 'ears', label: 'Hearing protection' },
  { key: 'coverall', label: 'Coveralls' },
  { key: 'harness', label: 'Safety harness' },
  { key: 'faceshield', label: 'Face shield' },
  { key: 'fullface', label: 'Full-face respirator' },
];

/** "Will the work involve any of the activities below?" — if yes, a Shell permit is needed. */
export const JHA_ACTIVITIES = [
  'Hot Work in Hazardous Area',
  'Confined Space Entry',
  'Excavation >/= 1.2m',
  'Work on Flammable Gas Systems (CNG, LPG, LNG)',
  'Inerting or Gas Freeing of Tanks or Pits/Sumps Containing Flammable Liquids or Gases',
  'Live Electrical Work',
  'Asbestos Work',
  'Critical lifts by Cranes',
  'Activity Involving Explosive Blasting',
  'Work at Height',
  'Any other activity that requires a Permit as determined necessary by a Market Unit',
];

/** Shell permit activities (Appendix 5) that tick the matching JHA activity. */
const FROM_PTW: [RegExp, string][] = [
  [/hot work/i, JHA_ACTIVITIES[0]],
  [/confined/i, JHA_ACTIVITIES[1]],
  [/excavat/i, JHA_ACTIVITIES[2]],
  [/flammable gas/i, JHA_ACTIVITIES[3]],
  [/inerting|gas freeing/i, JHA_ACTIVITIES[4]],
  [/live electrical/i, JHA_ACTIVITIES[5]],
  [/asbestos/i, JHA_ACTIVITIES[6]],
  [/crane|critical lift/i, JHA_ACTIVITIES[7]],
  [/explosive|blasting/i, JHA_ACTIVITIES[8]],
  [/height/i, JHA_ACTIVITIES[9]],
];

export function jhaActivitiesFromPermit(f?: PtwFormDetails): string[] {
  const text = [...(f?.activities ?? []), f?.otherActivity ?? ''].join(' | ');
  return FROM_PTW.filter(([re]) => re.test(text)).map(([, a]) => a);
}

/** Risk rating bands from the form's matrix (R = F x S). */
export const RISK_BANDS = [
  { max: 4, label: 'Trivial – no further action', bg: '#00d000', fg: '#000' },
  { max: 8, label: 'Acceptable – no further preventative action', bg: '#ffff00', fg: '#000' },
  { max: 12, label: 'Substantial – control procedures', bg: '#ffc000', fg: '#000' },
  { max: 16, label: "Intolerable – don't start until risk level reduced", bg: '#ff0000', fg: '#fff' },
];
export const riskBand = (r?: number) => (r ? RISK_BANDS.find((b) => r <= b.max) : undefined);
export const rating = (f?: number, s?: number) => (f && s ? f * s : undefined);

export const FREQUENCY = ['Negligible', 'Unlikely', 'Likely', 'Probable'];
export const SEVERITY = ['No Effect', 'Minor Injuries', 'Major Injuries', 'Fatalities'];

const emptyHazard = (): JhaHazard => ({ hazard: '', control: '' });
const emptyStep = (): JhaStep => ({ task: '', who: '', hazards: [emptyHazard()] });

export function emptyJha(defaults: Partial<JhaForm> = {}): JhaForm {
  return { equipment: [], ppe: [], activities: [], steps: [emptyStep()], ...defaults };
}

const hazardDone = (h: JhaHazard) => !!h.hazard.trim() && !!h.control.trim() && !!h.f && !!h.s && !!h.f2 && !!h.s2;

/** Ready to submit: header filled and every step has a task with fully rated hazards. */
export function jhaComplete(j?: JhaForm) {
  if (!j) return false;
  if (!j.description?.trim()) return false;
  const steps = j.steps.filter((s) => s.task.trim() || s.hazards.some((h) => h.hazard.trim()));
  return steps.length > 0 && steps.every((s) => !!s.task.trim() && s.hazards.length > 0 && s.hazards.every(hazardDone));
}

/** What still needs filling in, in plain words. */
export function jhaMissing(j?: JhaForm): string[] {
  if (!j) return ['the JHA'];
  const out: string[] = [];
  if (!j.description?.trim()) out.push('description of work');
  const steps = j.steps.filter((s) => s.task.trim() || s.hazards.some((h) => h.hazard.trim()));
  if (!steps.length) out.push('at least one job step');
  steps.forEach((s, i) => {
    if (!s.task.trim()) out.push(`step ${i + 1}: job step / task`);
    s.hazards.forEach((h, k) => { if (!hazardDone(h)) out.push(`hazard ${i + 1}.${k + 1}: hazard, control and both risk ratings`); });
  });
  return out;
}

function Rate({ value, onChange, label }: { value?: number; onChange: (v: number | undefined) => void; label: string }) {
  return (
    <select aria-label={label} className="input w-[64px] px-2 py-1.5 text-sm" value={value ?? ''} onChange={(e) => onChange(e.target.value ? +e.target.value : undefined)}>
      <option value="">–</option>
      {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
    </select>
  );
}

export function RiskChip({ f, s }: { f?: number; s?: number }) {
  const r = rating(f, s);
  const b = riskBand(r);
  return (
    <span className="inline-flex h-8 min-w-[40px] items-center justify-center rounded-md border border-slate-200 px-2 text-sm font-bold" style={b ? { background: b.bg, color: b.fg, borderColor: b.bg } : undefined} title={b?.label}>
      {r ?? '–'}
    </span>
  );
}

/** The JHA / RA editor, laid out like the client's form. */
export function JhaEditor({ value, onChange }: { value: JhaForm; onChange: (v: JhaForm) => void }) {
  const v = value;
  const set = (patch: Partial<JhaForm>) => onChange({ ...v, ...patch });
  const setStep = (i: number, patch: Partial<JhaStep>) => set({ steps: v.steps.map((s, k) => (k === i ? { ...s, ...patch } : s)) });
  const setHazard = (i: number, h: number, patch: Partial<JhaHazard>) =>
    setStep(i, { hazards: v.steps[i].hazards.map((x, k) => (k === h ? { ...x, ...patch } : x)) });
  const toggle = (list: 'ppe' | 'activities', key: string) =>
    set({ [list]: v[list].includes(key) ? v[list].filter((x) => x !== key) : [...v[list], key] } as Partial<JhaForm>);
  const equipment = [...v.equipment, ...Array(Math.max(0, 6 - v.equipment.length)).fill('')].slice(0, Math.max(6, v.equipment.length + 1));

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {([['raNumber', 'RA number'], ['siteName', 'Site name'], ['contractor', 'Contractor'], ['date', 'Date']] as const).map(([k, l]) => (
          <label key={k} className="text-sm">
            <span className="label">{l}</span>
            <input type={k === 'date' ? 'date' : 'text'} className="input" value={(v[k] as string) ?? ''} onChange={(e) => set({ [k]: e.target.value })} />
          </label>
        ))}
        <label className="text-sm sm:col-span-2">
          <span className="label">Description of work *</span>
          <textarea rows={2} className="input" value={v.description ?? ''} onChange={(e) => set({ description: e.target.value })} />
        </label>
      </div>

      <div>
        <p className="label">Work equipment required</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {equipment.map((x, i) => (
            <input key={i} className="input" placeholder={`Equipment ${i + 1}`} value={x}
              onChange={(e) => {
                const next = [...equipment];
                next[i] = e.target.value;
                while (next.length && !next[next.length - 1].trim()) next.pop();
                set({ equipment: next });
              }} />
          ))}
        </div>
      </div>

      <div>
        <p className="label">PPE that applies to this task <span className="font-normal text-slate-400">(minimum PPE: safety shoes, helmet, hi-vis vest)</span></p>
        <div className="flex flex-wrap gap-2">
          {JHA_PPE.map((p) => (
            <label key={p.key} className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ring-1 ${v.ppe.includes(p.key) ? 'bg-petrol-50 ring-petrol-400' : 'ring-slate-200'}`}>
              <input type="checkbox" className="accent-petrol-500" checked={v.ppe.includes(p.key)} onChange={() => toggle('ppe', p.key)} /> {p.label}
            </label>
          ))}
        </div>
        <input className="input mt-2" placeholder="Any additional PPE required for the task" value={v.additionalPpe ?? ''} onChange={(e) => set({ additionalPpe: e.target.value })} />
      </div>

      <div>
        <p className="label">Will the work involve any of these activities? <span className="font-normal text-slate-400">(if yes, a Shell permit is required, issued on the day the task starts)</span></p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {JHA_ACTIVITIES.map((a) => (
            <label key={a} className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5 accent-petrol-500" checked={v.activities.includes(a)} onChange={() => toggle('activities', a)} /> {a}
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        <p className="mb-1 font-semibold text-ink">Risk rating: F x S = R</p>
        <p>Frequency: 1 Negligible · 2 Unlikely · 3 Likely · 4 Probable. Severity: 1 No effect · 2 Minor injuries · 3 Major injuries · 4 Fatalities.</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {RISK_BANDS.map((b, i) => (
            <span key={i} className="rounded px-2 py-0.5 font-medium" style={{ background: b.bg, color: b.fg }}>{[1, 5, 9, 13][i]}–{b.max} {b.label}</span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {v.steps.map((s, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-3">
            <div className="flex items-start gap-2">
              <span className="mt-6 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-petrol-500 text-xs font-bold text-white">{i + 1}</span>
              <div className="grid flex-1 gap-2 sm:grid-cols-[2fr_1fr]">
                <label className="text-sm"><span className="label">Job step / task *</span><input className="input" value={s.task} onChange={(e) => setStep(i, { task: e.target.value })} /></label>
                <label className="text-sm"><span className="label">Who may be at risk</span><input className="input" placeholder="e.g. Workers, public" value={s.who} onChange={(e) => setStep(i, { who: e.target.value })} /></label>
              </div>
              {v.steps.length > 1 && (
                <button type="button" className="mt-6 p-2 text-slate-400 hover:text-red-600" aria-label={`Remove step ${i + 1}`} onClick={() => set({ steps: v.steps.filter((_, k) => k !== i) })}><Trash2 size={16} /></button>
              )}
            </div>
            <div className="mt-3 space-y-3 sm:pl-9">
              {s.hazards.map((h, k) => (
                <div key={k} className="rounded-lg bg-slate-50 p-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Hazard {i + 1}.{k + 1}</span>
                    {s.hazards.length > 1 && <button type="button" className="p-1 text-slate-400 hover:text-red-600" aria-label="Remove hazard" onClick={() => setStep(i, { hazards: s.hazards.filter((_, z) => z !== k) })}><Trash2 size={14} /></button>}
                  </div>
                  <div className="mt-1 grid gap-2 lg:grid-cols-2">
                    <div>
                      <textarea rows={2} className="input" placeholder="Job step hazard *" value={h.hazard} onChange={(e) => setHazard(i, k, { hazard: e.target.value })} />
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="w-14">Before</span> F <Rate label="Frequency before" value={h.f} onChange={(n) => setHazard(i, k, { f: n })} />
                        S <Rate label="Severity before" value={h.s} onChange={(n) => setHazard(i, k, { s: n })} /> R <RiskChip f={h.f} s={h.s} />
                      </div>
                    </div>
                    <div>
                      <textarea rows={2} className="input" placeholder={`Job step control ${i + 1}.${k + 1}.1 *`} value={h.control} onChange={(e) => setHazard(i, k, { control: e.target.value })} />
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="w-14">After</span> F <Rate label="Frequency after" value={h.f2} onChange={(n) => setHazard(i, k, { f2: n })} />
                        S <Rate label="Severity after" value={h.s2} onChange={(n) => setHazard(i, k, { s2: n })} /> R <RiskChip f={h.f2} s={h.s2} />
                      </div>
                    </div>
                  </div>
                  {(rating(h.f2, h.s2) ?? 0) > 12 && <p className="mt-1.5 text-xs font-medium text-red-600">Still intolerable after controls — the work must not start until the risk is reduced.</p>}
                </div>
              ))}
              <button type="button" className="btn-secondary text-xs" onClick={() => setStep(i, { hazards: [...s.hazards, emptyHazard()] })}><Plus size={14} /> Add hazard</button>
            </div>
          </div>
        ))}
        <button type="button" className="btn-secondary text-sm" onClick={() => set({ steps: [...v.steps, emptyStep()] })}><Plus size={15} /> Add job step</button>
      </div>
    </div>
  );
}
