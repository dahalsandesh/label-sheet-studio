import React, { useEffect } from 'react';

const Page = ({ title, children }) => {
  useEffect(() => {
    document.title = `${title} — LabelSheet Studio`;
  }, [title]);
  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
      {children}
    </article>
  );
};

export const About = () => (
  <Page title="About LabelSheet Studio">
    <p>LabelSheet Studio creates free, privacy-first printable barcode, QR code, and address label PDFs right inside your web browser. We built it so small businesses, Etsy sellers, warehouses, schools, and home organizers can print accurate sticker sheets without paywalls, watermarks, or forced accounts.</p>
    <p>All layout math, barcodes, QR codes, and PDF generation run locally on your device. Compatible with Avery and generic US Letter, UK/EU A4, and direct thermal rolls.</p>
    <p className="text-xs text-slate-500">Note: Avery is a trademark of Avery Products Corporation. LabelSheet Studio is an independent compatible tool and is not affiliated with Avery.</p>
  </Page>
);

export const Privacy = () => (
  <Page title="Privacy Policy">
    <p><strong>Zero file or label uploads:</strong> Every barcode, SKU, QR code, address, and PDF generated on LabelSheet Studio is processed locally inside your browser. We do not store, view, or transmit your label contents.</p>
    <p><strong>Cookies &amp; Advertising:</strong> Third-party vendors, including Google, may use cookies to serve ads based on your prior visits to this or other websites. You may opt out of personalized advertising by visiting Google Ads Settings.</p>
    <p><strong>Analytics:</strong> We may use privacy-respecting aggregate analytics to understand which label sizes are most helpful and fix layout bugs.</p>
  </Page>
);

export const Terms = () => (
  <Page title="Terms of Service">
    <p>LabelSheet Studio is provided free of charge “as is” without warranty of any kind. Always verify print alignment using our free alignment test sheet and confirm barcodes scan properly before printing large batches.</p>
    <p>You are responsible for ensuring the content printed on your labels complies with applicable laws and carrier requirements.</p>
  </Page>
);

export const Contact = () => (
  <Page title="Contact Us">
    <p>Need a new Avery, Dymo, Brother, or thermal label size added? Found a slight margin offset on a specific printer?</p>
    <p>Email us at <strong>support@labelsheetstudio.com</strong> with the brand, template number, and exact sheet dimensions and we will add it.</p>
  </Page>
);
