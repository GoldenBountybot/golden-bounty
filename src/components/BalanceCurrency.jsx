import React from 'react';
import { isPartnerMode } from '@/lib/partnerMode';

// GRAM coin mark — the currency shown by partner (B2B) apps instead of '$'.
export function GramMark({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-0.18em', marginRight: 2 }}>
      <circle cx="10" cy="10" r="9.2" fill="#1c1710" stroke="#d6b262" strokeWidth="1.4" />
      <circle cx="10" cy="10" r="7.4" fill="none" stroke="#8a6d33" strokeWidth="0.6" />
      <text x="10" y="13.8" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f5c542" fontFamily="Arial, Helvetica, sans-serif">G</text>
    </svg>
  );
}

// Balance amount with currency sign: "$12.34" in our own app; in partner (B2B)
// mode the GRAM coin mark replaces the "$" prefix. Purely visual — the numeric
// value is identical in both modes, so nothing changes in our own app.
export default function BalanceCurrency({ value }) {
  const v = Number(value || 0).toFixed(2);
  if (isPartnerMode()) {
    return (
      <>
        <GramMark className="w-3.5 h-3.5" />
        {v}
      </>
    );
  }
  return <>${v}</>;
}
