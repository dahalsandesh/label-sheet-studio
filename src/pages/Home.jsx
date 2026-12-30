import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Printer, ShieldCheck, Zap } from 'lucide-react';
import { TEMPLATES, LABELS_PER_PAGE } from '../data/templates.js';
import AdSlot from '../components/AdSlot.jsx';

export default function Home() {
  useEffect(() => {
    document.title = 'LabelSheet Studio — Free Avery Barcode, QR & Address Label PDF Generator';
  }, []);

  const popular = TEMPLATES.slice(0, 6);

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-14">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <ShieldCheck size={14} /> 100% Free · No Watermarks · No Signup
        </span>
        <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Print-Ready Barcode, QR &amp; Address Label PDFs
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Generate millimeter-accurate sheets for Avery 5160, 5163, 5164, 5167, 4×6&quot; thermal rolls, and UK/EU A4 labels — right in your browser. Files never leave your device.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/avery-5160-label-generator"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
          >
            Start with Avery 5160 <ArrowRight size={16} />
          </Link>
          <Link
            to="/4x6-thermal-label-generator"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            4×6&quot; Thermal Labels
          </Link>
        </div>
      </section>

      <AdSlot />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Popular Label Templates</h2>
          <Link to="/templates" className="text-sm font-semibold text-teal-700 hover:underline">
            View all {TEMPLATES.length} templates →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((tpl) => (
            <Link
              key={tpl.id}
              to={`/${tpl.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {tpl.category}
                </span>
                <span className="font-mono text-xs text-teal-700">{LABELS_PER_PAGE(tpl)} / sheet</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-teal-700">{tpl.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{tpl.description}</p>
              <div className="mt-3 font-mono text-[11px] text-slate-500">{tpl.sizeLabel}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          [Printer, 'Millimeter-Exact PDFs', 'Exact margins, gaps, and barcode quiet zones built in — plus a free alignment test sheet for any printer.'],
          [Zap, 'Bulk Paste & Start Slot', 'Paste hundreds of SKUs from Excel/CSV, set copies per item, and skip already-used labels on partial sheets.'],
          [CheckCircle2, 'Private by Design', 'Everything runs locally inside your browser using JavaScript — works smoothly on desktop, iPhone, and iPad.'],
        ].map(([Icon, title, desc]) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Icon className="text-teal-700" size={22} />
            <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
