"use client";

import React from 'react';
import { Toaster } from 'react-hot-toast';
import { PartnerProvider } from '@/context/PartnerContext';

export default function PartnerLayout({ children }) {
  return (
    <PartnerProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3200,
          style: {
            fontSize: '12px',
            fontWeight: 500,
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
          },
        }}
      />
      {children}
    </PartnerProvider>
  );
}
