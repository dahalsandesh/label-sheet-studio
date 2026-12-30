import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Mail, Package, QrCode, ShieldCheck, Tag } from 'lucide-react';
import { TEMPLATES, LABELS_PER_PAGE } from '../data/templates.js';
import AdSlot from '../components/AdSlot.jsx';

// Proportional mini-SVG drawing of the real physical sticker sheet (zero blur, instant load)
function SheetIllustration({ tpl, active = false }) {
  const w = 72;
  const h = 92;
  const scale = Math.min((w - 8) / tpl.pageWidthMm, (h - 8) / tpl.pageHeightMm);
  const pw = tpl.pageWidthMm * scale;
  const ph = tpl.pageHeightMm * scale;
  const ox = (w - pw) / 2;
  const oy = (h - ph) / 2;
  const total = Math.min(LABELS_PER_PAGE(tpl), 40);
  const maxShow = tpl.rows * tpl.cols <= 40 ? tpl.rows * tpl.cols : 40;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 drop-shadow-sm" aria-hidden="true">
      <rect x={ox} y={oy} width={pw} height={ph} rx="3" fill="#ffffff" stroke={active ? '#0d9488' : '#cbd5e1'} strokeWidth="1.2" />
      {Array.from({ length: maxShow }).map((_, i) => {
        const r = Math.floor(i / tpl.cols);
        const c = i % tpl.cols;
        const x = ox + (tpl.marginLeftMm + c * (tpl.labelWidthMm + tpl.hGapMm)) * scale;
        const y = oy + (tpl.marginTopMm + r * (tpl.labelHeightMm + tpl.vGapMm)) * scale;
        const lw = Math.max(2, tpl.labelWidthMm * scale);
        const lh = Math.max(1.5, tpl.labelHeightMm * scale);
        if (y + lh > oy + ph) return null;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={lw}
            height={lh}
            rx="1"
            fill={i < Math.min(total, 6) ? (active ? '#99f6e4' : '#e2e8f0') : '#f1f5f9'}
            stroke={active ? '#0f766e' : '#cbd5e1'}
            strokeWidth="0.4"
          />
        );
      })}
    </svg>
  );
}

const USE_CASES = [
  { label: 'Product Price Tags', sub: 'Barcodes + price', to: '/avery-5160-label-generator', Icon: Tag, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { label: 'Shipping Boxes', sub: 'Big 4×2" & 4×6"', to: '/4x6-thermal-label-generator', Icon: Package, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { label: 'QR Menu / WiFi', sub: 'Square 2×2" tags', to: '/avery-22806-square-qr-labels', Icon: QrCode, color: 'bg-sky-50 text-sky-700 border-sky-200' },
  { label: 'Return Addresses', sub: 'Mini 80-up sheet', to: '/avery-5167-return-address-qr-labels', Icon: Mail, color: 'bg-rose-50 text-rose-700 border-rose-200' },
];

export default function Home() {
  useEffect(() => {
    document.title = 'LabelSheet — Free Printable Barcode, QR & Address Sticker Maker';
  }, []);

  const popular = TEMPLATES.slice(0, 6);

  return (
    <div className="space-y-12">
      {/* Warm, clear, human hero */}
      <section className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck size={14} /> Free forever · No login · Prints exact size
          </div>
          <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
            Make neat sticker &amp; barcode sheets in under a minute.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Pick your sticker sheet below, type your text or barcode, preview it live, and download a print-ready PDF. No Word templates, no watermarks, no emails required.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/avery-5160-label-generator"
              className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
            >
              Start Avery 5160 <ArrowRight size={16} />
            </Link>
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              See all {TEMPLATES.length} sizes
            </Link>
          </div>
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-slate-500">
            {['Works on iPhone & PC', 'Zero watermarks', 'Alignment test sheet'].map((t) => (
              <span key={t} className="inline-flex items-center gap-1"><Check size={13} className="text-emerald-600" /> {t}</span>
            ))}
          </div>
        </div>

        {/* Visual Interactive Sticker Trio */}
        <div className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4 lg:col-span-5">
          {[TEMPLATES[0], TEMPLATES[3], TEMPLATES[7]].map((tpl) => (
            <Link
              key={tpl.id}
              to={`/${tpl.slug}`}
              className="group flex flex-col items-center gap-2 rounded-xl border border-transparent bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-teal-400"
            >
              <SheetIllustration tpl={tpl} active={tpl.id === 'avery-5160'} />
              <div className="text-[11px] font-bold text-slate-800 group-hover:text-teal-700">{tpl.shortName}</div>
              <div className="text-[10px] text-slate-400">{LABELS_PER_PAGE(tpl)} labels</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Non-tech "What are you making?" shortcuts */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">What are you printing today?</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map(({ label, sub, to, Icon, color }) => (
            <Link
              key={label}
              to={to}
              className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${color}`}>
                <Icon size={20} />
              </span>
              <div>
                <div className="text-sm font-bold text-slate-900 group-hover:text-teal-700">{label}</div>
                <div className="text-xs text-slate-500">{sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot />

      {/* Templates with real proportional SVG layouts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Popular sticker sheet sizes</h2>
          <Link to="/templates" className="text-sm font-semibold text-teal-700 hover:underline">
            Browse all {TEMPLATES.length} →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((tpl) => (
            <Link
              key={tpl.id}
              to={`/${tpl.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-teal-500 hover:shadow-md"
            >
              <SheetIllustration tpl={tpl} />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-teal-700">{tpl.category}</div>
                <h3 className="mt-0.5 text-sm font-bold text-slate-900 group-hover:text-teal-700">{tpl.name}</h3>
                <p className="mt-1 text-xs text-slate-500">{tpl.sizeLabel}</p>
                <div className="mt-1.5 text-[11px] font-semibold text-slate-700">{LABELS_PER_PAGE(tpl)} stickers / page</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
