'use client';

import { useState } from 'react';
import { Camera, ImagePlus, Loader2, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { openStored, prepareUpload, storeUpload } from '@/lib/files';
import type { StoredDoc } from '@/lib/types';

/** Take or upload photos as evidence. Photos are compressed and stored on the server in live mode. */
export function PhotoPicker({ value, onChange, max = 4, refCollection, refId, compact }: {
  value: StoredDoc[];
  onChange: (v: StoredDoc[]) => void;
  max?: number;
  refCollection?: string;
  refId?: string;
  compact?: boolean;
}) {
  const { mode } = useStore();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function add(file?: File | null) {
    if (!file) return;
    setErr('');
    setBusy(true);
    try {
      const p = await prepareUpload(file);
      const stored = await storeUpload(p, file.name || 'photo.jpg', mode === 'live', refCollection && refId ? { collection: refCollection, id: refId } : undefined);
      onChange([...value, { ...stored, dataUrl: stored.dataUrl ?? (p.sizeKb <= 160 ? p.dataUrl : undefined) }]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {value.map((p, i) => (
          <span key={i} className="relative">
            <Thumb doc={p} size={compact ? 44 : 64} />
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="absolute -right-1.5 -top-1.5 rounded-full bg-ink p-0.5 text-white" aria-label="Remove photo"><X size={11} /></button>
          </span>
        ))}
        {value.length < max && (
          <>
            <label className={`flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-petrol-200 px-2.5 ${compact ? 'py-1.5 text-[11px]' : 'py-2 text-xs'} text-slate-500 hover:bg-petrol-50`}>
              {busy ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />} Camera
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void add(f); }} />
            </label>
            <label className={`flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-petrol-200 px-2.5 ${compact ? 'py-1.5 text-[11px]' : 'py-2 text-xs'} text-slate-500 hover:bg-petrol-50`}>
              <ImagePlus size={13} /> Upload
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void add(f); }} />
            </label>
          </>
        )}
      </div>
      {err && <p className="mt-1 text-[11px] text-rust-600">{err}</p>}
    </div>
  );
}

/** Small preview that loads a stored photo on demand and opens it full size. */
export function Thumb({ doc, size = 64 }: { doc: StoredDoc; size?: number }) {
  const [src, setSrc] = useState<string | undefined>(doc.dataUrl);
  const [loading, setLoading] = useState(false);
  async function open() {
    try {
      setLoading(true);
      const url = src ?? (await openStored(doc));
      setSrc(url);
      const w = window.open();
      if (w) w.document.write(doc.mime === 'application/pdf' ? `<iframe src="${url}" style="border:0;width:100%;height:100%"></iframe>` : `<img src="${url}" style="max-width:100%">`);
    } catch {
      /* not available */
    } finally {
      setLoading(false);
    }
  }
  return (
    <button type="button" onClick={open} style={{ width: size, height: size }} className="flex items-center justify-center overflow-hidden rounded-lg border border-petrol-100 bg-petrol-50 text-[10px] text-slate-500" title={doc.name}>
      {loading ? <Loader2 size={14} className="animate-spin" /> : src && doc.mime !== 'application/pdf' ? <img src={src} alt="" className="h-full w-full object-cover" /> : doc.mime === 'application/pdf' ? 'PDF' : 'Photo'}
    </button>
  );
}
