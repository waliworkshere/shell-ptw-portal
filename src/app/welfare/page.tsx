'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, HeartHandshake, Inbox, MessageSquare, Search, ShieldCheck } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { StationSelect } from '@/components/station-select';
import { PhotoPicker, Thumb } from '@/components/photo-picker';
import { useStore } from '@/lib/store';
import { GRIEVANCE_CATEGORIES } from '@/lib/inspections';
import { ROLE_ORDER, type Grievance, type GrievanceStatus, type StoredDoc } from '@/lib/types';

const STATUS: Record<GrievanceStatus, { label: string; cls: string }> = {
  NEW: { label: 'New', cls: 'bg-rust-50 text-rust-600' },
  IN_REVIEW: { label: 'In review', cls: 'bg-sand-50 text-sand-700' },
  RESOLVED: { label: 'Resolved', cls: 'bg-leaf-50 text-leaf-700' },
};
const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function WelfarePage() {
  const { state, currentUser, saveGrievance, updateGrievance } = useStore();
  const hsse = currentUser?.role === 'ARTELIA_MANAGER' || currentUser?.role === 'ADMIN';
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [stationId, setStationId] = useState('');
  const [place, setPlace] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [photos, setPhotos] = useState<StoredDoc[]>([]);
  const [sent, setSent] = useState<Grievance | null>(null);
  const [tab, setTab] = useState<'new' | 'list'>(hsse ? 'list' : 'new');
  const [q, setQ] = useState('');
  const [statusF, setStatusF] = useState<GrievanceStatus | 'ALL'>('ALL');
  const [open, setOpen] = useState<string | null>(null);
  const [reply, setReply] = useState('');

  const visible = useMemo(
    () => state.grievances
      .filter((g) => hsse || g.reporterId === currentUser?.id)
      .filter((g) => statusF === 'ALL' || g.status === statusF)
      .filter((g) => !q || `${g.refNo} ${g.category} ${g.description} ${g.reporterName} ${g.reporterCompany ?? ''} ${g.place ?? ''}`.toLowerCase().includes(q.toLowerCase())),
    [state.grievances, hsse, currentUser, statusF, q],
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!category || !description.trim()) return;
    const station = state.stations.find((s) => s.id === stationId);
    const g = saveGrievance({ category, description: description.trim(), stationId: stationId || undefined, place: place.trim() || station?.name, anonymous, photos, reporterPhone: anonymous ? undefined : phone.trim() || undefined });
    setSent(g);
    setCategory(''); setDescription(''); setPlace(''); setPhotos([]); setStationId('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <RoleGuard role={ROLE_ORDER}>
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
        <h1 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink"><HeartHandshake size={24} className="text-petrol-500" /> Worker welfare</h1>
        <p className="mt-1 text-sm text-slate-500">Raise a concern about accommodation, food and water, wages, working hours, heat, transport or how you are treated. It goes straight to Artelia HSSE, not to your employer. You can stay anonymous.</p>

        <div className="mt-5 flex gap-2">
          <button onClick={() => setTab('new')} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === 'new' ? 'bg-petrol-500 text-white' : 'bg-petrol-50 text-slate-600'}`}>Raise a grievance</button>
          <button onClick={() => setTab('list')} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === 'list' ? 'bg-petrol-500 text-white' : 'bg-petrol-50 text-slate-600'}`}>
            {hsse ? 'All grievances' : 'My grievances'} ({state.grievances.filter((g) => hsse || g.reporterId === currentUser?.id).length})
          </button>
        </div>

        {tab === 'new' && (
          <>
            {sent && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-leaf-50 p-4 text-sm text-leaf-800">
                <ShieldCheck size={20} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Grievance {sent.refNo} sent to Artelia HSSE.</p>
                  <p className="mt-0.5">{sent.anonymous ? 'It was sent anonymously, so nobody can contact you about it. Note the reference number if you want to follow up.' : 'They will review it and may contact you. You can follow its progress under My grievances.'}</p>
                </div>
              </div>
            )}
            <form onSubmit={submit} className="card mt-5 space-y-4">
              <div>
                <label className="label" htmlFor="g-cat">What is it about? <span className="text-rust-500">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {GRIEVANCE_CATEGORIES.map((c) => (
                    <button type="button" key={c} onClick={() => setCategory(c)} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${category === c ? 'border-petrol-500 bg-petrol-500 text-white' : 'border-petrol-100 text-slate-600 hover:bg-petrol-50'}`}>{c}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="g-desc">Tell us what is happening <span className="text-rust-500">*</span></label>
                <textarea id="g-desc" className="input min-h-[120px]" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What, where, since when, and how many people are affected" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="g-site">Site (optional)</label>
                  <StationSelect id="g-site" value={stationId} onChange={setStationId} before={<option value="">Not at a site / camp / other</option>} />
                </div>
                <div>
                  <label className="label" htmlFor="g-place">Place (optional)</label>
                  <input id="g-place" className="input" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g. labour camp in Saham" />
                </div>
              </div>
              <div>
                <span className="label">Photos (optional)</span>
                <PhotoPicker value={photos} onChange={setPhotos} />
              </div>
              <div className="rounded-xl border border-petrol-100 p-3">
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input type="checkbox" className="accent-petrol-500" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                  Send anonymously (your name, company and phone are not shared)
                </label>
                {!anonymous && (
                  <div className="mt-3 max-w-xs">
                    <label className="label" htmlFor="g-phone">Phone to contact you</label>
                    <input id="g-phone" className="input app-number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                )}
              </div>
              <button disabled={!category || !description.trim()} className="btn-primary disabled:opacity-50"><HeartHandshake size={16} /> Send to Artelia HSSE</button>
            </form>
          </>
        )}

        {tab === 'list' && (
          <div className="card mt-5 p-0">
            <div className="flex flex-wrap items-center gap-2 border-b border-petrol-100 p-4">
              <div className="relative min-w-[200px] flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" placeholder="Search reference, category, company" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <select className="input w-auto" value={statusF} onChange={(e) => setStatusF(e.target.value as GrievanceStatus | 'ALL')} aria-label="Status">
                <option value="ALL">Any status</option>
                {(Object.keys(STATUS) as GrievanceStatus[]).map((k) => <option key={k} value={k}>{STATUS[k].label}</option>)}
              </select>
            </div>
            {!visible.length ? (
              <p className="flex items-center justify-center gap-2 p-10 text-sm text-slate-400"><Inbox size={16} /> No grievances.</p>
            ) : (
              <ul className="divide-y divide-petrol-50">
                {visible.map((g) => (
                  <li key={g.id} className="p-4">
                    <button className="w-full text-left" onClick={() => { setOpen(open === g.id ? null : g.id); setReply(g.response ?? ''); }}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink"><span className="app-number text-slate-500">{g.refNo}</span> · {g.category}</p>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS[g.status].cls}`}>{STATUS[g.status].label}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{g.description}</p>
                      <p className="mt-1 text-xs text-slate-400">{g.reporterName}{g.reporterCompany ? ` · ${g.reporterCompany}` : ''}{g.place ? ` · ${g.place}` : ''} · {fmt(g.createdAt)}</p>
                    </button>
                    {open === g.id && (
                      <div className="mt-3 space-y-3 rounded-xl bg-petrol-50/50 p-3 text-sm">
                        {g.reporterPhone && hsse && <p className="text-xs text-slate-600">Contact: <span className="app-number">{g.reporterPhone}</span></p>}
                        {!!g.photos.length && <div className="flex flex-wrap gap-2">{g.photos.map((p, i) => <Thumb key={i} doc={p} />)}</div>}
                        {g.response && <p className="rounded-lg bg-white p-2.5 text-xs text-slate-700"><MessageSquare size={12} className="mr-1 inline" /> <b>Artelia HSSE:</b> {g.response}</p>}
                        <ol className="space-y-1 text-xs text-slate-500">{g.timeline.map((t) => <li key={t.id}><Clock size={11} className="mr-1 inline" />{fmt(t.at)} · {t.actor}: {t.label}</li>)}</ol>
                        {hsse && (
                          <div className="space-y-2 border-t border-petrol-100 pt-3">
                            <textarea className="input min-h-[70px] text-sm" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Response or action taken (the worker sees this if they are not anonymous)" />
                            <div className="flex flex-wrap gap-2">
                              <button className="btn-secondary text-xs" onClick={() => updateGrievance(g.id, { status: 'IN_REVIEW', response: reply.trim() || g.response, respondedBy: currentUser?.fullName, respondedAt: new Date().toISOString() }, `In review${reply.trim() ? `: ${reply.trim()}` : ''}`)}><Clock size={13} /> Mark in review</button>
                              <button className="btn-primary text-xs" onClick={() => updateGrievance(g.id, { status: 'RESOLVED', response: reply.trim() || g.response, respondedBy: currentUser?.fullName, respondedAt: new Date().toISOString() }, `Resolved${reply.trim() ? `: ${reply.trim()}` : ''}`)}><CheckCircle2 size={13} /> Mark resolved</button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
