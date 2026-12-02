"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Database,
  Receipt,
  Calculator,
  Landmark,
  BarChart3,
  Newspaper,
  User,
  LifeBuoy,
  LogOut,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  Wallet,
  CreditCard,
  Hash,
  Check,
  Menu,
  X,
  Truck,
} from 'lucide-react';
import { usePartner } from '@/context/PartnerContext';
import { PartnerModals } from './PartnerModals';

export default function PartnerShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    isAuthenticated,
    userEmail,
    logout,
    companies,
    activeCompany,
    switchCompany,
    setTrackingModalAwb,
  } = usePartner();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [openMenus, setOpenMenus] = useState({
    orders: pathname.startsWith('/partner/orders'),
    manifest: pathname.startsWith('/partner/manifests'),
    invoices: pathname.startsWith('/partner/invoices'),
    accounts: pathname.startsWith('/partner/accounts'),
    report: pathname.startsWith('/partner/reports'),
    apidocs: pathname.startsWith('/partner/api-docs'),
  });
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/partner');
    }
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCompanyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          Loading Veer Partner Portal...
        </div>
      </div>
    );
  }

  const toggleMenu = (key) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenMenus((prev) => ({ ...prev, [key]: true }));
      return;
    }
    setOpenMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTrack = (e) => {
    e?.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    setTrackingModalAwb(q);
  };

  const handleSearchOrders = () => {
    const q = globalSearch.trim();
    if (!q) return;
    router.push(`/partner/orders?q=${encodeURIComponent(q)}`);
  };

  const formatINR = (val) =>
    '₹' + Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const MENU_GROUPS = [
    {
      type: 'link',
      label: 'Dashboard',
      href: '/partner/dashboard',
      icon: LayoutDashboard,
    },
    {
      type: 'group',
      key: 'orders',
      label: 'Orders',
      icon: FileText,
      active: pathname.startsWith('/partner/orders'),
      children: [
        { label: 'New Booking', href: '/partner/orders/new' },
        { label: 'All AWB Entry', href: '/partner/orders' },
        { label: 'HS Code Finder', href: '/partner/orders/hs-code-finder' },
      ],
    },
    {
      type: 'group',
      key: 'manifest',
      label: 'Manifest',
      icon: Database,
      active: pathname.startsWith('/partner/manifests'),
      children: [
        { label: 'New Transfer Manifest', href: '/partner/manifests?tab=new' },
        { label: 'All Transfer Manifests', href: '/partner/manifests?tab=all' },
      ],
    },
    {
      type: 'group',
      key: 'invoices',
      label: 'Invoices',
      icon: Receipt,
      active: pathname.startsWith('/partner/invoices'),
      children: [{ label: 'All Invoices', href: '/partner/invoices' }],
    },
    {
      type: 'link',
      label: 'Rate Cals',
      href: '/partner/rate-calculator',
      icon: Calculator,
    },
    {
      type: 'group',
      key: 'accounts',
      label: 'Accounts',
      icon: Landmark,
      active: pathname.startsWith('/partner/accounts'),
      children: [
        { label: 'Customer Credit/Debit', href: '/partner/accounts/credit-debit' },
        { label: 'Receipt', href: '/partner/accounts/receipts' },
        { label: 'LEDGER', href: '/partner/accounts/ledger' },
        { label: 'Outstanding', href: '/partner/accounts/outstanding' },
      ],
    },
    {
      type: 'group',
      key: 'report',
      label: 'Report',
      icon: BarChart3,
      active: pathname.startsWith('/partner/reports'),
      children: [{ label: 'TRACKING REPORT', href: '/partner/reports/tracking' }],
    },
    {
      type: 'group',
      key: 'apidocs',
      label: 'API Docs',
      icon: Newspaper,
      active: pathname.startsWith('/partner/api-docs'),
      children: [
        { label: 'Label API', href: '/partner/api-docs?api=label' },
        { label: 'Tracking API', href: '/partner/api-docs?api=tracking' },
        { label: 'Booking Info API', href: '/partner/api-docs?api=booking' },
      ],
    },
    {
      type: 'link',
      label: activeCompany.name,
      href: '/partner/profile',
      icon: User,
    },
    {
      type: 'link',
      label: 'Support',
      href: '/partner/support',
      icon: LifeBuoy,
    },
  ];

  return (
    <div className="h-screen w-full flex bg-[#F8FAFC] text-slate-900 overflow-hidden">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-[#0F172A] text-slate-300 border-r border-slate-800 transition-all duration-200 ease-in-out ${
          collapsed ? 'w-[68px]' : 'w-[236px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-14 flex items-center justify-between px-3.5 border-b border-slate-800/80 shrink-0">
          <Link href="/partner/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-950/50">
              <Truck className="w-4 h-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="text-sm font-bold text-white tracking-tight truncate">Veer Courier</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-400">Partner Portal</div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links with Collapsible Sub-menus */}
        <nav className="flex-1 py-2.5 px-2.5 space-y-0.5 overflow-y-auto scrollbar-none">
          {MENU_GROUPS.map((item) => {
            const Icon = item.icon;
            if (item.type === 'link') {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-950/50'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            }

            const isOpen = openMenus[item.key];
            return (
              <div key={item.key} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleMenu(item.key)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                    item.active
                      ? 'bg-indigo-600/90 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${item.active ? 'text-white' : 'text-slate-400'}`} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  )}
                </button>
                {!collapsed && isOpen && (
                  <div className="pl-8 pr-1 py-0.5 space-y-0.5">
                    {item.children.map((sub) => {
                      const baseHref = sub.href.split('?')[0];
                      const subActive = pathname === baseHref && !sub.href.includes('?');
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors truncate ${
                            subActive
                              ? 'text-teal-300 bg-slate-800/70 font-semibold'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Logout */}
        <div className="p-2.5 border-t border-slate-800/80 shrink-0">
          <button
            onClick={() => {
              logout();
              router.push('/partner');
            }}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 z-30">
          {/* Left: Mobile menu + Global AWB Search & Track */}
          <div className="flex items-center gap-2 flex-1 max-w-lg">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-4 h-4" />
            </button>
            <form onSubmit={handleTrack} className="flex items-center gap-1.5 flex-1">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="AWB NO. / FORWARDING NO."
                  className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <button
                type="button"
                onClick={handleSearchOrders}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
              >
                Search
              </button>
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
              >
                Track
              </button>
            </form>
          </div>

          {/* Right: Real-Time Account Metrics & Multi-Tenant Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden xl:flex items-center gap-3 bg-slate-50 border border-slate-200/90 rounded-lg px-3 py-1">
              <div className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-teal-600" />
                <div className="leading-none">
                  <span className="text-[10px] text-slate-500 block">Available Credit Limit</span>
                  <span className="text-xs font-bold text-teal-700">{formatINR(activeCompany.availableCredit)}</span>
                </div>
              </div>
              <div className="w-px h-6 bg-slate-200" />
              <div className="flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-indigo-600" />
                <div className="leading-none">
                  <span className="text-[10px] text-slate-500 block">Balance</span>
                  <span className="text-xs font-bold text-slate-800">{formatINR(activeCompany.balance)}</span>
                </div>
              </div>
              <div className="w-px h-6 bg-slate-200" />
              <div className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-slate-400" />
                <div className="leading-none">
                  <span className="text-[10px] text-slate-500 block">Account No.</span>
                  <span className="text-xs font-mono font-semibold text-slate-700">{activeCompany.accountNo}</span>
                </div>
              </div>
            </div>

            <div className="hidden md:flex xl:hidden items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px]">
              <span className="text-slate-500">Credit:</span>
              <span className="font-bold text-teal-700">{formatINR(activeCompany.availableCredit)}</span>
              <span className="text-slate-300">|</span>
              <span className="font-mono font-semibold text-slate-700">{activeCompany.accountNo}</span>
            </div>

            {/* Multi-Tenant Company / Profile Switcher */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setCompanyDropdownOpen((o) => !o)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
              >
                <div className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                  {activeCompany.shortName.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight max-w-[140px]">
                  <div className="text-xs font-semibold text-slate-800 truncate">{activeCompany.shortName}</div>
                  <div className="text-[10px] text-slate-500 truncate">{activeCompany.tier}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {companyDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-72 bg-white rounded-xl border border-slate-200 shadow-xl py-2 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Signed in as
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">{userEmail}</div>
                  </div>

                  <div className="px-3.5 pt-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3 h-3" /> Switch Partner Entity
                  </div>
                  <div className="px-1.5 space-y-0.5">
                    {companies.map((comp) => {
                      const selected = comp.id === activeCompany.id;
                      return (
                        <button
                          key={comp.id}
                          onClick={() => {
                            switchCompany(comp.id);
                            setCompanyDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors ${
                            selected ? 'bg-indigo-50 text-indigo-900' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{comp.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {comp.accountNo} • Credit: {formatINR(comp.availableCredit)}
                            </div>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-100 px-1.5 space-y-0.5">
                    <Link
                      href="/partner/profile"
                      onClick={() => setCompanyDropdownOpen(false)}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <User className="w-3.5 h-3.5" /> Customer Profile
                    </Link>
                    <button
                      onClick={() => {
                        setCompanyDropdownOpen(false);
                        logout();
                        router.push('/partner');
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {children}
        </main>
      </div>

      {/* Global Tracking & Label Modals */}
      <PartnerModals />
    </div>
  );
}
