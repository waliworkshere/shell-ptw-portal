'use client';

import Link from 'next/link';
import { Receipt } from 'lucide-react';
import { useStore } from '@/lib/store';
import { receiptNo } from '@/lib/access';

/** The signed-in person's completed payments, each with a receipt to view or print. */
export function PaymentHistory() {
  const { state, currentUser } = useStore();
  if (!currentUser) return null;
  const paid = state.orders
    .filter((o) => o.status === 'PAID' && (o.userId === currentUser.id || o.paidById === currentUser.id))
    .sort((a, b) => (b.paidAt ?? '').localeCompare(a.paidAt ?? ''));
  return (
    <div className="card">
      <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink"><Receipt size={17} /> Payments &amp; receipts</h2>
      {!paid.length ? (
        <p className="mt-2 text-sm text-slate-400">No payments yet. Every payment gets a receipt here and by email.</p>
      ) : (
        <ul className="mt-3 divide-y divide-petrol-50">
          {paid.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-medium text-ink">{o.label}{o.userId !== currentUser.id && <span className="font-normal text-slate-500"> · for {o.userName}</span>}</span>
                <span className="block text-xs text-slate-500"><span className="app-number">{receiptNo(o)}</span> · {o.paidAt ? new Date(o.paidAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''} · {o.amountUsd.toFixed(2)} USD</span>
              </span>
              <Link href={`/receipt?id=${encodeURIComponent(o.id)}`} className="btn-secondary px-3 py-1.5 text-xs"><Receipt size={13} /> Receipt</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
