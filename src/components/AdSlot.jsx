import React from 'react';

// Optional Google AdSense slot. Set VITE_ADSENSE_CLIENT (e.g. ca-pub-XXXX) in Cloudflare Pages env vars when approved.
export default function AdSlot({ slot = '', className = '' }) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT;
  if (!client || !slot) return null;
  return (
    <div className={`my-6 flex justify-center overflow-hidden ${className}`}>
      <ins
        className="adsbygoogle block w-full max-w-[728px]"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
