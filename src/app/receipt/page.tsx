'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Printer } from 'lucide-react';
import { RoleGuard } from '@/components/role-guard';
import { useStore } from '@/lib/store';
import { ROLE_ORDER } from '@/lib/types';
import { receiptNo } from '@/lib/access';

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Muscat' }) : '—');

function ReceiptView() {
  const id = useSearchParams().get('id') ?? '';
  const { state, currentUser } = useStore();
  const o = state.orders.find((x) => x.id === id);
  const allowed = !!o && !!currentUser && (o.userId === currentUser.id || o.paidById === currentUser.id || currentUser.role === 'ADMIN');
  const member = o ? state.users.find((u) => u.id === o.userId) : undefined;

  if (!o || !allowed || o.status !== 'PAID') {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center">
        <p className="text-sm text-slate-500">{!o ? 'This receipt could not be found on your account.' : o.status !== 'PAID' ? 'This payment has not been completed, so there is no receipt yet.' : 'This receipt belongs to another account.'}</p>
        <Link href="/subscription" className="btn-secondary mt-4 inline-flex"><ArrowLeft size={15} /> My payments</Link>
      </div>
    );
  }
  const viaPayPal = (o.reference ?? '').startsWith('PayPal');
  const rows: [string, string | undefined][] = [
    ['Receipt no.', receiptNo(o)],
    ['Date paid', fmt(o.paidAt)],
    ['Member', o.userName],
    ['Civil ID', member?.civilId],
    ['Company', o.company],
    ['Payment method', viaPayPal ? 'PayPal / debit or credit card' : o.confirmedBy ? `Confirmed by ${o.confirmedBy}` : undefined],
    ['Transaction ID', viaPayPal ? o.reference!.replace(/^PayPal\s*/, '') : o.reference],
    ['Paid by', o.note?.startsWith('Paid by') ? o.note.replace(/^Paid by\s*/, '') : o.userName],
  ];
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-8 sm:py-10 print:p-0">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href="/subscription" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink"><ArrowLeft size={15} /> My payments</Link>
        <button onClick={() => window.print()} className="btn-primary"><Printer size={15} /> Print / save as PDF</button>
      </div>
      <div className="card print:border-0 print:shadow-none">
        <div className="flex items-start justify-between gap-4 border-b border-petrol-100 pb-4">
          <div>
            <p className="font-display text-2xl font-bold text-ink">Gemsafety</p>
            <p className="text-xs text-slate-500">Permit to Work, training &amp; HSSE platform · www.gemsafetypro.com</p>
          </div>
          <div className="text-right">
            <p className="font-display text-lg font-semibold text-ink">Payment receipt</p>
            <p className="app-number text-sm text-slate-500">{receiptNo(o)}</p>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-leaf-50 px-3 py-2 text-sm font-medium text-leaf-700"><CheckCircle2 size={16} /> Paid in full</p>
        <dl className="mt-4 grid grid-cols-[10rem_1fr] gap-x-4 gap-y-2 text-sm">
          {rows.filter(([, v]) => !!v).map(([k, v]) => (
            <div key={k} className="contents"><dt className="text-slate-500">{k}</dt><dd className="font-medium text-ink">{v}</dd></div>
          ))}
        </dl>
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-b border-petrol-100 text-left text-xs uppercase tracking-wide text-slate-400"><th className="py-2">Item</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody>
            <tr className="border-b border-petrol-50"><td className="py-3 text-ink">{o.label}{o.kind === 'SUBSCRIPTION' && <span className="block text-xs text-slate-500">12 months</span>}</td><td className="app-number py-3 text-right text-ink">{o.amountUsd.toFixed(2)} USD</td></tr>
          </tbody>
          <tfoot><tr><td className="pt-3 font-semibold text-ink">Total paid</td><td className="app-number pt-3 text-right font-display text-lg font-semibold text-ink">{o.amountUsd.toFixed(2)} USD</td></tr></tfoot>
        </table>
        <p className="mt-6 text-[11px] leading-relaxed text-slate-400">This receipt was issued by Gemsafety when the payment was confirmed.{viaPayPal ? ' PayPal also sends its own payment confirmation to the email used at checkout.' : ''} Keep it for your records.</p>
      </div>
    </div>
  );
}

export default function ReceiptPage() {
  return (
    <RoleGuard role={ROLE_ORDER}>
      <Suspense fallback={null}>
        <ReceiptView />
      </Suspense>
    </RoleGuard>
  );
}
