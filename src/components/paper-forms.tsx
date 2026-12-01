'use client';

/**
 * Archived permits shown as the physical forms: the Shell Retail Permit to Work (Appendix 5) and the
 * Work Clearance Form (Appendix 4, Version 5.1), drawn on A4 like the paper and filled from the record.
 * Handwritten fields appear in blue "ink"; signatures are the electronic sign-offs with their time stamps.
 */
import type { ReactNode } from 'react';
import {
  Anchor, Car, CheckSquare, ClipboardCheck, Container, Crosshair, Flame, Footprints, HardHat, PlugZap, Shirt, ShieldOff, Square, ArrowUpFromLine,
  Ear, Glasses, Hand, ScanFace, Shield, Wind,
} from 'lucide-react';
import type { Application, FuelStation, JhaForm, PermitType, Signoff } from '@/lib/types';
import { PTW_ACTIVITIES } from './ptw-details';
import { FREQUENCY, JHA_ACTIVITIES, JHA_PPE, RISK_BANDS, SEVERITY, jhaActivitiesFromPermit, rating, riskBand } from './jha-form';

const ink = 'text-[#1d3fa8]';
const d2 = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'Asia/Muscat' }).replace(/\//g, '-') : '');
const t2 = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Muscat' }).replace(':', '.') : '');

export function Paper({ children, footer }: { children: ReactNode; footer?: string }) {
  return (
    <div className="paper mx-auto mb-8 overflow-hidden bg-white text-black shadow-[0_2px_18px_rgba(0,0,0,0.12)] print:mb-0 print:shadow-none" style={{ width: '210mm', height: '297mm', padding: '8mm 10mm', fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <div className="border border-black p-[4mm]" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="flex-1">{children}</div>
        {footer && <p className="mt-2 text-right text-[10px] font-semibold">{footer}</p>}
      </div>
    </div>
  );
}

const Box = ({ on }: { on: boolean }) => (on ? <CheckSquare size={13} className={`inline ${ink}`} /> : <Square size={13} className="inline" />);
const Line = ({ label, value, className = '' }: { label: string; value?: ReactNode; className?: string }) => (
  <div className={`flex items-end gap-1 text-[11.5px] ${className}`}>
    <span className="shrink-0">{label}</span>
    <span className={`min-h-[16px] flex-1 border-b border-dotted border-black px-1 leading-tight ${ink}`}>{value}</span>
  </div>
);
const Bar = ({ children }: { children: ReactNode }) => <div className="bg-[#58595b] px-2 py-0.5 text-[12px] font-bold text-white">{children}</div>;
const Sig = ({ s }: { s?: Signoff }) => (s ? <span className={`${ink} italic`} style={{ fontFamily: "'Segoe Script','Brush Script MT','Lucida Handwriting',cursive" }}>{s.by}</span> : null);

function ShellHeader({ title }: { title: string }) {
  return (
    <div className="mb-3 flex items-center gap-4">
      <img src="/brand/shell.png" alt="Shell" className="h-12 w-12 object-contain" />
      <h1 className="text-[17px] font-extrabold tracking-tight text-[#3a3a3a]">{title}</h1>
    </div>
  );
}

/** Life-Saving Rules on the WCF, with the activities that trigger each. */
const LSR: { key: string; label: string; icon: typeof Flame; match: RegExp }[] = [
  { key: 'bypass', label: 'Bypassing Safety Controls', icon: ShieldOff, match: /$^/ },
  { key: 'confined', label: 'Confined Space', icon: Container, match: /confined/i },
  { key: 'driving', label: 'Driving', icon: Car, match: /driv|vehicle/i },
  { key: 'lof', label: 'Line of Fire', icon: Crosshair, match: /excavat|lift|vehicle|demolit|line of fire/i },
  { key: 'energy', label: 'Energy Isolation', icon: PlugZap, match: /electr|isolat|energ|loto/i },
  { key: 'hot', label: 'Hot Work', icon: Flame, match: /hot/i },
  { key: 'lifting', label: 'Safe Mechanical Lifting', icon: Anchor, match: /lift|rigging|crane/i },
  { key: 'auth', label: 'Work Authorisation', icon: ClipboardCheck, match: /./ },
  { key: 'height', label: 'Working at Height', icon: ArrowUpFromLine, match: /height|scaffold|ladder|roof|canopy/i },
];

const SEVEN_STEPS: [string, string][] = [
  ['PLAN', 'Plan established and risks addressed; roles clear & failing safely by design. Review debriefs / incidents'],
  ['COMMUNICATION', 'Tool Box Talk – Ask open Qs, understand personal & process risks. Communication lines clear'],
  ['CHECK EQUIPMENT', 'Certified / Tested / Rated fit for purpose / Calibrated. No damage / not home-made'],
  ['PREPARE AREA', 'Flat & level / Housekeeping. Exclusion zones; check above and below'],
  ['CONTROL ENERGY', 'Isolate (LOTO & Test). Line of fire / DROPS / Hands free. Escape route tested'],
  ['FINAL CHECK', 'Start Work Checks verified. How to fail safely when it goes wrong. Emergency response practised'],
  ['START WORK', 'Adhere to Life-Saving Rules. Follow process safety fundamentals. Pause when things change'],
];

/** Appendix 4 – Work Clearance Form (Version 5.1), filled from the record. */
export function WorkClearanceForm({ a, station }: { a: Application; station?: FuelStation }) {
  const f = a.ptwForm ?? {};
  const acts = [...(f.activities ?? []), f.otherActivity ?? '', ...(f.startWorkChecks ?? []), f.workToBeDone ?? ''].join(' | ');
  const started = !!a.siteAck;
  const hazards = (f.additionalHazards ?? '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const rows = [...(a.jhaDocument || f.jhaRef || a.jha ? [['Refer to JHA', f.jhaRef ? `JHA ${f.jhaRef}` : '', '']] : []), ...hazards.map((h) => { const [hz, ...rest] = h.split(/\s[-–:]\s/); return [hz, rest.join(' – '), '']; })];
  while (rows.length < 5) rows.push(['', '', '']);
  const holderSign: Signoff | undefined = a.submittedAt ? { by: a.applicantName, at: a.submittedAt } : undefined;
  const closeHolder: Signoff | undefined = a.closedAt ? { by: a.closedBy ?? a.applicantName, at: a.closedAt } : undefined;
  const SignRow = ({ s, name }: { s?: Signoff; name?: string }) => (
    <div className="grid grid-cols-[1.25fr_1.25fr_0.8fr_0.8fr] border-t border-black text-[11px]">
      <span className="border-r border-black px-1 py-0.5">NAME: <b className={ink}>{name ?? s?.by ?? ''}</b></span>
      <span className="border-r border-black px-1 py-0.5">SIGNATURE: <Sig s={s} /></span>
      <span className="border-r border-black px-1 py-0.5">TIME: <b className={ink}>{t2(s?.at)}</b></span>
      <span className="px-1 py-0.5">DATE: <b className={ink}>{d2(s?.at)}</b></span>
    </div>
  );
  return (
    <Paper>
      <ShellHeader title="RETAIL PERMIT TO WORK SYSTEM - WORK CLEARANCE FORM" />
      <div className="grid grid-cols-[1.45fr_0.75fr_1.35fr] border border-black">
        <div className="border-r border-black">
          <div className="border-b border-black bg-[#e6e6e6] px-1.5 py-0.5 text-[12px] font-bold">General Information</div>
          <div className="space-y-1 p-1.5">
            <Line label="Date:" value={d2(a.submittedAt ?? a.createdAt)} />
            <Line label="Person undertaking work:" value={a.applicantName} />
            <Line label="Job / Work Order No.:" value={f.workOrderNo} />
            <Line label="Company:" value={a.applicantCompany} />
            <Line label="Site Address:" value={station ? `${station.name}${station.location ? `, ${station.location}` : ''}` : ''} />
            <p className="text-[9.5px] font-bold leading-tight">Minimum level of PPE to be worn / used at all times. Tick for confirmation</p>
            <div className="flex items-center gap-3 pt-0.5">
              {[HardHat, Footprints, Shirt].map((I, k) => (
                <span key={k} className="flex items-center gap-1"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white"><I size={15} /></span><Box on={!!a.submittedAt} /></span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-r border-black">
          <div className="border-b border-black px-1 py-0.5 text-center text-[10px] leading-tight">Tick the applicable Life Saving Rules for this activity</div>
          <div className="grid grid-cols-3 gap-x-0.5 gap-y-1 p-1">
            {LSR.map((r) => {
              const on = r.match.test(acts);
              return (
                <div key={r.key} className="relative flex flex-col items-center">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white"><r.icon size={16} /></span>
                  {on && <span className={`absolute -top-0.5 right-0.5 text-[15px] font-bold leading-none ${ink}`}>✓</span>}
                  <span className="mt-0.5 text-center text-[6.5px] leading-[7px]">{r.label}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <div className="border-b border-black px-1 py-0.5 text-center text-[10px] font-bold leading-tight">Conduct 7 Steps conversation Before you starting the work, after Lunch and Work scope changes</div>
          <div className="p-1">
            <p className="text-center text-[9px] font-bold">STEP 7 SAFE WORK PROCESS <span className="font-normal">STARTING WORK IS NOT STEP #1</span></p>
            <table className="w-full border-collapse text-[7px] leading-[8px]">
              <tbody>
                {SEVEN_STEPS.map(([k, v], i) => (
                  <tr key={k}>
                    <td className="w-3 border border-black text-center"><span className={ink}>{started ? i + 1 : ''}</span></td>
                    <td className="w-[52px] border border-black px-0.5 text-center font-bold">{k}</td>
                    <td className="border border-black px-0.5 text-center">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-center text-[7px]">AFTER ACTION REVIEW · Highlights · improvement areas · interventions · action</p>
          </div>
        </div>
      </div>

      <div className="mt-2 border border-black p-1.5">
        <Line label="Work to be done:" value={f.workToBeDone} />
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 text-[11.5px]">
          <span><b>HIGH RISK ACTIVITY</b> (PERMIT + Job Hazard Analysis) <Box on={a.riskLevel === 'HIGH'} /></span>
          <span><b>MEDIUM RISK ACTIVITY</b> (Job Hazard Analysis) <Box on={a.riskLevel === 'MEDIUM'} /></span>
          <span><b>OTHER</b> <Box on={!a.riskLevel || a.riskLevel === 'LOW'} /></span>
        </div>
        <p className="text-[11.5px] font-bold">Consult “Appendix 2 - Retail Permit to work - Activity Table” or your supervisor for more information</p>
        <div className="mt-1 grid grid-cols-[1.2fr_1.2fr_0.8fr] gap-2">
          <Line label="Permit No.:" value={a.permitNumber} />
          <Line label="JHA Reference No.:" value={f.jhaRef} />
          <Line label="JHA Review No.:" value={f.jhaRef ? '00' : ''} />
        </div>
      </div>

      <div className="mt-2 border border-black">
        <Bar>Hazards and Controls</Bar>
        <div className="p-1.5">
          <Line label="Tools / equipment to be used (e.g hand tools, mechanical tools, plant etc):" value={f.tools} />
          <p className="mt-1.5 text-[11px]">Hazards (e.g moving vehicles, electrocution etc.) and Controls ( e.g guardrails, barricading, lockout/tagout, etc).</p>
          <p className="text-[8.5px] italic leading-tight">Note: For Medium or High Risk activity refer to the JHA for further details. The Predetermined JHA must be reviewed for the work that will occur EACH DAY that the permit is open. The Permit Holder must ensure that any changes have been Risk Assessed and the Permit and/or associated JHA is updated to reflect changing conditions.</p>
          <table className="mt-1 w-full border-collapse text-[11px]">
            <thead><tr>{['Hazards', 'Controls', 'Comments'].map((h) => <th key={h} className="border border-black py-0.5 font-bold">{h}</th>)}</tr></thead>
            <tbody>{rows.slice(0, 8).map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className={`h-[15px] border border-black px-1 ${ink}`}>{c}</td>)}</tr>)}</tbody>
          </table>
          <Line className="mt-1.5" label="Personal Protective Equipment (PPE) appropriate to the task:" value={f.ppe} />
          <Line className="mt-1" label="Fire extinguisher(s) located at:" value={f.fireExtinguisherAt} />
        </div>
        <p className="border-t border-black text-center text-[11px]">Remember to carry out the <b>Last Minute Risk Assessment</b> before and during any task</p>
      </div>

      <div className="mt-2 border border-black text-[11px]">
        <div className="px-1 py-0.5"><b>ACKNOWLEDGMENT OF WORK - CONTRACTOR</b><br />The contractor acknowledges that the job will be performed in line with the precautions listed above, that all proposed work has been discussed with the Site Representative, and that the Site Representative will be informed of any incidents</div>
        <div className="border-t border-black px-1 py-0.5 font-bold">Contractor Site Supervisor certify that the work crew have a valid safety Passport and can perform work at a shell Retail location</div>
        <SignRow s={holderSign} />
        <div className="border-t border-black px-1 py-0.5"><b>ACKNOWLEDGMENT OF WORK CREW -</b> The work crew acknowledges that they understand and will comply with the precautions listed above (not required for medium and high risk activities).</div>
        <div className="border-t border-black px-1 py-0.5">SIGNATURE: <span className={ink}>{a.riskLevel === 'LOW' && holderSign ? a.applicantName : ''}</span></div>
        <div className="border-t border-black px-1 py-0.5"><b>ACKNOWLEDGMENT OF WORK - SITE REPRESENTATIVE</b><br />The Site Representative witnesses the Contractor’s signature and agrees to inform the Contractor to any change in site conditions such as tanker delivery or delivery of good goods.</div>
        <SignRow s={a.siteAck} name={a.siteAck?.by ?? f.siteRepresentative} />
        <div className="border-t border-black px-1 py-0.5"><b>WORK CLEARANCE CLOSE OUT - CONTRACTOR</b><br />The contractor acknowledges that the job has been completed / suspended and the site has been left in a safe and satisfactory condition.</div>
        <SignRow s={closeHolder} />
        <div className="border-t border-black px-1 py-0.5"><b>WORK CLEARANCE CLOSE OUT - SITE REPRESENTATIVE</b><br />The Site Representative acknowledges that the job has been completed / suspended</div>
        <SignRow s={a.siteCloseAck} />
      </div>
    </Paper>
  );
}

/** Appendix 5 – Permit to Work, in the same Shell paper style, filled from the record. */
export function PermitToWorkForm({ a, station, permitType, issuer }: { a: Application; station?: FuelStation; permitType?: PermitType; issuer?: string }) {
  const f = a.ptwForm ?? {};
  const issued: Signoff | undefined = a.approvedAt ? { by: issuer ?? 'Permit Issuer', at: a.approvedAt } : undefined;
  const holder: Signoff | undefined = a.submittedAt ? { by: a.applicantName, at: a.submittedAt } : undefined;
  const closeHolder: Signoff | undefined = a.closedAt ? { by: a.closedBy ?? a.applicantName, at: a.closedAt } : undefined;
  const isolations = f.isolations ?? [];
  const isoRows: (typeof isolations[number] | null)[] = [...isolations, ...Array(Math.max(0, 4 - isolations.length)).fill(null)];
  const SignCell = ({ title, s }: { title: string; s?: Signoff }) => (
    <div className="border-t border-black text-[11px]">
      <div className="px-1 py-0.5 font-bold">{title}</div>
      <div className="grid grid-cols-[1.3fr_1.3fr_0.7fr_0.7fr] border-t border-black">
        <span className="border-r border-black px-1 py-0.5">NAME: <b className={ink}>{s?.by ?? ''}</b></span>
        <span className="border-r border-black px-1 py-0.5">SIGNATURE: <Sig s={s} /></span>
        <span className="border-r border-black px-1 py-0.5">TIME: <b className={ink}>{t2(s?.at)}</b></span>
        <span className="px-1 py-0.5">DATE: <b className={ink}>{d2(s?.at)}</b></span>
      </div>
    </div>
  );
  return (
    <Paper>
      <ShellHeader title="RETAIL PERMIT TO WORK SYSTEM - PERMIT TO WORK" />
      <div className="border border-black">
        <Bar>Permit Details</Bar>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 p-1.5">
          <Line label="Permit No.:" value={a.permitNumber} />
          <Line label="Request No.:" value={a.applicationNumber} />
          <Line label="Permit type:" value={permitType?.name} />
          <Line label="Risk level:" value={a.riskLevel} />
          <Line label="Site:" value={station ? `${station.name} (${station.code})` : ''} />
          <Line label="Job / Work Order No.:" value={f.workOrderNo} />
          <Line label="Permit Holder:" value={a.applicantName} />
          <Line label="Company:" value={a.applicantCompany} />
          <Line label="Holder phone:" value={f.holderPhone} />
          <Line label="Site Representative:" value={`${f.siteRepresentative ?? ''}${f.sitePhone ? ` · ${f.sitePhone}` : ''}`} />
          <Line label="Valid from:" value={`${f.validFrom ?? ''} ${f.timeFrom ?? ''}`} />
          <Line label="Valid to:" value={`${f.validTo ?? ''} ${f.timeTo ?? ''}`} />
        </div>
        <div className="px-1.5 pb-1.5"><Line label="Work to be done:" value={f.workToBeDone} /></div>
      </div>

      <div className="mt-2 border border-black">
        <Bar>Activity (tick all that apply)</Bar>
        <div className="grid grid-cols-3 gap-x-3 gap-y-0.5 p-1.5 text-[10.5px]">
          {PTW_ACTIVITIES.map((x) => <span key={x}><Box on={!!f.activities?.includes(x)} /> {x}</span>)}
          <span className="col-span-3"><Line label="Other:" value={f.otherActivity} /></span>
        </div>
      </div>

      <div className="mt-2 border border-black">
        <Bar>Isolations (Lock Out / Tag Out)</Bar>
        <table className="w-full border-collapse text-[10.5px]">
          <thead><tr>{['Equipment / system', 'Type', 'Isolation established by', 'Date / time', 'Isolation withdrawn by', 'Date / time'].map((h) => <th key={h} className="border border-black px-1 py-0.5 font-bold">{h}</th>)}</tr></thead>
          <tbody>
            {isoRows.map((x, i) => (
              <tr key={i}>
                {[x?.equipment, x?.kind, x?.establishedBy, x?.establishedAt ? `${d2(x.establishedAt)} ${t2(x.establishedAt)}` : '', x?.withdrawnBy, x?.withdrawnAt ? `${d2(x.withdrawnAt)} ${t2(x.withdrawnAt)}` : ''].map((c, k) => (
                  <td key={k} className={`h-[17px] border border-black px-1 ${ink}`}>{c ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-1.5"><Line label="Re-commissioning:" value={f.recommissioning} /></div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <div className="border border-black">
          <Bar>Emergency Information</Bar>
          <div className="space-y-1 p-1.5">
            <Line label="Nearest medical facility:" value={f.nearestMedical} />
            <Line label="Emergency meeting point:" value={f.meetingPoint} />
            <Line label="Fire:" value={f.phoneFire} />
            <Line label="Police:" value={f.phonePolice} />
            <Line label="Ambulance:" value={f.phoneAmbulance} />
          </div>
        </div>
        <div className="border border-black">
          <Bar>Attached Documents</Bar>
          <div className="space-y-0.5 p-1.5 text-[10.5px]">
            <p><Box on={!!a.wcfDocument || !!a.ptwForm} /> Work Clearance Form (WCF)</p>
            <p><Box on={!!a.jhaDocument || !!f.jhaRef || !!a.jha} /> Job Hazard Analysis (JHA) {f.jhaRef && <span className={ink}>· {f.jhaRef}</span>}</p>
            {(f.attachments ?? []).map((x) => <p key={x}><Box on /> {x}</p>)}
            {!!f.startWorkChecks?.length && <p><Box on /> Start Work Checks: <span className={ink}>{f.startWorkChecks.join(', ')}</span></p>}
            {a.excavation?.required && <p><Box on /> Excavation Worksheet ({a.excavation.depthM} m)</p>}
          </div>
        </div>
      </div>

      <div className="mt-2 border border-black p-1.5">
        <Line label="Additional hazards / special precautions:" value={f.additionalHazards} />
        <Line className="mt-1" label="Tools / equipment:" value={f.tools} />
        <Line className="mt-1" label="PPE:" value={f.ppe} />
      </div>

      <div className="mt-2 border border-black">
        <Bar>Authorisation and Close-out</Bar>
        <SignCell title="PERMIT ISSUER – authorises the work to proceed under the conditions of this permit" s={issued} />
        <SignCell title="PERMIT HOLDER – accepts the permit and its conditions, and will brief the work crew" s={holder} />
        <SignCell title="SITE REPRESENTATIVE – work may start at the site" s={a.siteAck} />
        <SignCell title="CLOSE OUT – PERMIT HOLDER: work completed / suspended, site left safe" s={closeHolder} />
        <SignCell title="CLOSE OUT – SITE REPRESENTATIVE" s={a.siteCloseAck} />
        <SignCell title="CLOSE OUT – PERMIT ISSUER" s={a.issuerCloseOut} />
      </div>
    </Paper>
  );
}


/* ---------------- Job Hazard / Risk Assessment (AO-HSSE-JHA RA), 3 landscape pages ---------------- */

/** A landscape A4 sheet without the outer frame (the JHA form has none), with the form's page footer. */
function LandPaper({ children, page, pages, code = true }: { children: ReactNode; page: number; pages: number; code?: boolean }) {
  return (
    <div className="paper land mx-auto mb-8 overflow-hidden bg-white text-black shadow-[0_2px_18px_rgba(0,0,0,0.12)] print:mb-0 print:shadow-none" style={{ width: '297mm', height: '210mm', padding: '9mm 12mm 7mm', fontFamily: 'Arial, Helvetica, sans-serif', display: 'flex', flexDirection: 'column' }}>
      <div className="flex-1">{children}</div>
      <div className="mt-1 flex items-end justify-between text-[10px]">
        <span>{code ? 'AO-HSSE-JHA RA' : ''}</span>
        <span>Page {page} of {pages}</span>
      </div>
    </div>
  );
}

const PPE_ICON: Record<string, typeof Wind> = { mask: Wind, gloves: Hand, goggles: Glasses, ears: Ear, coverall: Shirt, harness: ArrowUpFromLine, faceshield: Shield, fullface: ScanFace };
const Pict = ({ I, size = 30 }: { I: typeof Wind; size?: number }) => (
  <span className="inline-flex items-center justify-center rounded-full bg-[#1f5aa6] text-white" style={{ width: size, height: size }}><I size={size * 0.55} /></span>
);
const Cell = ({ children, className = '' }: { children?: ReactNode; className?: string }) => <td className={`border border-black px-1 py-0.5 align-top ${className}`}>{children}</td>;
const RCell = ({ f, s }: { f?: number; s?: number }) => {
  const r = rating(f, s);
  const b = riskBand(r);
  return <td className="border border-black text-center align-top font-bold" style={b ? { background: b.bg, color: b.fg } : undefined}>{r ?? ''}</td>;
};
const Num = ({ children }: { children?: ReactNode }) => <td className={`border border-black px-0.5 align-top text-[9px] ${ink}`} style={{ fontFamily: 'Times New Roman, serif' }}>{children}</td>;

/** The JHA record for printing: the one filled in the app, or the permit's details on an otherwise blank form. */
export function jhaFor(a: Application, station?: FuelStation): JhaForm {
  const f = a.ptwForm ?? {};
  const base: JhaForm = {
    raNumber: f.jhaRef ?? '',
    contractor: a.applicantCompany ?? '',
    siteName: station ? `${station.name}${station.code ? ` (${station.code})` : ''}` : '',
    date: (a.submittedAt ?? a.createdAt).slice(0, 10),
    description: f.workToBeDone ?? '',
    equipment: (f.tools ?? '').split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean),
    ppe: [],
    activities: jhaActivitiesFromPermit(f),
    steps: [],
  };
  if (!a.jha) return base;
  const j = a.jha;
  return { ...j, raNumber: j.raNumber || base.raNumber, contractor: j.contractor || base.contractor, siteName: j.siteName || base.siteName, date: j.date || base.date, description: j.description || base.description, equipment: j.equipment.length ? j.equipment : base.equipment };
}

const ROWS_PER_PAGE = 16;

export function JhaRaForm({ a, station }: { a: Application; station?: FuelStation }) {
  const j = jhaFor(a, station);
  const dmy = (d?: string) => (d ? d.split('-').reverse().join('-') : '');
  // One table row per hazard; the step number and task show on the step's first row.
  type Row = { n?: number; task?: string; who?: string; hn?: string; hazard?: string; f?: number; s?: number; cn?: string; control?: string; f2?: number; s2?: number };
  const rows: Row[] = [];
  j.steps.forEach((st, i) => st.hazards.forEach((h, k) => rows.push({
    ...(k === 0 ? { n: i + 1, task: st.task, who: st.who } : {}),
    hn: `${i + 1}.${k + 1}`, hazard: h.hazard, f: h.f, s: h.s, cn: `${i + 1}.${k + 1}.1`, control: h.control, f2: h.f2, s2: h.s2,
  })));
  if (!rows.length) rows.push({ n: 1, hn: '1.1', cn: '1.1.1' });
  const chunks: Row[][] = [];
  for (let i = 0; i < rows.length; i += ROWS_PER_PAGE) chunks.push(rows.slice(i, i + ROWS_PER_PAGE));
  chunks[chunks.length - 1] = [...chunks[chunks.length - 1], ...Array(ROWS_PER_PAGE - chunks[chunks.length - 1].length).fill({})];
  const pages = chunks.length + 2;
  const eq = [...j.equipment, ...Array(Math.max(0, 6 - j.equipment.length)).fill('')].slice(0, Math.max(6, j.equipment.length));
  const amend = [...(j.amendments ?? []), ...Array(Math.max(0, 1 - (j.amendments?.length ?? 0))).fill(null)];
  const signBlock = (title?: string) => (
    <table className="w-full border-collapse text-[10.5px]">
      <tbody>
        <tr><td colSpan={2} className="border border-black px-1 py-0.5 font-bold">{title ?? 'Name:'}</td></tr>
        <tr><td className="w-[64%] border border-black px-1 py-0.5 font-bold">Signature</td><td className="border border-black px-1 py-0.5 font-bold">Date:</td></tr>
      </tbody>
    </table>
  );

  return (
    <>
      {/* Page 1 – header, PPE and permit-triggering activities */}
      <LandPaper page={1} pages={pages} code={false}>
        <div className="mb-2 grid grid-cols-[80px_1fr_120px] items-center">
          <img src="/brand/shell.png" alt="Shell" className="h-12 w-12 object-contain" />
          <h1 className="text-center text-[17px] font-bold">JOB HAZARD / RISK ASSESSMENT</h1>
          <img src="/brand/artelia.png" alt="Artelia" className="ml-auto h-8 object-contain" />
        </div>
        <div className="grid grid-cols-2 gap-6 text-[11.5px]">
          <table className="w-full border-collapse"><tbody>
            <tr><Cell className="w-[100px] font-bold">RA Number:</Cell><Cell className={ink}>{j.raNumber}</Cell></tr>
            <tr><Cell className="font-bold">Contractor:</Cell><Cell className={ink}>{j.contractor}</Cell></tr>
          </tbody></table>
          <table className="w-full border-collapse"><tbody>
            <tr><Cell className="w-[100px] font-bold">Site Name:</Cell><Cell className={ink}>{j.siteName}</Cell></tr>
            <tr><Cell className="font-bold">Date:</Cell><Cell className={ink}>{dmy(j.date)}</Cell></tr>
          </tbody></table>
        </div>

        <div className="mt-3 grid grid-cols-[1fr_118px_235px] gap-3 text-[11px]">
          <div className="space-y-3">
            <table className="w-full border-collapse"><tbody>
              <tr><Cell className="font-bold">Description of work:</Cell></tr>
              <tr><Cell className={`h-[30px] ${ink}`}>{j.description}</Cell></tr>
            </tbody></table>
            <table className="w-full border-collapse"><tbody>
              <tr><td colSpan={2} className="border border-black px-1.5 py-1 text-[12px] font-bold">Work Equipment Required</td></tr>
              {Array.from({ length: Math.ceil(eq.length / 2) }).map((_, r) => (
                <tr key={r}><Cell className={`h-[19px] w-1/2 ${ink}`}>{eq[r * 2]}</Cell><Cell className={ink}>{eq[r * 2 + 1]}</Cell></tr>
              ))}
            </tbody></table>
          </div>
          <div className="flex flex-col items-center pt-1">
            <div className="flex gap-1"><Pict I={Footprints} /><Pict I={HardHat} /><Pict I={Shirt} /></div>
            <p className="mt-1 text-[10px] font-bold">Minimum PPE</p>
          </div>
          <table className="w-full border-collapse text-[9.5px]"><tbody>
            <tr><td colSpan={3} className="border border-black py-1 text-center text-[11px] font-bold underline">RISK RATING MATRIX</td></tr>
            {RISK_BANDS.map((b, i) => (
              <tr key={i} style={{ background: b.bg, color: b.fg }}><td colSpan={3} className="border border-black px-1"><b>{[1, 5, 9, 13][i]}-{b.max}</b>&nbsp;&nbsp;{b.label}</td></tr>
            ))}
            <tr><td className="border border-black text-center font-bold">Frequency</td><td className="border border-black text-center font-bold">x</td><td className="border border-black text-center font-bold">Severity</td></tr>
            {FREQUENCY.map((fq, i) => (
              <tr key={fq}>
                <td className="border border-black px-1"><b>{i + 1},</b> {fq}</td>
                {i === 0 && <td rowSpan={4} className="border border-black text-center font-bold">F x S=R</td>}
                <td className="border border-black px-1"><b>{i + 1},</b> {SEVERITY[i]}</td>
              </tr>
            ))}
          </tbody></table>
        </div>

        <div className="mt-3 border border-black">
          <div className="bg-[#c00000] py-1 text-center text-[12px] font-bold text-white">Mark the box alongside any PPE that applies to this task.</div>
          <div className="grid grid-cols-9 border-t border-black">
            {[...JHA_PPE, null].map((p, i) => (
              <div key={i} className="flex h-[44px] items-center justify-center gap-1 border-r border-black last:border-r-0">
                {p && <Pict I={PPE_ICON[p.key]} size={32} />}
                <span className="self-start pt-1"><Box on={!!p && j.ppe.includes(p.key)} /></span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[250px_1fr] border-t border-black text-[11px]">
            <span className="border-r border-black px-1.5 py-1 font-bold">List any additional PPE required for the task:</span>
            <span className={`px-1.5 py-1 ${ink}`}>{j.additionalPpe}</span>
          </div>
        </div>

        <div className="mt-3 border border-black text-[10.5px]">
          <div className="border-b border-black py-1 text-center text-[12.5px] font-bold">Will the work involve any of the activities below? &nbsp;( Mark <span className="text-[16px] text-[#c00000]">“X”</span> in any that apply)</div>
          <div className="border-b border-black py-0.5 text-center text-[11px] font-bold text-[#c00000]">If ‘YES’ a Shell Permit must be obtained <i className="font-semibold">(the permit <u>MUST</u> be issued on the day, the task starts and not before)</i></div>
          <table className="w-full table-fixed border-collapse">
            <colgroup><col /><col style={{ width: '42px' }} /><col /><col style={{ width: '42px' }} /><col /><col style={{ width: '42px' }} /></colgroup>
            <tbody>
              {[0, 1, 2, 3].map((r) => (
                <tr key={r} style={{ height: '25px' }}>
                  {[0, 1, 2].map((col) => {
                    const act = [...JHA_ACTIVITIES, ''][col * 4 + r];
                    return [
                      <td key={`a${col}`} className="border-r border-t border-black px-1 leading-tight">{act}</td>,
                      <td key={`b${col}`} className="border-r border-t border-black last:border-r-0">
                        <span className={`mx-auto flex h-[14px] w-[14px] items-center justify-center border-2 border-[#c00000] text-[13px] font-bold leading-none ${ink}`}>{act && j.activities.includes(act) ? 'X' : ''}</span>
                      </td>,
                    ];
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LandPaper>

      {/* Page 2+ – job steps, hazards, controls and ratings */}
      {chunks.map((chunk, ci) => (
        <LandPaper key={ci} page={ci + 2} pages={pages}>
          <table className="w-full table-fixed border-collapse text-[10px]">
            <colgroup>
              <col style={{ width: '4%' }} /><col style={{ width: '16%' }} /><col style={{ width: '7.5%' }} />
              <col style={{ width: '4%' }} /><col style={{ width: '16%' }} />
              <col style={{ width: '3.4%' }} /><col style={{ width: '3.4%' }} /><col style={{ width: '3.4%' }} />
              <col style={{ width: '5.5%' }} /><col style={{ width: '26.5%' }} />
              <col style={{ width: '3.4%' }} /><col style={{ width: '3.4%' }} /><col style={{ width: '3.4%' }} />
            </colgroup>
            <thead className="text-[10.5px] font-bold">
              <tr>
                <th rowSpan={2} className="border border-black align-top">No</th>
                <th rowSpan={2} className="border border-black align-top">Job Step/Task</th>
                <th rowSpan={2} className="border border-black align-top">Who May Be At Risk</th>
                <th rowSpan={2} colSpan={2} className="border border-black align-top">Job Step Hazard</th>
                <th colSpan={3} className="border border-black">Risk Rating Before Controls</th>
                <th rowSpan={2} colSpan={2} className="border border-black align-top">Job Step Control</th>
                <th colSpan={3} className="border border-black">Risk Rating After Controls</th>
              </tr>
              <tr>{['F', 'S', 'R', 'F', 'S', 'R'].map((x, i) => <th key={i} className="border border-black">{x}</th>)}</tr>
            </thead>
            <tbody>
              {chunk.map((r, i) => (
                <tr key={i} style={{ height: i === 0 && ci === 0 ? '12mm' : '7.6mm' }}>
                  <Cell className="font-bold">{r.n ?? ''}</Cell>
                  <Cell className={ink}>{r.task}</Cell>
                  <Cell className={ink}>{r.who}</Cell>
                  <Num>{r.hn}</Num>
                  <Cell className={ink}>{r.hazard}</Cell>
                  <Cell className={`text-center ${ink}`}>{r.f ?? ''}</Cell>
                  <Cell className={`text-center ${ink}`}>{r.s ?? ''}</Cell>
                  <RCell f={r.f} s={r.s} />
                  <Num>{r.cn}</Num>
                  <Cell className={ink}>{r.control}</Cell>
                  <Cell className={`text-center ${ink}`}>{r.f2 ?? ''}</Cell>
                  <Cell className={`text-center ${ink}`}>{r.s2 ?? ''}</Cell>
                  <RCell f={r.f2} s={r.s2} />
                </tr>
              ))}
            </tbody>
          </table>
        </LandPaper>
      ))}

      {/* Last page – daily review and crew acknowledgement */}
      <LandPaper page={pages} pages={pages}>
        <div className="border border-black text-center text-[11.5px]">
          <div className="border-b border-black py-0.5 font-bold">Risk Assessment Daily Review Section</div>
          <div className="py-0.5"><b>Site / Task Specific Amendments to Risk Assessment</b> <i>(Please continue on a separate piece of paper and attach if necessary)</i> <b>.</b></div>
        </div>
        <table className="mt-3 w-full table-fixed border-collapse text-[11px]">
          <colgroup><col style={{ width: '7%' }} /><col style={{ width: '29%' }} /><col style={{ width: '31%' }} /><col style={{ width: '33%' }} /></colgroup>
          <thead><tr>{['Step No.', 'Job Step', 'Job Step Hazard', 'Job Step Control'].map((h) => <th key={h} className="border border-black py-0.5">{h}</th>)}</tr></thead>
          <tbody>
            {amend.map((x, i) => (
              <tr key={i} style={{ height: amend.length === 1 ? '34mm' : '9mm' }}>
                <Cell className={ink}>{x?.step}</Cell><Cell className={ink}>{x?.jobStep}</Cell><Cell className={ink}>{x?.hazard}</Cell><Cell className={ink}>{x?.control}</Cell>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-center text-[13px] font-bold">The work crew acknowledges that they understand and will comply with the requirements listed above.</p>
        <p className="text-center text-[13px] font-bold text-[#e00000]">PLEASE AMEND THE RISK ASSESSMENT AS REQUIRED AND SIGN OF ON A <u>DAILY</u> BASIS</p>
        <div className="mt-3 grid grid-cols-2 gap-x-7 gap-y-4">
          {signBlock('Name')}{signBlock()}{signBlock()}{signBlock()}{signBlock()}{signBlock()}
          {signBlock('Team Lead Confirmation that Contents/Amendments have been Communicated:')}
          {signBlock('Site Manager / representative Acknowledgement that Contents/Amendments have been Communicated:')}
        </div>
      </LandPaper>
    </>
  );
}
