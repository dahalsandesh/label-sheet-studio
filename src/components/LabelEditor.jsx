import React, { useMemo, useState } from 'react';
import { Download, Grid, QrCode, Barcode, Type, Ruler, ShieldCheck } from 'lucide-react';
import { LABELS_PER_PAGE } from '../data/templates.js';
import { generateCalibrationPdf, generateLabelsPdf, parseEntries } from '../utils/pdfEngine.js';

const DEFAULT_SAMPLE = `SKU-1001 | Organic Honey 8oz | $12.99
SKU-1002 | Beeswax Candle | $8.50
SKU-1003 | Lavender Soap Bar | $5.25`;

export default function LabelEditor({ template }) {
  const perPage = LABELS_PER_PAGE(template);
  const [mode, setMode] = useState('barcode');
  const [barcodeFormat, setBarcodeFormat] = useState('CODE128');
  const [rawText, setRawText] = useState(DEFAULT_SAMPLE);
  const [repeat, setRepeat] = useState(Math.min(10, Math.max(1, Math.floor(perPage / 3))));
  const [startSlot, setStartSlot] = useState(1);
  const [showCutGuides, setShowCutGuides] = useState(false);
  const [showTextValue, setShowTextValue] = useState(true);
  const [fontSizePt, setFontSizePt] = useState(8);
  const [busy, setBusy] = useState(false);

  const entries = useMemo(() => parseEntries(rawText, repeat), [rawText, repeat]);
  const totalPages = Math.max(1, Math.ceil((Math.max(0, startSlot - 1) + entries.length) / perPage));
  const aspectRatio = template.pageHeightMm / template.pageWidthMm;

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
        showTextValue,
        fontSizePt,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
        <div className="grid grid-cols-3 gap-2">
          {[
            ['barcode', 'Barcode', Barcode],
            ['qr', 'QR Code', QrCode],
            ['text', 'Address / Text', Type],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                mode === id
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-400'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Labels (one per line)</span>
            <span className="font-normal text-slate-400">Code | Title | Price</span>
          </label>
          <textarea
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="SKU-1001 | Product Name | $12.99"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {mode === 'barcode' && (
            <label className="block text-xs font-semibold text-slate-700">
              Format
              <select
                value={barcodeFormat}
                onChange={(e) => setBarcodeFormat(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium"
              >
                <option value="CODE128">Code 128</option>
                <option value="EAN13">EAN-13</option>
                <option value="UPC">UPC-A</option>
                <option value="CODE39">Code 39</option>
              </select>
            </label>
          )}
          <label className="block text-xs font-semibold text-slate-700">
            Copies each
            <input
              type="number"
              min={1}
              max={200}
              value={repeat}
              onChange={(e) => setRepeat(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Start slot (1–{perPage})
            <input
              type="number"
              min={1}
              max={perPage}
              value={startSlot}
              onChange={(e) => setStartSlot(Math.max(1, Math.min(perPage, Number(e.target.value) || 1)))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Text size (pt)
            <input
              type="number"
              min={6}
              max={12}
              value={fontSizePt}
              onChange={(e) => setFontSizePt(Math.max(6, Math.min(12, Number(e.target.value) || 8)))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-slate-700">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={showTextValue}
              onChange={(e) => setShowTextValue(e.target.checked)}
              className="rounded border-slate-300 text-teal-700"
            />
            Show text below code
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={showCutGuides}
              onChange={(e) => setShowCutGuides(e.target.checked)}
              className="rounded border-slate-300 text-teal-700"
            />
            Light border / cut guides
          </label>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownload}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
          >
            <Download size={17} />
            <span>{busy ? 'Generating PDF…' : `Download Print-Ready PDF (${entries.length} labels)`}</span>
          </button>
          <button
            type="button"
            onClick={() => generateCalibrationPdf(template)}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Ruler size={14} />
            <span>Download Blank Alignment Test Sheet</span>
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
          <ShieldCheck size={15} className="shrink-0" />
          <span>Generated 100% locally in your browser — your data is never uploaded.</span>
        </div>
      </div>

      {/* Live Scaled Sheet Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
            <Grid size={15} className="text-teal-700" />
            Page 1 Preview ({template.cols} × {template.rows} = {perPage} labels/sheet)
          </span>
          <span className="font-mono">
            {totalPages} {totalPages === 1 ? 'page' : 'pages'} · {template.sizeLabel}
          </span>
        </div>

        <div className="mx-auto max-w-[430px] rounded-lg border border-slate-300 bg-white p-2 shadow-inner">
          <div className="relative w-full" style={{ paddingBottom: `${Math.min(145, aspectRatio * 100)}%` }}>
            <div className="absolute inset-0">
              {Array.from({ length: perPage }).map((_, i) => {
                const row = Math.floor(i / template.cols);
                const col = i % template.cols;
                const leftPct = ((template.marginLeftMm + col * (template.labelWidthMm + template.hGapMm)) / template.pageWidthMm) * 100;
                const topPct = ((template.marginTopMm + row * (template.labelHeightMm + template.vGapMm)) / template.pageHeightMm) * 100;
                const widthPct = (template.labelWidthMm / template.pageWidthMm) * 100;
                const heightPct = (template.labelHeightMm / template.pageHeightMm) * 100;
                const entryIdx = i - (startSlot - 1);
                const item = entryIdx >= 0 ? entries[entryIdx] : null;
                return (
                  <div
                    key={i}
                    style={{ left: `${leftPct}%`, top: `${topPct}%`, width: `${widthPct}%`, height: `${heightPct}%` }}
                    className={`absolute flex flex-col items-center justify-center overflow-hidden rounded-[2px] border px-0.5 text-center ${
                      item ? 'border-teal-400 bg-teal-50/40' : 'border-dashed border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    {item ? (
                      <>
                        {mode === 'barcode' && <div className="mb-0.5 h-2.5 w-3/4 bg-[repeating-linear-gradient(90deg,#0f172a_0px,#0f172a_2px,transparent_2px,transparent_4px)]" />}
                        {mode === 'qr' && <div className="mb-0.5 h-3 w-3 rounded-[1px] border-2 border-slate-900 bg-slate-900/20" />}
                        <span className="max-w-full truncate font-mono text-[6px] font-semibold leading-tight text-slate-800 sm:text-[7px]">
                          {item.title || item.code}
                        </span>
                      </>
                    ) : (
                      <span className="text-[6px] text-slate-300">{i + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-500">
          Printing tip: Always choose <strong>Actual Size / Scale 100%</strong> (turn off “Fit to Page”) for millimeter-exact alignment.
        </p>
      </div>
    </div>
  );
}
