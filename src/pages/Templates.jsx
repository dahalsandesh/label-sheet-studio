import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TEMPLATES, LABELS_PER_PAGE } from '../data/templates.js';

export default function Templates() {
  useEffect(() => {
    document.title = 'All Printable Label Templates (Avery, Thermal, A4) — LabelSheet Studio';
  }, []);

  const groups = ['US Letter', 'Thermal', 'A4 (UK / EU / AU)'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">All Label Sheet Templates</h1>
        <p className="mt-1 text-sm text-slate-600">Pick your exact sheet size to generate barcodes, QR codes, or address labels in seconds.</p>
      </div>

      {groups.map((group) => {
        const items = TEMPLATES.filter((t) => t.category === group);
        return (
          <section key={group} className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">{group}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((tpl) => (
                <Link
                  key={tpl.id}
                  to={`/${tpl.slug}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">{tpl.name}</h3>
                    <span className="font-mono text-xs text-teal-700">{LABELS_PER_PAGE(tpl)}/pg</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{tpl.description}</p>
                  <div className="mt-2 font-mono text-[11px] text-slate-400">{tpl.sizeLabel}</div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
