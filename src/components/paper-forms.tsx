'use client';

/**
 * Archived permits shown as the physical forms: the Shell Retail Permit to Work (Appendix 5) and the
 * Work Clearance Form (Appendix 4, Version 5.1), drawn on A4 like the paper and filled from the record.
 * Handwritten fields appear in blue "ink"; signatures are the electronic sign-offs with their time stamps.
 */
import type { ReactNode } from 'react';
import {
  Anchor, Car, CheckSquare, ClipboardCheck, Container, Crosshair, Flame, Footprints, HardHat, PlugZap, Shirt, ShieldOff, Square, ArrowUpFromLine,
} from 'lucide-react';
import type { Application, FuelStation, PermitType, Signoff } from '@/lib/types';
import { PTW_ACTIVITIES } from './ptw-details';

const ink = 'text-[#1d3fa8]';
const d2 = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'Asia/Muscat' }).replace(/\//g, '-') : '');
const t2 = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Muscat' }).replace(':', '.') : '');

export function Paper({ children, footer }: { children: ReactNode; footer: string }) {
  return (
    <div className="paper mx-auto mb-8 overflow-hidden bg-white text-black shadow-[0_2px_18px_rgba(0,0,0,0.12)] print:mb-0 print:shadow-none" style={{ width: '210mm', height: '297mm', padding: '8mm 10mm', fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <div className="border border-black p-[4mm]" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="flex-1">{children}</div>
        <p className="mt-2 text-right text-[10px] font-semibold">{footer}</p>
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
  const rows = [...(a.jhaDocument || f.jhaRef ? [['Refer to JHA', f.jhaRef ? `JHA ${f.jhaRef}` : '', '']] : []), ...hazards.map((h) => { const [hz, ...rest] = h.split(/\s[-–:]\s/); return [hz, rest.join(' – '), '']; })];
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
    <Paper footer="Appendix 4 - Shell Retail Permit to Work _ Version 5.1">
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
    <Paper footer="Appendix 5 - Shell Retail Permit to Work _ Version 5.1">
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
            <p><Box on={!!a.jhaDocument || !!f.jhaRef} /> Job Hazard Analysis (JHA) {f.jhaRef && <span className={ink}>· {f.jhaRef}</span>}</p>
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
