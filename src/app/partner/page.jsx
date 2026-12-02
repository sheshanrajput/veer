"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Truck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Globe,
  Zap,
  Copy,
  Check,
} from 'lucide-react';
import { usePartner } from '@/context/PartnerContext';

export default function PartnerLoginPage() {
  const router = useRouter();
  const { hydrated, isAuthenticated, login } = usePartner();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace('/partner/dashboard');
    }
  }, [hydrated, isAuthenticated, router]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (res.ok) {
      router.push('/partner/dashboard');
    } else {
      setError(res.error);
    }
  };

  const fillDemo = () => {
    setEmail('partner@veercourier.com');
    setPassword('veer123');
    setError('');
  };

  const copyDemo = () => {
    navigator.clipboard?.writeText('partner@veercourier.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen lg:h-screen w-full grid lg:grid-cols-12 bg-[#F8FAFC]">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#0F172A] text-white p-10 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-500 flex items-center justify-center shadow-lg">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">Veer Courier</div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-teal-400">
              B2B Partner Portal
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            Enterprise Multi-Tenant Logistics Platform
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Ship globally with unified rates, manifests &amp; live tracking.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Built for B2B exporters, e-commerce brands, and freight partners. Generate AWBs, compare live carrier tariffs, and automate customs billing from one workspace.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/70">
              <Globe className="w-4 h-4 text-teal-400 mb-1.5" />
              <div className="text-xs font-semibold text-white">220+ Destinations</div>
              <div className="text-[11px] text-slate-400 mt-0.5">DHL, FedEx, UPS &amp; Veer Air</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/70">
              <Zap className="w-4 h-4 text-indigo-400 mb-1.5" />
              <div className="text-xs font-semibold text-white">Instant AWB &amp; API</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Sub-second label &amp; tracking</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800 pt-4">
          <span>© 2026 Veer Courier Logistics Pvt. Ltd.</span>
          <span className="text-slate-500">v2.4 Partner Edition</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-5">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 flex items-center justify-center text-white">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">Veer Courier</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-600">Partner Portal</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Partner Sign In</h2>
              <p className="text-xs text-slate-500 mt-1">
                Access your shipments, credit balance, manifests &amp; API keys.
              </p>
            </div>

            {/* Visible Demo Credentials Box */}
            <div className="rounded-xl bg-indigo-50/80 border border-indigo-200/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">
                  Demo Credentials
                </span>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="text-[11px] font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-0.5 rounded-md transition-colors"
                >
                  Auto-Fill Demo
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-indigo-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Demo ID</span>
                    <span className="font-mono font-semibold text-slate-800">partner@veercourier.com</span>
                  </div>
                  <button
                    type="button"
                    onClick={copyDemo}
                    className="p-1 text-slate-400 hover:text-indigo-600"
                    title="Copy Demo ID"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-indigo-100">
                  <span className="text-[10px] text-slate-400 block">Demo Password</span>
                  <span className="font-mono font-semibold text-slate-800">veer123</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email / Partner User ID
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partner@veercourier.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                Login to Partner Portal
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
