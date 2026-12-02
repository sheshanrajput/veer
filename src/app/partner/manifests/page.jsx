"use client";

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  ClipboardList,
  ScanLine,
  Plus,
  Trash2,
  Download,
  Printer,
  Search,
  CheckCircle2,
} from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { StatusBadge } from '@/components/partner/PartnerModals';
import { usePartner } from '@/context/PartnerContext';

function ManifestsContent() {
  const searchParams = useSearchParams();
  const { activeCompany, orders, manifests, createManifest } = usePartner();

  const [tab, setTab] = useState('new'); // 'new' | 'all'

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'new' || t === 'all') setTab(t);
  }, [searchParams]);

  // New Transfer Manifest State
  const [manifestDate, setManifestDate] = useState(new Date().toISOString().slice(0, 10));
  const [manifestNo, setManifestNo] = useState(`MNF-2026-${Math.floor(105 + Math.random() * 800)}`);
  const [originHub, setOriginHub] = useState(activeCompany.defaultHub);
  const [destHub, setDestHub] = useState('BOM - Mumbai Gateway');
  const [bags, setBags] = useState(2);
  const [scanInput, setScanInput] = useState('');
  const [scannedAwbs, setScannedAwbs] = useState([]);

  // All Manifests Filters
  const [searchManifestNo, setSearchManifestNo] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterHub, setFilterHub] = useState('All');

  const unmanifestedOrders = useMemo(
    () => orders.filter((o) => !o.manifested && !scannedAwbs.includes(o.awb)),
    [orders, scannedAwbs]
  );

  const scannedOrderDetails = useMemo(
    () => scannedAwbs.map((awb) => orders.find((o) => o.awb === awb)).filter(Boolean),
    [scannedAwbs, orders]
  );

  const handleScanAdd = (e) => {
    e?.preventDefault();
    const code = scanInput.trim().toUpperCase();
    if (!code) return;
    const found = orders.find((o) => o.awb.toUpperCase() === code);
    if (!found) {
      toast.error(`AWB ${code} not found in ${activeCompany.shortName}`);
      return;
    }
    if (found.manifested) {
      toast.error(`AWB ${code} is already manifested (${found.manifestNo})`);
      return;
    }
    if (scannedAwbs.includes(found.awb)) {
      toast.error(`AWB ${code} already added to this manifest`);
      return;
    }
    setScannedAwbs((prev) => [...prev, found.awb]);
    setScanInput('');
    toast.success(`Scanned ${found.awb}`);
  };

  const handleCreateManifest = () => {
    if (scannedAwbs.length === 0) {
      toast.error('Please scan or add at least one AWB');
      return;
    }
    createManifest({
      manifestNo,
      date: manifestDate,
      originHub,
      destinationHub: destHub,
      bags,
      awbList: scannedAwbs,
    });
    setScannedAwbs([]);
    setManifestNo(`MNF-2026-${Math.floor(105 + Math.random() * 800)}`);
    setTab('all');
  };

  const hubs = useMemo(() => {
    const s = new Set();
    manifests.forEach((m) => {
      s.add(m.originHub);
      s.add(m.destinationHub);
    });
    return ['All', ...Array.from(s)];
  }, [manifests]);

  const filteredManifests = useMemo(() => {
    return manifests.filter((m) => {
      if (searchManifestNo && !m.manifestNo.toLowerCase().includes(searchManifestNo.toLowerCase())) {
        return false;
      }
      if (filterDate && m.date !== filterDate) return false;
      if (filterHub !== 'All' && m.originHub !== filterHub && m.destinationHub !== filterHub) {
        return false;
      }
      return true;
    });
  }, [manifests, searchManifestNo, filterDate, filterHub]);

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        {/* Header + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900">Manifest Management</h1>
            <p className="text-[11px] text-slate-500">
              Create handover manifests for pickup &amp; download bag-level dispatch sheets
            </p>
          </div>
          <div className="inline-flex bg-white border border-slate-200 rounded-lg p-0.5 shadow-xs">
            <button
              onClick={() => setTab('new')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                tab === 'new' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              New Transfer Manifest
            </button>
            <button
              onClick={() => setTab('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                tab === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Manifests ({manifests.length})
            </button>
          </div>
        </div>

        {tab === 'new' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left: Manifest Config & Scan */}
            <div className="lg:col-span-4 space-y-3">
              <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-3 text-xs">
                <h2 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <ClipboardList className="w-3.5 h-3.5 text-indigo-600" /> Manifest Header
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Manifest No
                    </label>
                    <input
                      type="text"
                      value={manifestNo}
                      onChange={(e) => setManifestNo(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Handover Date
                    </label>
                    <input
                      type="date"
                      value={manifestDate}
                      onChange={(e) => setManifestDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Origin Hub
                    </label>
                    <select
                      value={originHub}
                      onChange={(e) => setOriginHub(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      <option>AMD - Ahmedabad Hub</option>
                      <option>BOM - Mumbai Hub</option>
                      <option>DEL - Delhi NCR Hub</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Destination Hub
                    </label>
                    <select
                      value={destHub}
                      onChange={(e) => setDestHub(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      <option>BOM - Mumbai Gateway</option>
                      <option>DXB - Dubai Air Hub</option>
                      <option>DEL - Delhi Air Cargo</option>
                      <option>FRA - Frankfurt Hub</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Number of Bags
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={bags}
                      onChange={(e) => setBags(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Pick Unmanifested AWBs */}
              <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-2">
                <div className="text-[11px] font-bold text-slate-700">
                  Unmanifested AWBs ({unmanifestedOrders.length})
                </div>
                {unmanifestedOrders.length === 0 ? (
                  <p className="text-[11px] text-slate-400">All current AWBs are manifested or staged.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {unmanifestedOrders.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/70 text-xs"
                      >
                        <div>
                          <div className="font-mono font-semibold text-indigo-700">{o.awb}</div>
                          <div className="text-[10px] text-slate-500">
                            {o.destination} • {o.weight} kg • {o.pieces} pcs
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setScannedAwbs((prev) => [...prev, o.awb])}
                          className="p-1.5 rounded-md bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                          title="Add to Manifest"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Add/Scan AWB Table */}
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between space-y-3">
              <div className="space-y-3">
                <form onSubmit={handleScanAdd} className="flex gap-2">
                  <div className="relative flex-1">
                    <ScanLine className="w-4 h-4 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={scanInput}
                      onChange={(e) => setScanInput(e.target.value)}
                      placeholder="Scan barcode or enter AWB No. (e.g. VR884109236) and press Enter..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    Add AWB
                  </button>
                </form>

                <div className="overflow-x-auto border border-slate-200/80 rounded-lg">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-2 px-3">AWB</th>
                        <th className="py-2 px-3">Weight (KG)</th>
                        <th className="py-2 px-3">Pcs</th>
                        <th className="py-2 px-3">Destination</th>
                        <th className="py-2 px-3 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {scannedOrderDetails.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-slate-400">
                            Scan an AWB above or click <strong>+</strong> on an unmanifested AWB to stage it.
                          </td>
                        </tr>
                      ) : (
                        scannedOrderDetails.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{o.awb}</td>
                            <td className="py-2 px-3 font-medium text-slate-800">{o.weight} kg</td>
                            <td className="py-2 px-3 text-slate-600">{o.pieces}</td>
                            <td className="py-2 px-3 text-slate-700">{o.destination}</td>
                            <td className="py-2 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => setScannedAwbs((prev) => prev.filter((x) => x !== o.awb))}
                                className="p-1 text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="text-xs text-slate-600">
                  Total Staged: <strong>{scannedOrderDetails.length} AWBs</strong> •{' '}
                  <strong>
                    {scannedOrderDetails.reduce((s, o) => s + Number(o.weight || 0), 0).toFixed(2)} kg
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={handleCreateManifest}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Generate Transfer Manifest
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* All Manifests List View */
          <div className="space-y-3">
            <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchManifestNo}
                  onChange={(e) => setSearchManifestNo(e.target.value)}
                  placeholder="Filter by Manifest No..."
                  className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
              <select
                value={filterHub}
                onChange={(e) => setFilterHub(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              >
                {hubs.map((h) => (
                  <option key={h} value={h}>{h === 'All' ? 'All Hubs' : h}</option>
                ))}
              </select>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3">Manifest No</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Origin → Destination Hub</th>
                      <th className="py-2.5 px-3">AWBs</th>
                      <th className="py-2.5 px-3">Bags</th>
                      <th className="py-2.5 px-3">Total Weight</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredManifests.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{m.manifestNo}</td>
                        <td className="py-2 px-3 text-slate-600">{m.date}</td>
                        <td className="py-2 px-3 font-medium text-slate-800">
                          {m.originHub} → {m.destinationHub}
                        </td>
                        <td className="py-2 px-3 font-semibold">{m.awbs.length}</td>
                        <td className="py-2 px-3">{m.bags}</td>
                        <td className="py-2 px-3 font-semibold">{m.totalWeight} kg</td>
                        <td className="py-2 px-3">
                          <StatusBadge status={m.status} />
                        </td>
                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => toast.success(`Manifest Downloaded: ${m.manifestNo}.pdf`)}
                            title="Download Manifest"
                            className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => toast.success(`Manifest ${m.manifestNo} sent to printer`)}
                            title="Print Manifest"
                            className="p-1.5 rounded-md text-slate-500 hover:text-teal-600 hover:bg-teal-50 ml-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </PartnerShell>
  );
}

export default function ManifestsPage() {
  return (
    <Suspense fallback={null}>
      <ManifestsContent />
    </Suspense>
  );
}
