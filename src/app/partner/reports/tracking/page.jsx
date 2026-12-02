"use client";

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, Download, Search, Navigation } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';

export default function TrackingReportPage() {
  const { orders, activeCompany, setTrackingModalAwb } = usePartner();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const rows = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (query && !o.awb.toLowerCase().includes(query.toLowerCase()) && !o.destination.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, query]);

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-indigo-600" /> Tracking Report
            </h1>
            <p className="text-[11px] text-slate-500">
              End-to-end milestone &amp; delivery performance report for {activeCompany.name}
            </p>
          </div>
          <button
            onClick={() => toast.success(`Exported Tracking_Report_${activeCompany.accountNo}.csv`)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by AWB or Destination..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
          >
            <option value="All">All Statuses</option>
            <option value="Booked">Booked</option>
            <option value="In Transit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">AWB No</th>
                  <th className="py-2.5 px-3">Booking Date</th>
                  <th className="py-2.5 px-3">Carrier / Service</th>
                  <th className="py-2.5 px-3">Destination</th>
                  <th className="py-2.5 px-3">Latest Milestone</th>
                  <th className="py-2.5 px-3">Last Scan Time</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {rows.map((o) => {
                  const latest = o.events?.[0];
                  return (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-semibold text-indigo-700 whitespace-nowrap">{o.awb}</td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{o.bookingDate}</td>
                      <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{o.service}</td>
                      <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{o.destination}</td>
                      <td className="py-2 px-3 text-slate-800 font-medium max-w-[200px] truncate">
                        {latest ? `${latest.event} (${latest.location})` : '—'}
                      </td>
                      <td className="py-2 px-3 text-slate-500 whitespace-nowrap">{latest?.time || '—'}</td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={() => setTrackingModalAwb(o.awb)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                          title="View Full Timeline"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
