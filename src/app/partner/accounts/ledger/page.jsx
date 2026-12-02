"use client";

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Download, BookText } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { usePartner } from '@/context/PartnerContext';
import { INITIAL_RECEIPTS } from '@/data/partnerMockData';

export default function LedgerPage() {
  const { activeCompany, orders } = usePartner();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const ledgerEntries = useMemo(() => {
    const raw = [];
    orders.forEach((o) => {
      raw.push({
        id: `deb-${o.id}`,
        date: o.bookingDate,
        particulars: `AWB Booking: ${o.awb} (${o.destination})`,
        ref: o.awb,
        debit: Number(o.amount || 0),
        credit: 0,
      });
    });
    INITIAL_RECEIPTS.filter((r) => r.companyId === activeCompany.id).forEach((r) => {
      raw.push({
        id: `crd-${r.id}`,
        date: r.date,
        particulars: `Payment Received (${r.mode})`,
        ref: r.receiptNo,
        debit: 0,
        credit: Number(r.amount || 0),
      });
    });

    raw.sort((a, b) => a.date.localeCompare(b.date));

    let running = 12000; // Opening Balance
    const withBalance = raw.map((row) => {
      running = running + row.debit - row.credit;
      return { ...row, balance: running };
    });

    return withBalance.filter((r) => {
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;
      return true;
    });
  }, [orders, activeCompany.id, dateFrom, dateTo]);

  const formatINR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <BookText className="w-4 h-4 text-indigo-600" /> Account Ledger
            </h1>
            <p className="text-[11px] text-slate-500">
              Chronological statement of AWB debits &amp; payment credits for {activeCompany.name}
            </p>
          </div>
          <button
            onClick={() => toast.success(`Exported Ledger_${activeCompany.accountNo}.csv`)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Export Statement
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase text-slate-500">From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase text-slate-500">To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <div className="ml-auto text-xs font-semibold text-slate-700">
            Closing Balance: <span className="text-indigo-700 font-bold">{formatINR(activeCompany.balance)}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Reference</th>
                  <th className="py-2.5 px-3">Particulars</th>
                  <th className="py-2.5 px-3 text-right">Debit (₹)</th>
                  <th className="py-2.5 px-3 text-right">Credit (₹)</th>
                  <th className="py-2.5 px-3 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {ledgerEntries.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{row.date}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-indigo-700 whitespace-nowrap">{row.ref}</td>
                    <td className="py-2 px-3 text-slate-800">{row.particulars}</td>
                    <td className="py-2 px-3 text-right font-medium text-rose-700">
                      {row.debit > 0 ? formatINR(row.debit) : '—'}
                    </td>
                    <td className="py-2 px-3 text-right font-medium text-emerald-700">
                      {row.credit > 0 ? formatINR(row.credit) : '—'}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-slate-900">
                      {formatINR(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
