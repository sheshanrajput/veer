"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Code2, Play, Copy, Check, KeyRound, Terminal } from 'lucide-react';
import PartnerShell from '@/components/partner/PartnerShell';
import { usePartner } from '@/context/PartnerContext';

const API_ENDPOINTS = {
  label: {
    id: 'label',
    title: 'Label API',
    method: 'POST',
    path: '/v1/labels/create',
    summary: 'Generate an Air Waybill (AWB) and retrieve a thermal/A4 PDF shipping label.',
    description:
      'Creates a shipment docket under your active partner account, deducts the contracted tariff from your credit line, and returns a base64 or hosted PDF label URL.',
    params: [
      { name: 'account_no', type: 'string', req: true, desc: 'Your Veer Courier Partner Account No.' },
      { name: 'service_code', type: 'string', req: true, desc: 'e.g. VEER_PRIO_EXP, DHL_WW, FDX_IP' },
      { name: 'weight_kg', type: 'number', req: true, desc: 'Total chargeable weight in kilograms' },
      { name: 'consignee', type: 'object', req: true, desc: 'Recipient name, address, postal_code, country_code' },
    ],
    defaultPayload: JSON.stringify(
      {
        account_no: 'ACC-VR-8841',
        reference_id: 'PO-2026-991',
        service_code: 'VEER_PRIO_EXP',
        weight_kg: 4.5,
        pieces: 1,
        consignee: {
          name: 'Elena Vance',
          city: 'London',
          postal_code: 'EC2N 4BQ',
          country_code: 'GB',
        },
      },
      null,
      2
    ),
    sampleResponse: {
      status: 'success',
      awb: 'VR884109882',
      forwarding_no: 'DHL-774829551',
      label_url: 'https://cdn.veercourier.com/labels/VR884109882.pdf',
      tariff_inr: 4180.5,
    },
  },
  tracking: {
    id: 'tracking',
    title: 'Tracking API',
    method: 'GET',
    path: '/v1/tracking/{awb}',
    summary: 'Retrieve real-time milestone scans and customs clearance events for an AWB.',
    description:
      'Returns the current delivery status, estimated delivery date, and chronological scan history across origin, gateway, and destination hubs.',
    params: [
      { name: 'awb', type: 'string (path)', req: true, desc: '11-digit Veer Courier AWB number (e.g. VR884109234)' },
      { name: 'include_pod', type: 'boolean', req: false, desc: 'Include signed Proof of Delivery URL if delivered' },
    ],
    defaultPayload: JSON.stringify(
      {
        awb: 'VR884109234',
        include_pod: true,
      },
      null,
      2
    ),
    sampleResponse: {
      awb: 'VR884109234',
      status: 'In Transit',
      origin: 'AMD',
      destination: 'LHR',
      events: [
        { timestamp: '2026-12-02T14:20:00Z', location: 'Dubai DXB Gateway', description: 'Departed Transit Hub' },
        { timestamp: '2026-12-02T04:15:00Z', location: 'Mumbai BOM', description: 'Cleared Export Customs' },
      ],
    },
  },
  booking: {
    id: 'booking',
    title: 'Booking Info API',
    method: 'GET',
    path: '/v1/bookings/{awb}',
    summary: 'Fetch full commercial invoice, parcel dimensions, and billing breakdown for a booking.',
    description:
      'Ideal for ERP and WMS reconciliation. Returns shipper/consignee metadata, declared customs items, HS codes, and manifest association.',
    params: [
      { name: 'awb', type: 'string (path)', req: true, desc: 'Veer Courier AWB or Partner Reference ID' },
      { name: 'expand', type: 'string', req: false, desc: 'Comma-separated: invoice,parcels,manifest' },
    ],
    defaultPayload: JSON.stringify(
      {
        awb: 'VR884109235',
        expand: 'invoice,parcels',
      },
      null,
      2
    ),
    sampleResponse: {
      awb: 'VR884109235',
      account_no: 'ACC-VR-8841',
      booking_date: '2026-12-01',
      manifest_no: 'MNF-2026-101',
      chargeable_weight_kg: 4.2,
      billed_amount_inr: 4120.0,
      invoice_type: 'CSB-V',
    },
  },
};

function ApiDocsContent() {
  const searchParams = useSearchParams();
  const { activeCompany } = usePartner();
  const [activeKey, setActiveKey] = useState('label');
  const [payloadText, setPayloadText] = useState(API_ENDPOINTS.label.defaultPayload);
  const [liveResponse, setLiveResponse] = useState(null);
  const [latency, setLatency] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const api = searchParams.get('api');
    if (api && API_ENDPOINTS[api]) {
      setActiveKey(api);
      setPayloadText(API_ENDPOINTS[api].defaultPayload);
      setLiveResponse(null);
      setLatency(null);
    }
  }, [searchParams]);

  const endpoint = API_ENDPOINTS[activeKey];

  const handleSelectEndpoint = (key) => {
    setActiveKey(key);
    setPayloadText(API_ENDPOINTS[key].defaultPayload);
    setLiveResponse(null);
    setLatency(null);
  };

  const handleTryItOut = () => {
    try {
      const parsed = JSON.parse(payloadText);
      const ms = Math.floor(28 + Math.random() * 45);
      setLatency(ms);
      setLiveResponse({
        http_status: '200 OK',
        request_id: `req_vr_${Math.random().toString(36).slice(2, 10)}`,
        account: activeCompany.accountNo,
        echo_input: parsed,
        data: endpoint.sampleResponse,
      });
      toast.success(`200 OK (${ms}ms) from Veer Sandbox API`);
    } catch {
      toast.error('Invalid JSON in request body');
    }
  };

  const copyCurl = () => {
    const cmd = `curl -X ${endpoint.method} https://api.veercourier.com${endpoint.path} \\\n  -H "Authorization: Bearer vr_live_${activeCompany.accountNo.toLowerCase()}" \\\n  -H "Content-Type: application/json"`;
    navigator.clipboard?.writeText(cmd);
    setCopied(true);
    toast.success('cURL snippet copied');
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <PartnerShell>
      <div className="max-w-[1440px] mx-auto space-y-3.5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900">Veer Courier Developer API</h1>
            <p className="text-[11px] text-slate-500">
              RESTful JSON APIs for automated label generation, tracking &amp; ERP reconciliation
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs">
            <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
            <span className="text-slate-500">Live API Key:</span>
            <code className="font-mono font-semibold text-slate-800">
              vr_live_{activeCompany.accountNo.toLowerCase()}_9f8a
            </code>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* Sub-menu Sidebar */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-xs space-y-1">
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Core Endpoints
            </div>
            {Object.values(API_ENDPOINTS).map((ep) => {
              const active = ep.id === activeKey;
              return (
                <button
                  key={ep.id}
                  onClick={() => handleSelectEndpoint(ep.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5" />
                    {ep.title}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      ep.method === 'POST' ? 'bg-teal-100 text-teal-800' : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {ep.method}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center Documentation + Right Try It Out */}
          <div className="lg:col-span-9 grid grid-cols-1 xl:grid-cols-12 gap-3.5">
            {/* Endpoint Spec */}
            <div className="xl:col-span-6 bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        endpoint.method === 'POST' ? 'bg-teal-600 text-white' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {endpoint.method}
                    </span>
                    <code className="text-xs font-mono font-semibold text-slate-800">{endpoint.path}</code>
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 mt-1.5">{endpoint.title}</h2>
                </div>
                <button
                  onClick={copyCurl}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-600"
                >
                  {copied ? <Check className="w-3 h-3 text-teal-600" /> : <Copy className="w-3 h-3" />}
                  Copy cURL
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{endpoint.description}</p>

              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Parameters
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-lg text-xs">
                  {endpoint.params.map((p) => (
                    <div key={p.name} className="p-2.5">
                      <div className="flex items-center gap-2">
                        <code className="font-mono font-semibold text-indigo-700">{p.name}</code>
                        <span className="text-[10px] text-slate-400 font-mono">{p.type}</span>
                        {p.req && (
                          <span className="text-[9px] font-bold uppercase text-rose-600 bg-rose-50 px-1.5 rounded">
                            Required
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Try It Out + JSON Viewer */}
            <div className="xl:col-span-6 bg-[#0F172A] text-slate-200 rounded-xl border border-slate-800 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-teal-400" /> Interactive Try It Out
                </span>
                <button
                  onClick={handleTryItOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-bold transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" /> Send Request
                </button>
              </div>

              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Request JSON Payload
                </div>
                <textarea
                  rows={8}
                  value={payloadText}
                  onChange={(e) => setPayloadText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono text-[11px] text-emerald-300 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Response JSON
                  </span>
                  {latency && (
                    <span className="text-[10px] font-mono text-teal-400">
                      200 OK • {latency} ms
                    </span>
                  )}
                </div>
                <pre className="w-full max-h-52 overflow-auto bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono text-[11px] text-sky-300">
                  {JSON.stringify(liveResponse || endpoint.sampleResponse, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PartnerShell>
  );
}

export default function ApiDocsPage() {
  return (
    <Suspense fallback={null}>
      <ApiDocsContent />
    </Suspense>
  );
}
