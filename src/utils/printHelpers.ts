export function sanitizePrintFileName(title: string): string {
  const base = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'phieu-bai-tap-hoc-tot-4'}.html`;
}

/**
 * Triggers window.print() and detects when an embedded sandboxed iframe
 * or restricted mobile WebView silently blocks/ignores the print call.
 */
export function triggerSafePrint(onBlocked: () => void): void {
  if (typeof window === 'undefined' || typeof window.print !== 'function') {
    onBlocked();
    return;
  }

  let beforePrintFired = false;
  const handleBeforePrint = () => {
    beforePrintFired = true;
  };

  window.addEventListener('beforeprint', handleBeforePrint);
  const startedAt = performance.now();

  try {
    window.print();
  } catch {
    window.removeEventListener('beforeprint', handleBeforePrint);
    onBlocked();
    return;
  }

  const elapsed = performance.now() - startedAt;

  // In sandboxed iframes (missing allow-modals) or restricted WebViews,
  // window.print() returns immediately (< 120ms) without firing beforeprint.
  window.setTimeout(() => {
    window.removeEventListener('beforeprint', handleBeforePrint);
    if (!beforePrintFired && elapsed < 120) {
      onBlocked();
    }
  }, 280);
}

function collectActiveStylesCss(): string {
  const chunks: string[] = [];
  if (typeof document === 'undefined') return '';

  try {
    const sheets = Array.from(document.styleSheets);
    for (const sheet of sheets) {
      try {
        const rules = sheet.cssRules;
        if (!rules) continue;
        const ruleTexts: string[] = [];
        for (let i = 0; i < rules.length; i++) {
          ruleTexts.push(rules[i].cssText);
        }
        if (ruleTexts.length > 0) {
          chunks.push(ruleTexts.join('\n'));
        }
      } catch {
        // Ignore cross-origin stylesheet restrictions (e.g., external Google Fonts)
      }
    }
  } catch {
    // Ignore stylesheet inspection errors
  }

  return chunks.join('\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips any `.no-print` descendants from a cloned DOM node and returns clean HTML.
 */
export function extractPrintableInnerHtml(sourceEl: HTMLElement): string {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.no-print').forEach((el) => el.remove());
  return clone.innerHTML;
}

export function buildPrintableHtmlDocument(title: string, bodyInnerHtml: string): string {
  const appCss = collectActiveStylesCss();
  const safeTitle = escapeHtml(title || 'Phiếu bài tập Học Tốt 4');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
${appCss}
  </style>
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm 15mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #0f172a;
      font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .standalone-print-bar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: #ffffff;
      border-bottom: 1px solid #cbd5e1;
      padding: 12px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
    }

    .standalone-print-title {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }

    .standalone-print-hint {
      font-size: 12px;
      color: #475569;
      margin: 2px 0 0 0;
    }

    .standalone-print-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #0284c7;
      color: #ffffff;
      border: none;
      border-radius: 10px;
      padding: 10px 18px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }

    .standalone-print-btn:hover {
      background: #0369a1;
    }

    .standalone-a4-sheet {
      max-width: 794px;
      margin: 20px auto 40px auto;
      background: #ffffff;
      padding: 32px 36px;
      border-radius: 12px;
      box-shadow: 0 6px 24px rgba(15, 23, 42, 0.12);
    }

    .print-only {
      display: block !important;
    }

    @media screen {
      .print-only {
        display: block !important;
      }
    }

    .print-grid-box {
      background-color: #ffffff;
      background-image:
        linear-gradient(to right, rgba(59, 130, 246, 0.18) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(59, 130, 246, 0.18) 1px, transparent 1px);
      background-size: 16px 16px;
      border: 1px solid #94a3b8;
      border-radius: 6px;
    }

    .print-break-inside-avoid {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .print-page-break {
      break-before: page;
      page-break-before: always;
    }

    svg {
      max-width: 100%;
      height: auto;
    }

    @media print {
      body {
        background: #ffffff !important;
      }

      .standalone-print-bar,
      .no-print {
        display: none !important;
      }

      .standalone-a4-sheet {
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }

      .print-grid-box {
        background-image:
          linear-gradient(to right, #cbd5e1 1px, transparent 1px),
          linear-gradient(to bottom, #cbd5e1 1px, transparent 1px) !important;
        background-size: 16px 16px !important;
        border: 1px solid #64748b !important;
      }
    }
  </style>
</head>
<body>
  <div class="standalone-print-bar no-print">
    <div>
      <p class="standalone-print-title">${safeTitle}</p>
      <p class="standalone-print-hint">Bấm nút bên cạnh (hoặc nhấn Ctrl+P / Cmd+P) để in khổ A4 hoặc chọn "Lưu dưới dạng PDF".</p>
    </div>
    <button type="button" class="standalone-print-btn" onclick="window.print()">
      In phiếu A4 / Lưu PDF
    </button>
  </div>
  <main class="standalone-a4-sheet">
    ${bodyInnerHtml}
  </main>
</body>
</html>`;
}

export function createPrintableBlobUrl(title: string, sourceEl: HTMLElement): string {
  const innerHtml = extractPrintableInnerHtml(sourceEl);
  const fullHtml = buildPrintableHtmlDocument(title, innerHtml);
  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
  return URL.createObjectURL(blob);
}
