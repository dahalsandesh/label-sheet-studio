import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TEMPLATES, LABELS_PER_PAGE } from '../data/templates.js';
import LabelEditor from '../components/LabelEditor.jsx';
import AdSlot from '../components/AdSlot.jsx';

export default function TemplatePage({ template }) {
  const perPage = LABELS_PER_PAGE(template);

  useEffect(() => {
    document.title = `Free ${template.name} Barcode, QR & Address Label Generator (PDF)`;
    const id = 'tpl-faq-jsonld';
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: `Is this ${template.shortName} generator really free?`, acceptedAnswer: { '@type': 'Answer', text: 'Yes. There are no watermarks, download limits, or account signups required.' } },
        { '@type': 'Question', name: 'Are my SKU codes or addresses uploaded?', acceptedAnswer: { '@type': 'Answer', text: 'No. Every barcode, QR code, and PDF file is built entirely inside your browser.' } },
        { '@type': 'Question', name: 'Can I reuse a partially used sheet?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Set the Start slot number to skip stickers you have already peeled off.' } },
        { '@type': 'Question', name: 'Which barcode format should I choose?', acceptedAnswer: { '@type': 'Answer', text: 'Use Code 128 for custom SKUs, EAN-13 for UK/EU retail, and UPC-A for US retail items.' } },
      ],
    });
    return () => {
      const node = document.getElementById(id);
      if (node) node.remove();
    };
  }, [template]);

  const related = TEMPLATES.filter((t) => t.id !== template.id).slice(0, 4);

  return (
    <div className="space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-teal-700">Home</Link>
          <span>/</span>
          <Link to="/templates" className="hover:text-teal-700">Templates</Link>
          <span>/</span>
          <span className="text-slate-800">{template.shortName}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Free {template.name} Label Generator
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          {template.description} Create crisp, scannable barcodes, QR codes, or text labels formatted to exact millimeter specs and download as a watermark-free PDF.
        </p>
      </div>

      <LabelEditor template={template} />

      <AdSlot />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">{template.name} Exact Dimensions</h2>
          <table className="mt-3 w-full text-left text-xs">
            <tbody className="divide-y divide-slate-100">
              {[
                ['Page Size', `${template.pageWidthMm} × ${template.pageHeightMm} mm`],
                ['Label Size', template.sizeLabel],
                ['Layout', `${template.cols} columns × ${template.rows} rows (${perPage} labels/sheet)`],
                ['Top / Left Margin', `${template.marginTopMm} mm / ${template.marginLeftMm} mm`],
                ['Horizontal / Vertical Gap', `${template.hGapMm} mm / ${template.vGapMm} mm`],
              ].map(([k, v]) => (
                <tr key={k}>
                  <td className="py-2 font-medium text-slate-500">{k}</td>
                  <td className="py-2 font-mono font-semibold text-slate-900">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Best Uses &amp; Printing Tips</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-slate-600">
            {template.useCases.map((u) => <li key={u}>{u}</li>)}
            <li>Print at <strong>100% / Actual Size</strong> — disable “Fit to Printable Area”.</li>
            <li>Run the blank alignment test sheet on plain paper first and hold it up to a blank sticker sheet.</li>
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="mt-3 grid gap-4 text-xs text-slate-600 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-slate-900">Is this {template.shortName} generator really free?</h3>
            <p className="mt-1">Yes. There are no watermarks, download limits, or account signups required.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Are my SKU codes or addresses uploaded?</h3>
            <p className="mt-1">No. Every barcode, QR code, and PDF file is built entirely inside your browser.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Can I reuse a partially used sheet?</h3>
            <p className="mt-1">Yes. Set the “Start slot” number to skip stickers you have already peeled off.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Which barcode format should I choose?</h3>
            <p className="mt-1">Use Code 128 for custom SKUs, EAN-13 for UK/EU retail, and UPC-A for US retail items.</p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">More Label Sizes</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((r) => (
            <Link key={r.id} to={`/${r.slug}`} className="rounded-xl border border-slate-200 bg-white p-4 text-xs hover:border-teal-500">
              <div className="font-bold text-slate-900">{r.shortName}</div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500">{r.sizeLabel}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
