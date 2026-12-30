import { jsPDF } from 'jspdf';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

function renderBarcodeDataUrl(value, format = 'CODE128') {
  const canvas = document.createElement('canvas');
  try {
    JsBarcode(canvas, String(value || '000000'), {
      format,
      displayValue: false,
      margin: 8,
      width: 2,
      height: 70,
      background: '#ffffff',
      lineColor: '#000000',
    });
    return canvas.toDataURL('image/png');
  } catch {
    JsBarcode(canvas, String(value || 'CODE128'), {
      format: 'CODE128',
      displayValue: false,
      margin: 8,
      width: 2,
      height: 70,
    });
    return canvas.toDataURL('image/png');
  }
}

async function renderQrDataUrl(value) {
  return QRCode.toDataURL(String(value || 'https://example.com'), {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 300,
  });
}

export function parseEntries(rawText, repeatPerEntry = 1) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const out = [];
  const count = Math.max(1, Math.min(200, Number(repeatPerEntry) || 1));
  for (const line of lines) {
    // Allow optional "CODE | Title | Price" or plain "CODE"
    const parts = line.split('|').map((p) => p.trim());
    const entry = {
      code: parts[0] || '',
      title: parts[1] || '',
      subtext: parts[2] || '',
    };
    for (let i = 0; i < count; i += 1) out.push(entry);
  }
  return out;
}

export async function generateLabelsPdf({
  template,
  mode = 'barcode', // 'barcode' | 'qr' | 'text'
  barcodeFormat = 'CODE128',
  entries = [],
  startSlot = 1,
  showCutGuides = false,
  showTextValue = true,
  fontSizePt = 8,
}) {
  const orientation = template.pageWidthMm > template.pageHeightMm ? 'landscape' : 'portrait';
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: [template.pageWidthMm, template.pageHeightMm],
    compress: true,
  });

  const perPage = template.cols * template.rows;
  const safeStart = Math.max(1, Math.min(perPage, Number(startSlot) || 1)) - 1;
  const safeEntries = entries.length > 0 ? entries : [{ code: 'SAMPLE-001', title: 'Sample Label', subtext: '$19.99' }];
  const cache = new Map();

  for (let idx = 0; idx < safeEntries.length; idx += 1) {
    const absSlot = safeStart + idx;
    const pageIdx = Math.floor(absSlot / perPage);
    const slotOnPage = absSlot % perPage;
    if (pageIdx > 0 && slotOnPage === 0) {
      doc.addPage([template.pageWidthMm, template.pageHeightMm], orientation);
    }

    const row = Math.floor(slotOnPage / template.cols);
    const col = slotOnPage % template.cols;
    const x = template.marginLeftMm + col * (template.labelWidthMm + template.hGapMm);
    const y = template.marginTopMm + row * (template.labelHeightMm + template.vGapMm);
    const w = template.labelWidthMm;
    const h = template.labelHeightMm;
    const pad = Math.min(2.2, w * 0.05, h * 0.08);
    const item = safeEntries[idx];

    if (showCutGuides) {
      doc.setDrawColor(190, 196, 205);
      doc.setLineWidth(0.15);
      doc.rect(x, y, w, h);
    }

    if (mode === 'barcode') {
      const cacheKey = `b:${barcodeFormat}:${item.code}`;
      if (!cache.has(cacheKey)) cache.set(cacheKey, renderBarcodeDataUrl(item.code, barcodeFormat));
      const img = cache.get(cacheKey);
      const topLine = item.title ? Math.min(4.2, h * 0.2) : 0;
      const bottomLine = showTextValue ? Math.min(4.0, h * 0.2) : 0;
      const availH = Math.max(4, h - pad * 2 - topLine - bottomLine);
      const availW = Math.max(10, w - pad * 2);

      if (item.title && h >= 18) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.min(fontSizePt, 8.5));
        doc.setTextColor(15, 23, 42);
        doc.text(item.title.slice(0, 36), x + w / 2, y + pad + 2.5, { align: 'center' });
      }
      doc.addImage(img, 'PNG', x + pad, y + pad + topLine, availW, availH, undefined, 'FAST');
      if (showTextValue) {
        doc.setFont('courier', 'normal');
        doc.setFontSize(Math.max(5.5, Math.min(fontSizePt - 0.5, 8)));
        doc.setTextColor(30, 41, 59);
        const footer = item.subtext ? `${item.code}  ·  ${item.subtext}` : item.code;
        doc.text(footer.slice(0, 42), x + w / 2, y + h - pad + 0.2, { align: 'center' });
      }
    } else if (mode === 'qr') {
      const cacheKey = `q:${item.code}`;
      if (!cache.has(cacheKey)) cache.set(cacheKey, await renderQrDataUrl(item.code));
      const img = cache.get(cacheKey);
      const isTall = h >= w * 0.85;
      if (isTall) {
        const size = Math.min(w - pad * 2, h - pad * 2 - (showTextValue ? 7 : 0));
        doc.addImage(img, 'PNG', x + (w - size) / 2, y + pad, size, size, undefined, 'FAST');
        if (showTextValue) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(Math.min(fontSizePt, 9));
          doc.setTextColor(15, 23, 42);
          doc.text((item.title || item.code).slice(0, 28), x + w / 2, y + pad + size + 3.6, { align: 'center' });
          if (item.subtext) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(Math.max(5.5, fontSizePt - 1));
            doc.setTextColor(71, 85, 105);
            doc.text(item.subtext.slice(0, 32), x + w / 2, y + pad + size + 6.8, { align: 'center' });
          }
        }
      } else {
        const size = Math.max(6, Math.min(h - pad * 2, w * 0.36));
        doc.addImage(img, 'PNG', x + pad, y + (h - size) / 2, size, size, undefined, 'FAST');
        const tx = x + pad + size + 2.2;
        const maxW = w - (tx - x) - pad;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.min(fontSizePt, 9));
        doc.setTextColor(15, 23, 42);
        const lines = doc.splitTextToSize(item.title || item.code, maxW);
        doc.text(lines.slice(0, 2), tx, y + pad + Math.min(4, h * 0.24));
        if (item.subtext || (item.title && showTextValue)) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(Math.max(5.5, fontSizePt - 1.2));
          doc.setTextColor(71, 85, 105);
          const sub = item.subtext || item.code;
          doc.text(doc.splitTextToSize(sub, maxW).slice(0, 2), tx, y + h - pad - 1.5);
        }
      }
    } else {
      // Plain text / address label
      const lines = [item.code, item.title, item.subtext].filter(Boolean);
      const maxW = w - pad * 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(Math.min(fontSizePt + 1, 12));
      doc.setTextColor(15, 23, 42);
      const lineStep = Math.max(3.2, (fontSizePt + 1) * 0.44);
      let cursorY = y + h / 2 - ((lines.length - 1) * lineStep) / 2 + 1;
      lines.forEach((line, li) => {
        doc.setFont('helvetica', li === 0 ? 'bold' : 'normal');
        doc.setFontSize(li === 0 ? fontSizePt + 0.5 : Math.max(6, fontSizePt - 0.5));
        const wrapped = doc.splitTextToSize(line, maxW)[0] || '';
        doc.text(wrapped, x + w / 2, cursorY, { align: 'center' });
        cursorY += lineStep;
      });
    }
  }

  doc.save(`${template.id}-${mode}-labels.pdf`);
}

export function generateCalibrationPdf(template) {
  const orientation = template.pageWidthMm > template.pageHeightMm ? 'landscape' : 'portrait';
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: [template.pageWidthMm, template.pageHeightMm],
  });
  const perPage = template.cols * template.rows;
  doc.setDrawColor(13, 148, 136);
  doc.setLineWidth(0.25);
  for (let i = 0; i < perPage; i += 1) {
    const row = Math.floor(i / template.cols);
    const col = i % template.cols;
    const x = template.marginLeftMm + col * (template.labelWidthMm + template.hGapMm);
    const y = template.marginTopMm + row * (template.labelHeightMm + template.vGapMm);
    doc.rect(x, y, template.labelWidthMm, template.labelHeightMm);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(15, 118, 110);
    doc.text(`${i + 1}`, x + template.labelWidthMm / 2, y + template.labelHeightMm / 2 + 1, { align: 'center' });
  }
  doc.save(`${template.id}-alignment-test.pdf`);
}
