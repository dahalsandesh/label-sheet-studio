import React, { useEffect, useMemo, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { Download, QrCode, Barcode, Type, Ruler, ChevronDown, Minus, Plus } from 'lucide-react';
import { LABELS_PER_PAGE } from '../data/templates.js';
import { generateCalibrationPdf, generateLabelsPdf, parseEntries } from '../utils/pdfEngine.js';

function LiveBarcode({ value, format }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    try {
      JsBarcode(ref.current, String(value || 'SKU-1001'), {
        format,
        displayValue: false,
        height: 44,
        width: 1.8,
        margin: 0,
        background: '#ffffff',
        lineColor: '#0f172a',
      });
    } catch {
      try {
        JsBarcode(ref.current, String(value || 'SKU-1001'), {
          format: 'CODE128',
          displayValue: false,
          height: 44,
          width: 1.8,
          margin: 0,
        });
      } catch { /* ignore */ }
    }
  }, [value, format]);
  return <svg ref={ref} className="h-11 max-w-full" />;
}

function LiveQr({ value }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(String(value || 'https://example.com'), { margin: 1, width: 180 })
      .then((url) => { if (active) setSrc(url); })
      .catch(() => {});
    return () => { active = false; };
  }, [value]);
  return src ? <img src={src} alt="QR preview" className="h-16 w-16 rounded" /> : <div className="h-16 w-16 rounded bg-slate-100" />;
}

export default function LabelEditor({ template }) {
  const perPage = LABELS_PER_PAGE(template);
  const [mode, setMode] = useState('barcode');
  const [barcodeFormat, setBarcodeFormat] = useState('CODE128');

  // Simple single-item inputs (easy for anyone to understand immediately)
  const [title, setTitle] = useState('Organic Honey 8oz');
  const [code, setCode] = useState('SKU-1001');
  const [price, setPrice] = useState('$12.99');
  const [qty, setQty] = useState(perPage);

  // Optional bulk mode & advanced sheet settings (collapsed by default)
  const [useBulk, setUseBulk] = useState(false);
  const [bulkText, setBulkText] = useState('SKU-1001 | Organic Honey 8oz | $12.99\nSKU-1002 | Beeswax Candle | $8.50');
  const [showOptions, setShowOptions] = useState(false);
  const [startSlot, setStartSlot] = useState(1);
  const [showCutGuides, setShowCutGuides] = useState(false);
  const [busy, setBusy] = useState(false);

  const entries = useMemo(() => {
    if (useBulk) return parseEntries(bulkText, 1);
    const item = { code: code.trim() || 'SKU-1001', title: title.trim(), subtext: price.trim() };
    return Array.from({ length: Math.max(1, Math.min(300, qty)) }, () => item);
  }, [useBulk, bulkText, code, title, price, qty]);

  const previewItem = entries[0] || { code: 'SKU-1001', title: 'Organic Honey 8oz', subtext: '$12.99' };
  const totalPages = Math.max(1, Math.ceil((Math.max(0, startSlot - 1) + entries.length) / perPage));

  const handleDownload = async () => {
    try {
      setBusy(true);
      await generateLabelsPdf({
        template,
        mode,
        barcodeFormat,
        entries,
        startSlot,
        showCutGuides,
        showTextValue: true,
        fontSizePt: 8,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Simple 3-Step Form */}
      <div className="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6">
        {/* Step 1 */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">1. What are you printing?</div>
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1">
            {[
              ['barcode', 'Barcode', '', Barcode],
              ['qr', 'QR Code', '', QrCode],
              ['text', 'Text', ' / Address', Type],
            ].map(([id, label, fullSuffix, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  if (id === 'qr' && code === 'SKU-1001') setCode('https://myshop.com');
                  if (id === 'barcode' && code.startsWith('http')) setCode('SKU-1001');
                }}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl py-2.5 text-xs font-semibold transition ${
                  mode === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon size={15} className="shrink-0" />
                <span>{label}{fullSuffix && <span className="hidden sm:inline">{fullSuffix}</span>}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">2. Label details</span>
            <button
              type="button"
              onClick={() => setUseBulk((v) => !v)}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              {useBulk ? '← Switch to single item' : 'Print multiple different items?'}
            </button>
          </div>

          {useBulk ? (
            <div className="space-y-1.5">
              <textarea
                rows={5}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              <p className="text-[11px] text-slate-500">One label per line: <code className="rounded bg-slate-100 px-1">Code | Name | Price</code></p>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">{mode === 'text' ? 'Line 1 (Name / Business)' : 'Title (optional)'}</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Organic Honey 8oz"
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">
                    {mode === 'qr' ? 'Link or text inside QR' : mode === 'text' ? 'Line 2 (Street address)' : 'Barcode number / SKU'}
                  </span>
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={mode === 'qr' ? 'https://...' : 'SKU-1001'}
                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">{mode === 'text' ? 'Line 3 (City, State, ZIP)' : 'Price / note (optional)'}</span>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={mode === 'text' ? 'Austin, TX 78701' : '$12.99'}
                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Step 3 */}
        {!useBulk && (
          <div className="space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">3. How many labels?</span>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-10 w-10 items-center justify-center text-slate-600 hover:text-slate-900"><Minus size={15} /></button>
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.min(300, Number(e.target.value) || 1)))}
                  className="h-10 w-14 bg-transparent text-center text-sm font-bold text-slate-900 focus:outline-none"
                />
                <button type="button" onClick={() => setQty((q) => Math.min(300, q + 1))} className="flex h-10 w-10 items-center justify-center text-slate-600 hover:text-slate-900"><Plus size={15} /></button>
              </div>
              <button
                type="button"
                onClick={() => setQty(perPage)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Fill 1 full sheet ({perPage})
              </button>
            </div>
          </div>
        )}

        {/* Collapsible Extra Settings */}
        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <span>Printer &amp; sheet options</span>
            <ChevronDown size={15} className={`transition ${showOptions ? 'rotate-180' : ''}`} />
          </button>
          {showOptions && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {mode === 'barcode' && (
                <label className="block text-xs font-medium text-slate-600">
                  Barcode type
                  <select value={barcodeFormat} onChange={(e) => setBarcodeFormat(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs">
                    <option value="CODE128">Code 128 (Recommended)</option>
                    <option value="EAN13">EAN-13 (UK/EU retail)</option>
                    <option value="UPC">UPC-A (US retail)</option>
                  </select>
                </label>
              )}
              <label className="block text-xs font-medium text-slate-600">
                Start on sticker # (1–{perPage})
                <input type="number" min={1} max={perPage} value={startSlot} onChange={(e) => setStartSlot(Math.max(1, Math.min(perPage, Number(e.target.value) || 1)))} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs" />
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 sm:col-span-2">
                <input type="checkbox" checked={showCutGuides} onChange={(e) => setShowCutGuides(e.target.checked)} className="rounded border-slate-300" />
                Print light dashed borders (helpful for plain paper cutting)
              </label>
            </div>
          )}
        </div>

        {/* Download CTA */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownload}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
          >
            <Download size={17} />
            <span>{busy ? 'Creating PDF…' : `Download PDF (${entries.length} ${entries.length === 1 ? 'label' : 'labels'})`}</span>
          </button>
          <button
            type="button"
            onClick={() => generateCalibrationPdf(template)}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          >
            <Ruler size={14} /> Test printer alignment first (blank grid PDF)
          </button>
        </div>
      </div>

      {/* Right: Realistic Single Sticker Preview + Clean Sheet Overview */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-slate-100/70 p-6 lg:col-span-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700">Live Label Preview</span>
            <span className="font-mono text-slate-500">{template.sizeLabel}</span>
          </div>

          {/* Crisp Single Label Card */}
          <div className="flex min-h-[190px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            {mode === 'barcode' && (
              <div className="flex max-w-full flex-col items-center gap-2 text-center">
                {previewItem.title && <div className="text-sm font-bold text-slate-900">{previewItem.title}</div>}
                <LiveBarcode value={previewItem.code} format={barcodeFormat} />
                <div className="font-mono text-xs text-slate-600">
                  {previewItem.code}{previewItem.subtext ? ` · ${previewItem.subtext}` : ''}
                </div>
              </div>
            )}
            {mode === 'qr' && (
              <div className="flex items-center gap-4">
                <LiveQr value={previewItem.code} />
                <div className="text-left">
                  <div className="text-sm font-bold text-slate-900">{previewItem.title || 'Scan me'}</div>
                  <div className="mt-0.5 max-w-[180px] truncate text-xs text-slate-500">{previewItem.code}</div>
                  {previewItem.subtext && <div className="mt-1 text-xs font-semibold text-teal-700">{previewItem.subtext}</div>}
                </div>
              </div>
            )}
            {mode === 'text' && (
              <div className="space-y-1 text-center">
                <div className="text-base font-bold text-slate-900">{previewItem.title || 'Recipient Name'}</div>
                <div className="text-sm text-slate-700">{previewItem.code || '123 Main Street'}</div>
                <div className="text-sm text-slate-600">{previewItem.subtext || 'City, State ZIP'}</div>
              </div>
            )}
          </div>
        </div>

        {/* Clean Minimal Sheet Grid Summary */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sheet layout ({template.cols} across × {template.rows} down)</span>
            <span className="font-semibold text-slate-700">{totalPages} {totalPages === 1 ? 'page' : 'pages'}</span>
          </div>
          <div
            className="mx-auto grid max-w-[260px] gap-1 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
            style={{ gridTemplateColumns: `repeat(${template.cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: Math.min(perPage, 80) }).map((_, i) => {
              const filled = i >= startSlot - 1 && i < startSlot - 1 + entries.length;
              return (
                <div
                  key={i}
                  className={`h-3 rounded-[3px] transition ${
                    filled ? 'bg-slate-900' : 'bg-slate-100'
                  }`}
                  title={`Sticker #${i + 1}`}
                />
              );
            })}
          </div>
          <p className="text-center text-[11px] text-slate-500">
            Print at <strong>100% / Actual Size</strong> — zero watermark, no account needed.
          </p>
        </div>
      </div>
    </div>
  );
}
