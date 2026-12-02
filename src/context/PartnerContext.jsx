"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import {
  PARTNER_COMPANIES,
  INITIAL_ORDERS,
  INITIAL_MANIFESTS,
  INITIAL_INVOICES,
  INITIAL_ADDRESS_BOOK,
} from '@/data/partnerMockData';

const PartnerContext = createContext(null);

const STORAGE_KEY = 'veer_partner_portal_v1';

export function PartnerProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('partner@veercourier.com');
  const [companies, setCompanies] = useState(PARTNER_COMPANIES);
  const [activeCompanyId, setActiveCompanyId] = useState(PARTNER_COMPANIES[0].id);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [manifests, setManifests] = useState(INITIAL_MANIFESTS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [addressBook, setAddressBook] = useState(INITIAL_ADDRESS_BOOK);
  const [ratePrefill, setRatePrefill] = useState(null);

  // Global quick modals
  const [trackingModalAwb, setTrackingModalAwb] = useState(null);
  const [labelModalOrder, setLabelModalOrder] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.isAuthenticated === 'boolean') setIsAuthenticated(parsed.isAuthenticated);
        if (parsed.activeCompanyId) setActiveCompanyId(parsed.activeCompanyId);
        if (Array.isArray(parsed.companies)) setCompanies(parsed.companies);
        if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
        if (Array.isArray(parsed.manifests)) setManifests(parsed.manifests);
        if (Array.isArray(parsed.invoices)) setInvoices(parsed.invoices);
        if (Array.isArray(parsed.addressBook)) setAddressBook(parsed.addressBook);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated,
          activeCompanyId,
          companies,
          orders,
          manifests,
          invoices,
          addressBook,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [hydrated, isAuthenticated, activeCompanyId, companies, orders, manifests, invoices, addressBook]);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  const companyOrders = useMemo(
    () => orders.filter((o) => o.companyId === activeCompany.id),
    [orders, activeCompany.id]
  );

  const companyManifests = useMemo(
    () => manifests.filter((m) => m.companyId === activeCompany.id),
    [manifests, activeCompany.id]
  );

  const companyInvoices = useMemo(
    () => invoices.filter((i) => i.companyId === activeCompany.id),
    [invoices, activeCompany.id]
  );

  const companyAddresses = useMemo(
    () => addressBook.filter((a) => a.companyId === activeCompany.id),
    [addressBook, activeCompany.id]
  );

  const login = (email, password) => {
    if (
      email.trim().toLowerCase() === 'partner@veercourier.com' &&
      password === 'veer123'
    ) {
      setIsAuthenticated(true);
      setUserEmail(email.trim().toLowerCase());
      toast.success('Welcome to Veer Courier Partner Portal');
      return { ok: true };
    }
    return { ok: false, error: 'Invalid credentials. Use partner@veercourier.com / veer123' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    toast.success('Signed out securely');
  };

  const switchCompany = (companyId) => {
    const target = companies.find((c) => c.id === companyId);
    if (!target) return;
    setActiveCompanyId(companyId);
    toast.success(`Switched workspace to ${target.name}`);
  };

  const createOrder = (orderInput) => {
    const newAwb = `VR${Math.floor(884109300 + Math.random() * 899999)}`;
    const forwardingNo = `FWD-${Math.floor(100000000 + Math.random() * 899999999)}`;
    const cost = Number(orderInput.amount) || 2500;

    const newOrder = {
      id: `ord-${Date.now()}`,
      companyId: activeCompany.id,
      awb: newAwb,
      forwardingNo,
      bookingDate: orderInput.bookingDate || new Date().toISOString().slice(0, 10),
      customerName: orderInput.customerName || 'End Customer',
      customerPhone: orderInput.customerPhone || '+1 555 0100',
      product: orderInput.product || 'Non-Dox Commercial',
      service: orderInput.service || 'Veer Priority Express',
      origin: orderInput.origin || activeCompany.defaultHub.split(' - ')[0],
      destination: orderInput.destination || 'London, UK',
      destinationCountry: orderInput.destinationCountry || 'United Kingdom',
      status: 'Booked',
      weight: Number(orderInput.weight) || 1,
      pieces: Number(orderInput.pieces) || 1,
      amount: cost,
      manifested: false,
      manifestNo: null,
      events: [
        {
          event: 'AWB Created via Partner Portal',
          location: activeCompany.defaultHub,
          time: new Date().toISOString().slice(0, 16).replace('T', ' '),
          status: 'Booked',
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Real-time credit & balance update
    setCompanies((prev) =>
      prev.map((c) =>
        c.id === activeCompany.id
          ? {
              ...c,
              availableCredit: Math.max(0, Number((c.availableCredit - cost).toFixed(2))),
              balance: Number((c.balance + cost).toFixed(2)),
            }
          : c
      )
    );

    toast.success(`AWB Created: ${newAwb}`);
    return newOrder;
  };

  const updateOrder = (orderId, updates) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o))
    );
    toast.success('Order updated successfully');
  };

  const createManifest = ({ manifestNo, date, originHub, destinationHub, bags, awbList }) => {
    const selectedOrders = orders.filter((o) => awbList.includes(o.awb));
    const totalWeight = selectedOrders.reduce((sum, o) => sum + Number(o.weight || 0), 0);

    const newManifest = {
      id: `mnf-${Date.now()}`,
      companyId: activeCompany.id,
      manifestNo,
      date,
      originHub,
      destinationHub,
      bags: Number(bags) || 1,
      totalWeight: Number(totalWeight.toFixed(2)),
      awbs: awbList,
      status: 'Handed Over',
    };

    setManifests((prev) => [newManifest, ...prev]);
    setOrders((prev) =>
      prev.map((o) =>
        awbList.includes(o.awb)
          ? {
              ...o,
              manifested: true,
              manifestNo,
              status: o.status === 'Booked' ? 'In Transit' : o.status,
              events: [
                {
                  event: `Manifested (${manifestNo})`,
                  location: originHub,
                  time: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  status: 'In Transit',
                },
                ...(o.events || []),
              ],
            }
          : o
      )
    );

    toast.success(`Manifest ${manifestNo} created with ${awbList.length} AWB(s)`);
    return newManifest;
  };

  const saveAddress = (addr) => {
    const newAddr = {
      ...addr,
      id: `addr-${Date.now()}`,
      companyId: activeCompany.id,
    };
    setAddressBook((prev) => [newAddr, ...prev]);
    toast.success(`Address Saved: ${addr.label || addr.name}`);
    return newAddr;
  };

  const findOrderByAwb = (query) => {
    const q = (query || '').trim().toLowerCase();
    if (!q) return null;
    return (
      orders.find(
        (o) =>
          o.awb.toLowerCase() === q ||
          o.forwardingNo.toLowerCase() === q ||
          o.awb.toLowerCase().includes(q)
      ) || null
    );
  };

  const value = {
    hydrated,
    isAuthenticated,
    userEmail,
    login,
    logout,
    companies,
    activeCompany,
    switchCompany,
    orders: companyOrders,
    allOrders: orders,
    createOrder,
    updateOrder,
    manifests: companyManifests,
    createManifest,
    invoices: companyInvoices,
    addressBook: companyAddresses,
    saveAddress,
    ratePrefill,
    setRatePrefill,
    trackingModalAwb,
    setTrackingModalAwb,
    labelModalOrder,
    setLabelModalOrder,
    findOrderByAwb,
  };

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
}

export function usePartner() {
  const ctx = useContext(PartnerContext);
  if (!ctx) throw new Error('usePartner must be used within PartnerProvider');
  return ctx;
}
