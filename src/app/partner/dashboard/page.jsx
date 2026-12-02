"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Box,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  MapPin,
  ChevronRight,
  Activity,
} from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';
import { MONTHLY_TREND_DATA } from '@/data/partnerMockData';

export default function PartnerDashboardPage() {
  const { orders, activeCompany, setTrackingModalAwb } = usePartner();

  const stats = useMemo(() => {
    const total = orders.length;
    const booked = orders.filter((o) => o.status === 'Booked').length;
    const inTransit = orders.filter((o) => o.status === 'In Transit' || o.status === 'Out for Delivery').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    const pending = orders.filter((o) => o.status === 'Pending').length;
    return { total, booked, inTransit, delivered, pending };
  }, [orders]);

  const kpis = [
    { label: 'Total Shipments', value: stats.total, delta: '+14.2%', up: true, icon: Package, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Booked', value: stats.booked, delta: '+8.4%', up: true, icon: Box, color: 'text-sky-600 bg-sky-50' },
    { label: 'In Transit', value: stats.inTransit, delta: '+5.1%', up: true, icon: Truck, color: 'text-amber-600 bg-amber-50' },
    { label: 'Delivered', value: stats.delivered, delta: '+18.9%', up: true, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Pending', value: stats.pending, delta: '-2.3%', up: false, icon: Clock, color: 'text-rose-600 bg-rose-50' },
  ];

  // Donut Chart Calculations (Delivered vs In Transit vs Other)
  const donutData = useMemo(() => {
    const delivered = stats.delivered;
    const inTransit = stats.inTransit;
    const other = Math.max(0, stats.total - delivered - inTransit);
    const total = Math.max(1, stats.total);
    const r = 36;
    const c = 2 * Math.PI * r;
    const dLen = (delivered / total) * c;
    const tLen = (inTransit / total) * c;
    const oLen = (other / total) * c;
    return { r, c, delivered, inTransit, other, dLen, tLen, oLen, total: stats.total };
  }, [stats]);

  // Booking Trend (6 months)
  const trendData = MONTHLY_TREND_DATA[activeCompany.id] || MONTHLY_TREND_DATA['comp-apex'];
  const maxTrend = Math.max(...trendData.map((d) => d.bookings), 10);

  // Top Destinations
  const topDestinations = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      const dest = o.destinationCountry || o.destination;
      counts[dest] = (counts[dest] || 0) + 1;
    });
    const sorted = Object.entries(counts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
    const maxCount = sorted[0]?.count || 1;
    return sorted.map((item) => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100),
    }));
  }, [orders]);

  // Live Tracking Scans (latest 5 across orders)
  const liveScans = useMemo(() => {
    const list = [];
    orders.forEach((o) => {
      const latest = o.events?.[0];
      if (latest) {
        list.push({
          awb: o.awb,
          event: latest.event,
          location: latest.location,
          time: latest.time,
          status: o.status,
        });
      }
    });
    return list.slice(0, 5);
  }, [orders]);

  const recentBookings = orders.slice(0, 5);

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        {/* Compact Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900">
              Partner Overview — <span className="text-indigo-600">{activeCompany.name}</span>
            </h1>
            <p className="text-[11px] text-slate-500">
              Default Hub: {activeCompany.defaultHub} • Real-time shipment &amp; dispatch analytics
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTrackingModalAwb(orders[0]?.awb || 'VR884109234')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              Demo Track ({orders[0]?.awb || 'VR884109234'})
            </button>
            <Link
              href="/partner/orders"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <Package className="w-3.5 h-3.5 text-slate-500" />
              All Shipments
            </Link>
            <Link
              href="/partner/rate-calculator"
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              Check Rates
            </Link>
            <Link
              href="/partner/orders/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New Booking
            </Link>
          </div>
        </div>

        {/* 5 KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium text-slate-500">{kpi.label}</span>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${kpi.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-bold text-slate-900">{kpi.value}</span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                      kpi.up ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {kpi.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {kpi.delta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Middle Row: 3 Analytics Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Donut Chart: My Shipments */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold text-slate-800">My Shipments</h2>
              <span className="text-[10px] font-medium text-slate-400">Delivered vs In Transit</span>
            </div>
            <div className="flex items-center gap-4 py-1">
              <div className="relative w-24 h-24 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r={donutData.r} fill="none" stroke="#F1F5F9" strokeWidth="12" />
                  {/* Delivered */}
                  <circle
                    cx="50"
                    cy="50"
                    r={donutData.r}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="12"
                    strokeDasharray={`${donutData.dLen} ${donutData.c}`}
                    strokeDashoffset={0}
                  />
                  {/* In Transit */}
                  <circle
                    cx="50"
                    cy="50"
                    r={donutData.r}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="12"
                    strokeDasharray={`${donutData.tLen} ${donutData.c}`}
                    strokeDashoffset={-donutData.dLen}
                  />
                  {/* Booked / Pending */}
                  <circle
                    cx="50"
                    cy="50"
                    r={donutData.r}
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="12"
                    strokeDasharray={`${donutData.oLen} ${donutData.c}`}
                    strokeDashoffset={-(donutData.dLen + donutData.tLen)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-bold text-slate-900 leading-none">{donutData.total}</span>
                  <span className="text-[9px] text-slate-400 uppercase mt-0.5">AWBs</span>
                </div>
              </div>
              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Delivered
                  </span>
                  <span className="font-bold text-slate-900">{donutData.delivered}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> In Transit
                  </span>
                  <span className="font-bold text-slate-900">{donutData.inTransit}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Booked / Pending
                  </span>
                  <span className="font-bold text-slate-900">{donutData.other}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bar Chart: Booking Trend (6 Months) */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold text-slate-800">Booking Trend</h2>
              <span className="text-[10px] font-medium text-teal-600 bg-teal-50 px-2 py-0.5 rounded">Last 6 Months</span>
            </div>
            <div className="h-28 flex items-end justify-between gap-2.5 pt-3 px-1">
              {trendData.map((d) => {
                const heightPct = Math.max(12, Math.round((d.bookings / maxTrend) * 100));
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-[10px] font-semibold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.bookings}
                    </span>
                    <div className="w-full bg-slate-100 rounded-t-md h-16 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-indigo-600 group-hover:bg-teal-500 rounded-t-md transition-all duration-300"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500">{d.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Destinations */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-bold text-slate-800">Top Destinations</h2>
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="space-y-2.5">
              {topDestinations.map((dest) => (
                <div key={dest.country} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 truncate">{dest.country}</span>
                    <span className="font-bold text-slate-900 text-[11px]">{dest.count} AWBs</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-500 rounded-full"
                      style={{ width: `${dest.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row: Live Tracking Table + Recent Bookings Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Live Tracking Table */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-600" />
                <h2 className="text-xs font-bold text-slate-800">Live Tracking Scans</h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Feed
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2 px-3">Event</th>
                    <th className="py-2 px-3">Location</th>
                    <th className="py-2 px-3">Time</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {liveScans.map((scan, idx) => (
                    <tr
                      key={idx}
                      onClick={() => setTrackingModalAwb(scan.awb)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-2 px-3">
                        <div className="font-semibold text-slate-800 truncate max-w-[150px]">{scan.event}</div>
                        <div className="text-[10px] font-mono text-indigo-600">{scan.awb}</div>
                      </td>
                      <td className="py-2 px-3 text-slate-600 truncate max-w-[110px]">{scan.location}</td>
                      <td className="py-2 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                        {scan.time.slice(5)}
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <StatusBadge status={scan.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Bookings Table */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-800">Recent Bookings (Last 5 AWBs)</h2>
              <Link
                href="/partner/orders"
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2 px-3">AWB No.</th>
                    <th className="py-2 px-3">Customer</th>
                    <th className="py-2 px-3">Service</th>
                    <th className="py-2 px-3">Destination</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {recentBookings.map((ord) => (
                    <tr
                      key={ord.id}
                      onClick={() => setTrackingModalAwb(ord.awb)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-2 px-3 font-mono font-semibold text-indigo-700 whitespace-nowrap">
                        {ord.awb}
                      </td>
                      <td className="py-2 px-3 text-slate-800 font-medium truncate max-w-[160px]">
                        {ord.customerName}
                      </td>
                      <td className="py-2 px-3 text-slate-500 truncate max-w-[130px]">{ord.service}</td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{ord.destination}</td>
                      <td className="py-2 px-3 text-right font-semibold text-slate-800 whitespace-nowrap">
                        ₹{ord.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <StatusBadge status={ord.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}
