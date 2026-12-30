'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { CONSENT_KEY, GA_ID, META_PIXEL_ID } from '@/lib/analytics';

export function Analytics() {
  const [consent, setConsent] = useState(null); // null until read, then 'ask' | 'yes' | 'no'

  useEffect(() => {
    setConsent(localStorage.getItem(CONSENT_KEY) || 'ask');
  }, []);

  if ((!GA_ID && !META_PIXEL_ID) || consent === null || consent === 'no') return null;

  const choose = (value) => {
    localStorage.setItem(CONSENT_KEY, value);
    setConsent(value);
  };

  if (consent === 'ask') {
    return (
      <div
        role="region"
        aria-label="Cookie choice"
        className="fixed inset-x-0 bottom-0 z-70 bg-white border-t border-beige px-4 py-4 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <p className="text-sm text-muted">
          May we use analytics cookies to see how the shop is used?{' '}
          <Link href="/privacy-policy" className="underline text-charcoal">
            Privacy policy
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => choose('no')} className="btn btn-outline">
            Decline
          </button>
          <button type="button" onClick={() => choose('yes')} className="btn btn-primary">
            Accept
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
          <Script id="ga4">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});`}
          </Script>
        </>
      )}
      {META_PIXEL_ID && (
        <Script id="meta-pixel">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(META_PIXEL_ID)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
