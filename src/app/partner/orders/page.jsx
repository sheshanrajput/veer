"use client";

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  RotateCcw,
  Tag,
  FileText,
  Navigation,
  Pencil,
  X,
  Check,
} from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';

function PartnerOrdersContent() {
  const searchParams = useSearchParams();
  const { orders, updateOrder, setTrackingModalAwb, setLabelModalOrder } = usePartner();

  const [awbQuery, setAwbQuery] = useState('');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setAwbQuery(q);
  }, [searchParams]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [destFilter, setDestFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingOrder, setEditingOrder] = useState(null);

  const destinations = useMemo(() => {
    const set = new Set(orders.map((o) => o.destinationCountry || o.destination));
    return ['All', ...Array.from(set)];
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (awbQuery.trim()) {
        const q = awbQuery.trim().toLowerCase();
        if (
          !o.awb.toLowerCase().includes(q) &&
          !o.forwardingNo.toLowerCase().includes(q) &&
          !o.customerName.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (destFilter !== 'All' && (o.destinationCountry || o.destination) !== destFilter) return false;
      if (dateFrom && o.bookingDate < dateFrom) return false;
      if (dateTo && o.bookingDate > dateTo) return false;
      return true;
    });
  }, [orders, awbQuery, statusFilter, destFilter, dateFrom, dateTo]);

  const toggleAll = () => {
    if (selectedIds.length === filteredOrders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOrders.map((o) => o.id));
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setAwbQuery('');
    setDateFrom('');
    setDateTo('');
    setStatusFilter('All');
    setDestFilter('All');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingOrder) return;
    updateOrder(editingOrder.id, {
      customerName: editingOrder.customerName,
      product: editingOrder.product,
      destination: editingOrder.destination,
      weight: Number(editingOrder.weight),
    });
    setEditingOrder(null);
  };

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900">My Orders / Docket List</h1>
            <p className="text-[11px] text-slate-500">
              Showing {filteredOrders.length} of {orders.length} shipments
              {selectedIds.length > 0 && ` • ${selectedIds.length} selected`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                onClick={() => toast.success(`Downloaded ${selectedIds.length} selected AWB labels`)}
                className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors"
              >
                Bulk Labels ({selectedIds.length})
              </button>
            )}
            <Link
              href="/partner/orders/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create AWB
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
            <div className="lg:col-span-2">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                AWB / Forwarding / Customer
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={awbQuery}
                  onChange={(e) => setAwbQuery(e.target.value)}
                  placeholder="Search AWB, FWD or customer..."
                  className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Statuses</option>
                <option value="Booked">Booked</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Destination
                </label>
                <select
                  value={destFilter}
                  onChange={(e) => setDestFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
                >
                  {destinations.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={resetFilters}
                title="Reset Filters"
                className="mt-4 p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dense Data Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                  <th className="py-2.5 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={filteredOrders.length > 0 && selectedIds.length === filteredOrders.length}
                      onChange={toggleAll}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="py-2.5 px-3">AWB No</th>
                  <th className="py-2.5 px-3">Booking Date</th>
                  <th className="py-2.5 px-3">Forwarding No</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3">Service</th>
                  <th className="py-2.5 px-3">Origin</th>
                  <th className="py-2.5 px-3">Destination</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-slate-500 text-xs">
                      No dockets match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/90 transition-colors">
                      <td className="py-2 px-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(ord.id)}
                          onChange={() => toggleOne(ord.id)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="py-2 px-3 font-mono font-semibold text-indigo-700 whitespace-nowrap">
                        {ord.awb}
                      </td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{ord.bookingDate}</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {ord.forwardingNo}
                      </td>
                      <td className="py-2 px-3 font-medium text-slate-800 max-w-[160px] truncate">
                        {ord.customerName}
                      </td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{ord.product}</td>
                      <td className="py-2 px-3 text-slate-600 max-w-[140px] truncate">{ord.service}</td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{ord.origin}</td>
                      <td className="py-2 px-3 text-slate-700 font-medium whitespace-nowrap">{ord.destination}</td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <StatusBadge status={ord.status} />
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setLabelModalOrder(ord)}
                            title="Download Label"
                            className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          >
                            <Tag className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => toast.success(`Commercial Invoice PDF downloaded for ${ord.awb}`)}
                            title="Download Invoice"
                            className="p-1.5 rounded-md text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setTrackingModalAwb(ord.awb)}
                            title="Track Shipment"
                            className="p-1.5 rounded-md text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={ord.manifested}
                            onClick={() => setEditingOrder({ ...ord })}
                            title={ord.manifested ? 'Cannot edit manifested shipment' : 'Edit Order'}
                            className={`p-1.5 rounded-md transition-colors ${
                              ord.manifested
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Unmanifested Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Edit Docket — {editingOrder.awb}</h3>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">End Customer</label>
                <input
                  type="text"
                  required
                  value={editingOrder.customerName}
                  onChange={(e) => setEditingOrder({ ...editingOrder, customerName: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.product}
                    onChange={(e) => setEditingOrder({ ...editingOrder, product: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Weight (KG)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={editingOrder.weight}
                    onChange={(e) => setEditingOrder({ ...editingOrder, weight: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Destination</label>
                <input
                  type="text"
                  required
                  value={editingOrder.destination}
                  onChange={(e) => setEditingOrder({ ...editingOrder, destination: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </PartnerShell>
  );
}

export default function PartnerOrdersPage() {
  return (
    <Suspense fallback={null}>
      <PartnerOrdersContent />
    </Suspense>
  );
}
