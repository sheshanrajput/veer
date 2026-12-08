"use client";

import React, { useState, useEffect } from 'react';
import { X, Printer, Download, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePartner } from '@/context/PartnerContext';

export function StatusBadge({ status }) {
  const styles = {
    Booked: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'In Transit': 'bg-amber-50 text-amber-700 border-amber-200',
    'Out for Delivery': 'bg-sky-50 text-sky-700 border-sky-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Pending: 'bg-rose-50 text-rose-700 border-rose-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
    'Handed Over': 'bg-teal-50 text-teal-700 border-teal-200',
    'IRN Generated': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}

export function PartnerModals() {
  const {
    trackingModalAwb,
    setTrackingModalAwb,
    labelModalOrder,
    setLabelModalOrder,
    findOrderByAwb,
    activeCompany,
  } = usePartner();

  const localOrder = trackingModalAwb ? findOrderByAwb(trackingModalAwb) : null;
  const [liveApiOrder, setLiveApiOrder] = useState(null);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(() => {
    let active = true;
    if (!trackingModalAwb || localOrder) {
      setLiveApiOrder(null);
      setLoadingLive(false);
      return;
    }

    setLoadingLive(true);
    setLiveApiOrder(null);

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackingNumber: trackingModalAwb }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.trackDetails?.[0]) return;
        const d = data.trackDetails[0];
        setLiveApiOrder({
          awb: d.Awbno || trackingModalAwb,
          bookingDate: d.Shipdate ? String(d.Shipdate).slice(0, 10) : '—',
          status: d.Status || 'In Transit',
          destination: d.Destination || d.Sector || '—',
          customerName: d.Consignee || d.CustomerName || '—',
          partnerCustomer: d.CustomerName || '',
          forwardingNo: d.FwdAwbNo || '—',
          pieces: d.Pieces || 1,
          weight: d.Weight || '—',
          product: d.Service || 'International Courier',
          service: 'Live Carrier API',
          events: (data.Event || []).map((ev) => ({
            time: `${ev.EventDate || ''} ${ev.EventTime || ''}`.trim(),
            location: ev.Location || 'Transit Hub',
            event: ev.EventDescription || ev.EventCode || 'Update',
          })),
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingLive(false);
      });

    return () => {
      active = false;
    };
  }, [trackingModalAwb, localOrder]);

  const trackedOrder = localOrder || liveApiOrder;

  return (
    <>
      {/* Live Tracking Modal */}
      {trackingModalAwb && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3 bg-indigo-600 text-white">
              <h3 className="text-xs font-bold uppercase tracking-wider">Tracking Details</h3>
              <button
                onClick={() => setTrackingModalAwb(null)}
                className="p-1 rounded-md text-white/80 hover:text-white hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              {loadingLive ? (
                <div className="text-center py-10">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
                  <p className="text-xs font-medium text-slate-600">
                    Fetching live tracking from carrier APIs for <span className="font-mono font-bold">{trackingModalAwb}</span>...
                  </p>
                </div>
              ) : !trackedOrder ? (
                <div className="text-center py-8">
                  <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">
                    No shipment found for &ldquo;{trackingModalAwb}&rdquo;
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Try a working demo AWB:
                  </p>
                  <div className="flex items-center justify-center gap-2 mt-2.5">
                    {['VR884109234', 'VR884109235', 'VR884109236'].map((demoAwb) => (
                      <button
                        key={demoAwb}
                        type="button"
                        onClick={() => setTrackingModalAwb(demoAwb)}
                        className="px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-mono text-xs font-semibold border border-indigo-200 transition-colors"
                      >
                        {demoAwb}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Bold AWB Tracking Heading */}
                  <div className="border-b-2 border-slate-700 pb-2 flex items-center justify-between">
                    <h4 className="text-base font-extrabold text-indigo-800 tracking-tight uppercase">
                      AWB TRACKING: {trackedOrder.awb}
                    </h4>
                    <StatusBadge status={trackedOrder.status} />
                  </div>

                  {/* 2-Column Structured Details Table */}
                  <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                    <table className="w-full border-collapse">
                      <tbody className="divide-y divide-slate-200">
                        <tr>
                          <td className="w-1/4 py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Booking Date
                          </td>
                          <td className="w-1/4 py-2 px-3 text-slate-800 border-r border-slate-200">
                            {trackedOrder.bookingDate}
                          </td>
                          <td className="w-1/4 py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Status
                          </td>
                          <td className="w-1/4 py-2 px-3 font-bold text-slate-900 uppercase">
                            {trackedOrder.status}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Destination
                          </td>
                          <td className="py-2 px-3 text-slate-800 uppercase border-r border-slate-200">
                            {trackedOrder.destination}
                          </td>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Delivery Date
                          </td>
                          <td className="py-2 px-3 text-slate-800">
                            {trackedOrder.status === 'Delivered' ? trackedOrder.events?.[0]?.time?.split(' ')[0] : '—'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Consignee Name
                          </td>
                          <td className="py-2 px-3 text-slate-800 uppercase border-r border-slate-200">
                            {trackedOrder.customerName}
                          </td>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Delivery Time
                          </td>
                          <td className="py-2 px-3 text-slate-800">
                            {trackedOrder.status === 'Delivered' ? trackedOrder.events?.[0]?.time?.split(' ')[1] : '—'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Forwarding No.
                          </td>
                          <td className="py-2 px-3 font-mono text-slate-800 border-r border-slate-200">
                            {trackedOrder.forwardingNo}
                          </td>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Receiver Name
                          </td>
                          <td className="py-2 px-3 text-slate-800">
                            {trackedOrder.status === 'Delivered' ? trackedOrder.customerName.split('(')[0].trim() : '—'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            View POD
                          </td>
                          <td className="py-2 px-3 border-r border-slate-200">
                            {trackedOrder.status === 'Delivered' ? (
                              <button
                                onClick={() => toast.success(`POD downloaded for ${trackedOrder.awb}`)}
                                className="text-teal-700 hover:underline font-semibold"
                              >
                                Download POD
                              </button>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            No. Of Pieces
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-900">
                            {trackedOrder.pieces}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Expected Delivery Date
                          </td>
                          <td className="py-2 px-3 text-slate-800 border-r border-slate-200">
                            {trackedOrder.status === 'Delivered' ? 'Delivered' : '2026-12-06'}
                          </td>
                          <td className="py-2 px-3 bg-indigo-50/60 font-semibold text-indigo-800 border-r border-slate-200">
                            Chargeable Wt.
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-900">
                            {trackedOrder.weight} KG
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Event History Table */}
                  <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-2 px-3">Event Date</th>
                          <th className="py-2 px-3">Event Time</th>
                          <th className="py-2 px-3">Event Location</th>
                          <th className="py-2 px-3">Event Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {(trackedOrder.events || []).map((ev, idx) => {
                          const [evDate, evTime] = (ev.time || '').split(' ');
                          return (
                            <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-100/80' : 'bg-white'}>
                              <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">{evDate || '—'}</td>
                              <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{evTime || '—'}</td>
                              <td className="py-2 px-3 text-slate-800 uppercase whitespace-nowrap">{ev.location}</td>
                              <td className="py-2 px-3 text-slate-800 uppercase">{ev.event}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Shipment Type Bar */}
                  <div className="bg-[#1E3A5F] text-white px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-between">
                    <span>SHIPMENT TYPE : {trackedOrder.product}</span>
                    <span className="text-teal-300 font-semibold text-[11px]">{trackedOrder.service}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shipping Label Modal */}
      {labelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">AWB Shipping Label</h3>
              <button
                onClick={() => setLabelModalOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4">
              <div className="border-2 border-slate-900 rounded-lg p-4 bg-white text-slate-900 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                  <div>
                    <div className="text-base font-extrabold tracking-tight text-indigo-700">VEER COURIER</div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">{labelModalOrder.service}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500">ACCT: {activeCompany.accountNo}</div>
                    <div className="font-bold text-sm">{labelModalOrder.origin.split(' ')[0]} → {labelModalOrder.destination.split(',')[0].toUpperCase()}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-b border-slate-300 pb-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Shipper</div>
                    <div className="font-semibold">{activeCompany.name}</div>
                    <div className="text-[11px] text-slate-600">{activeCompany.defaultHub}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Consignee</div>
                    <div className="font-semibold">{labelModalOrder.customerName}</div>
                    <div className="text-[11px] text-slate-600">{labelModalOrder.destination}</div>
                    <div className="text-[11px] text-slate-600">{labelModalOrder.customerPhone}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2 rounded border border-slate-200">
                  <div>
                    <div className="text-[10px] text-slate-500">WEIGHT</div>
                    <div className="font-bold">{labelModalOrder.weight} KG</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">PIECES</div>
                    <div className="font-bold">{labelModalOrder.pieces} PCS</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">DATE</div>
                    <div className="font-bold">{labelModalOrder.bookingDate}</div>
                  </div>
                </div>

                {/* Barcode representation */}
                <div className="pt-1 text-center">
                  <div className="flex justify-center items-end gap-[2px] h-11 px-4">
                    {Array.from({ length: 42 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-slate-900"
                        style={{
                          width: i % 3 === 0 ? '3px' : i % 2 === 0 ? '2px' : '1px',
                          height: i % 5 === 0 ? '44px' : '38px',
                        }}
                      />
                    ))}
                  </div>
                  <div className="font-mono font-bold text-sm tracking-widest mt-1">{labelModalOrder.awb}</div>
                  <div className="text-[10px] text-slate-500 font-mono">FWD: {labelModalOrder.forwardingNo}</div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 mt-4">
                <button
                  onClick={() => {
                    toast.success(`Label PDF downloaded for ${labelModalOrder.awb}`);
                    setLabelModalOrder(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  onClick={() => {
                    toast.success(`Sent ${labelModalOrder.awb} label to printer`);
                    setLabelModalOrder(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Label
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
