'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, FileText, Loader2, Printer } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { JhaRaForm, PermitToWorkForm, WorkClearanceForm } from '@/components/paper-forms';
import { useStore } from '@/lib/store';
import { openStored } from '@/lib/files';
import { ROLE_ORDER, jhaRequired, type StoredDoc } from '@/lib/types';

type Doc = { label: string; name: string; mime: string; src?: string; stored?: StoredDoc };

/** A scanned page (photo or PDF) shown full size, like the paper in the file. */
function Original({ d }: { d: Doc }) {
  const [src, setSrc] = useState<string | undefined>(d.src);
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (!src && d.stored) openStored(d.stored).then(setSrc).catch(() => setErr(true));
  }, [d.stored, src]);
  return (
    <div className="paper mx-auto mb-8 overflow-hidden bg-white shadow-[0_2px_18px_rgba(0,0,0,0.12)] print:mb-0 print:shadow-none" style={{ width: '210mm', height: '297mm', padding: '8mm' }}>
      <p className="mb-2 text-[11px] font-semibold text-slate-600">{d.label} · original as uploaded <span className="font-normal text-slate-400">({d.name})</span></p>
      {!src ? (
        <p className="flex items-center gap-2 text-sm text-slate-400">{err ? 'This file could not be opened.' : <><Loader2 size={14} className="animate-spin" /> Loading…</>}</p>
      ) : d.mime === 'application/pdf' || src.startsWith('data:application/pdf') ? (
        <>
          <iframe src={src} title={d.label} className="h-[260mm] w-full border-0 print:hidden" />
          <p className="hidden text-xs print:block">PDF attached separately: {d.name}</p>
        </>
      ) : (
        <img src={src} alt={d.label} className="mx-auto max-h-[275mm] w-full object-contain" />
      )}
    </div>
  );
}

function Forms() {
  const id = useSearchParams().get('id') ?? '';
  const router = useRouter();
  const { state } = useStore();
  const a = state.applications.find((x) => x.id === id);
  const [show, setShow] = useState<Record<string, boolean>>({ ptw: true, wcf: true, jha: true, originals: true });
  if (!a) return <p className="p-12 text-center text-sm text-slate-500">This permit could not be found on your account.</p>;
  const station = state.stations.find((s) => s.id === a.stationId);
  const permitType = state.permitTypes.find((p) => p.id === a.permitTypeId);
  const issuer = a.timeline.slice().reverse().find((t) => /approv|issued/i.test(t.label) && !/excavation/i.test(t.label))?.actor;
  const originals: Doc[] = ([
    ...(a.jhaDocument ? [{ label: 'Job Hazard Analysis (JHA / RA)', name: a.jhaDocument.fileName, mime: /\.pdf$/i.test(a.jhaDocument.fileName) ? 'application/pdf' : 'image/jpeg', src: a.jhaDocument.dataUrl }] : []),
    ...(a.wcfDocument ? [{ label: 'Work Clearance Form (handwritten)', name: a.wcfDocument.fileName, mime: /\.pdf$/i.test(a.wcfDocument.fileName) ? 'application/pdf' : 'image/jpeg', src: a.wcfDocument.dataUrl }] : []),
    ...(a.paperForms ?? []).map((p) => ({ label: p.label ?? 'Paper form', name: p.name, mime: p.mime, src: p.dataUrl, stored: p })),
  ] as Doc[]).filter((d) => d.src || d.stored);
  const toggle = (k: string) => setShow((s) => ({ ...s, [k]: !s[k] }));
  const hasJha = !!a.jha || !!a.jhaDocument || jhaRequired(a.riskLevel);

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 print:bg-white print:p-0">
      <div className="mx-auto mb-5 flex max-w-[297mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-ink"><ArrowLeft size={15} /> Back</button>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[['ptw', 'Permit to Work'], ['wcf', 'Work Clearance Form'], ...(hasJha ? [['jha', a.jha ? 'JHA / Risk Assessment' : 'JHA / RA (blank)']] : []), ['originals', `Original scans (${originals.length})`]].map(([k, l]) => (
            <label key={k} className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-sm"><input type="checkbox" className="accent-petrol-500" checked={show[k]} onChange={() => toggle(k)} /> {l}</label>
          ))}
          <button onClick={() => window.print()} className="btn-primary"><Printer size={15} /> Print / save as PDF</button>
        </div>
      </div>
      <p className="mx-auto mb-5 flex max-w-[297mm] items-center gap-2 text-xs text-slate-500 print:hidden">
        <FileText size={14} /> {a.permitNumber ?? a.applicationNumber} · {a.applicantName} · {station?.name}. The forms below are drawn like the paper forms and filled from the permit record; signatures are the electronic sign-offs with their date and time.
      </p>
      {show.ptw && <PermitToWorkForm a={a} station={station} permitType={permitType} issuer={issuer} />}
      {show.wcf && <WorkClearanceForm a={a} station={station} />}
      {hasJha && show.jha && <JhaRaForm a={a} station={station} />}
      {show.originals && originals.map((d, i) => <Original key={i} d={d} />)}
      <style>{`@media print { @page { size: A4; margin: 0; } @page land { size: A4 landscape; margin: 0; } .paper { break-after: page; margin: 0 !important; } .paper.land { page: land; } nav, aside, header, .no-print { display: none !important; } main { padding: 0 !important; margin: 0 !important; } }`}</style>
    </div>
  );
}

export default function PermitFormsPage() {
  return (
    <RoleGuard role={ROLE_ORDER}>
      <Suspense fallback={null}><Forms /></Suspense>
    </RoleGuard>
  );
}
