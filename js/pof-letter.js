/* Dispo Desk - browser-side Proof of Funds PDF generator */
(function () {
  const TEMPLATE_URLS = [
    'documents/MOJO-Capital-Proof-of-Funds.pdf',
    'MOJO-Capital-Proof-of-Funds.pdf'
  ];

  function value(data, key, fallback) {
    const raw = data[key];
    return raw && String(raw).trim() ? String(raw).trim() : fallback;
  }

  function todayLabel() {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date());
  }

  function dateLabel(raw) {
    if (!raw) return 'TBD';
    const date = new Date(raw + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return raw;
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  function formatMoney(raw) {
    const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0) return raw || 'TBD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num);
  }

  function moneyNumber(raw) {
    const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }

  function bufferedFunds(raw) {
    const purchasePrice = moneyNumber(raw);
    if (!purchasePrice) return formatMoney(raw);
    return formatMoney(String(Math.ceil(purchasePrice * 1.1)));
  }

  function transactionLabel(raw) {
    const labels = {
      'cash-purchase': 'Cash Purchase',
      wholesale: 'Wholesale / Double Close',
      'fix-flip': 'Fix & Flip',
      brrrr: 'BRRRR / Buy & Hold',
      creative: 'Creative Finance / Subject-To / Novation',
      land: 'Land / Lot Purchase',
      commercial: 'Commercial Acquisition',
      other: 'Other'
    };
    return labels[raw] || raw || 'Real Estate Acquisition';
  }

  function borrowerName(data) {
    return value(data, 'company_name', '') ||
      [value(data, 'first_name', ''), value(data, 'last_name', '')].filter(Boolean).join(' ') ||
      'Investor';
  }

  function safeFileName(data) {
    return 'MOJO-Capital-Proof-of-Funds-' +
      borrowerName(data).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() +
      '.pdf';
  }

  function truncateText(text, maxLength) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLength) return clean;
    return clean.slice(0, Math.max(0, maxLength - 1)).trim() + '...';
  }

  function requesterName(data) {
    return value(data, 'company_name', '') ||
      [value(data, 'first_name', ''), value(data, 'last_name', '')].filter(Boolean).join(' ') ||
      'Buyer';
  }

  function drawCenteredText(page, text, opts) {
    const minSize = opts.minSize || 6.5;
    let size = opts.size || 8.5;
    let display = truncateText(text, opts.maxLength || 60);
    let width = opts.font.widthOfTextAtSize(display, size);

    while (width > opts.width && size > minSize) {
      size -= 0.25;
      width = opts.font.widthOfTextAtSize(display, size);
    }

    while (width > opts.width && display.length > 4) {
      display = truncateText(display.slice(0, -4), display.length - 1);
      width = opts.font.widthOfTextAtSize(display, size);
    }

    page.drawText(display, {
      x: opts.x + Math.max(0, (opts.width - width) / 2),
      y: opts.y,
      size: size,
      font: opts.font,
      color: opts.color
    });
  }

  async function loadTemplateDocument() {
    for (const url of TEMPLATE_URLS) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error('Template not found');
        const bytes = await res.arrayBuffer();
        return PDFLib.PDFDocument.load(bytes);
      } catch (err) {
      }
    }
    return null;
  }

  function setTextField(form, names, text) {
    const fields = form.getFields();
    const wanted = names.map(function (name) { return name.toLowerCase(); });
    const field = fields.find(function (candidate) {
      const name = candidate.getName().toLowerCase();
      return wanted.some(function (part) { return name.includes(part); });
    });
    if (!field || typeof field.setText !== 'function') return false;
    field.setText(text);
    return true;
  }

  async function fillTemplate(pdfDoc, data) {
    const form = pdfDoc.getForm();
    const buyer = requesterName(data);
    const address = value(data, 'pof_property_address', 'Property address TBD');
    const purchasePriceRaw = value(data, 'pof_purchase_price', '');
    const price = formatMoney(purchasePriceRaw);
    const fundsAvailable = bufferedFunds(purchasePriceRaw);
    const closeDate = dateLabel(value(data, 'pof_closing_date', ''));
    const transaction = transactionLabel(value(data, 'pof_transaction_type', ''));
    const issued = todayLabel();
    const submissionId = value(data, 'pof_submission_id', '');

    const filledFields = [
      setTextField(form, ['date', 'issued'], issued),
      setTextField(form, ['name', 'buyer', 'borrower', 'entity', 'company'], buyer),
      setTextField(form, ['address', 'property'], address),
      setTextField(form, ['price', 'amount', 'funds', 'purchase'], price),
      setTextField(form, ['closing', 'close'], closeDate),
      setTextField(form, ['transaction', 'type'], transaction)
    ].some(Boolean);

    if (filledFields) {
      const helvetica = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
      form.updateFieldAppearances(helvetica);
      try { form.flatten(); } catch (err) {}
      return pdfDoc;
    }

    const outputDoc = await PDFLib.PDFDocument.create();
    const helvetica = await outputDoc.embedFont(PDFLib.StandardFonts.Helvetica);
    const bold = await outputDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const templatePage = await outputDoc.embedPage(pdfDoc.getPages()[0]);
    const page = outputDoc.addPage([templatePage.width, templatePage.height]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: templatePage.width,
      height: templatePage.height,
      color: PDFLib.rgb(1, 1, 1)
    });
    page.drawPage(templatePage, {
      x: 0,
      y: 0,
      width: templatePage.width,
      height: templatePage.height
    });
    const ink = PDFLib.rgb(0.04, 0.04, 0.04);
    const muted = PDFLib.rgb(0.22, 0.22, 0.22);

    drawCenteredText(page, issued, { x: 104, y: 603.5, width: 166, size: 10, minSize: 8, font: bold, color: ink, maxLength: 28 });
    drawCenteredText(page, address, { x: 184, y: 576.5, width: 230, size: 10, minSize: 7.5, font: bold, color: ink, maxLength: 50 });
    drawCenteredText(page, 'MOJO Capital LLC', { x: 188, y: 528.5, width: 174, size: 10, minSize: 8, font: bold, color: ink, maxLength: 30 });
    drawCenteredText(page, buyer, { x: 66, y: 505.5, width: 174, size: 10, minSize: 7, font: bold, color: ink, maxLength: 36 });
    drawCenteredText(page, address, { x: 245, y: 493.5, width: 253, size: 10, minSize: 7, font: bold, color: ink, maxLength: 50 });
    drawCenteredText(page, fundsAvailable, { x: 346, y: 472.5, width: 195, size: 10, minSize: 8, font: bold, color: ink, maxLength: 22 });
    drawCenteredText(page, price, { x: 276, y: 451.5, width: 110, size: 10, minSize: 8, font: bold, color: ink, maxLength: 22 });
    drawCenteredText(page, transaction, { x: 285, y: 397.5, width: 105, size: 9.5, minSize: 7, font: bold, color: ink, maxLength: 28 });
    drawCenteredText(page, closeDate, { x: 106, y: 379.5, width: 103, size: 10, minSize: 8, font: bold, color: ink, maxLength: 22 });

    if (submissionId) {
      page.drawText('Verification ID: ' + submissionId, {
        x: 66,
        y: 83,
        size: 7,
        font: helvetica,
        color: muted
      });
    }

    return outputDoc;
  }

  async function createFallbackLetter(data) {
    const pdfDoc = await PDFLib.PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const helvetica = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const green = PDFLib.rgb(0.08, 0.25, 0.08);
    const gold = PDFLib.rgb(0.79, 0.64, 0.15);
    const dark = PDFLib.rgb(0.08, 0.08, 0.08);
    const muted = PDFLib.rgb(0.35, 0.35, 0.35);
    const applicant = borrowerName(data);
    const address = value(data, 'pof_property_address', 'Property address TBD');
    const price = formatMoney(value(data, 'pof_purchase_price', ''));
    const closeDate = dateLabel(value(data, 'pof_closing_date', ''));
    const transaction = transactionLabel(value(data, 'pof_transaction_type', ''));
    const submissionId = value(data, 'pof_submission_id', '');

    page.drawRectangle({ x: 0, y: 742, width: 612, height: 50, color: green });
    page.drawRectangle({ x: 0, y: 736, width: 612, height: 6, color: gold });
    page.drawText('MOJO CAPITAL', { x: 54, y: 758, size: 18, font: bold, color: PDFLib.rgb(1, 1, 1) });
    page.drawText('Proof of Funds', { x: 54, y: 682, size: 30, font: bold, color: green });
    page.drawText(todayLabel(), { x: 54, y: 646, size: 11, font: helvetica, color: muted });

    const body =
      'This letter confirms that MOJO Capital has reviewed the submitted acquisition request and has access to funds sufficient to support the proposed real estate transaction described below, subject to final underwriting, contract review, and standard closing conditions.';
    page.drawText(body, { x: 54, y: 600, size: 11, font: helvetica, color: dark, lineHeight: 17, maxWidth: 504 });

    [
      ['Buyer / Entity', applicant],
      ['Property Address', address],
      ['Purchase Price', price],
      ['Target Closing Date', closeDate],
      ['Transaction Type', transaction]
    ].forEach(function (row, index) {
      const y = 520 - index * 32;
      page.drawText(row[0], { x: 54, y, size: 10, font: bold, color: green });
      page.drawText(row[1], { x: 210, y, size: 11, font: helvetica, color: dark, maxWidth: 330 });
    });

    page.drawText('This document is provided for offer and contract support only and does not represent a final loan commitment.', {
      x: 54,
      y: 278,
      size: 9,
      font: helvetica,
      color: muted,
      maxWidth: 504
    });
    if (submissionId) {
      page.drawText('Verification ID: ' + submissionId, { x: 54, y: 246, size: 9, font: helvetica, color: muted });
    }
    page.drawLine({ start: { x: 54, y: 202 }, end: { x: 260, y: 202 }, thickness: 1, color: gold });
    page.drawText('MOJO Capital', { x: 54, y: 182, size: 12, font: bold, color: green });
    page.drawText('Capital Partner', { x: 54, y: 164, size: 10, font: helvetica, color: muted });
    page.drawRectangle({ x: 0, y: 0, width: 612, height: 18, color: green });

    return pdfDoc;
  }

  async function generate(data) {
    if (!window.PDFLib) throw new Error('PDF generator failed to load.');
    const templateDoc = await loadTemplateDocument();
    const pdfDoc = templateDoc ? await fillTemplate(templateDoc, data) : await createFallbackLetter(data);
    const bytes = await pdfDoc.save();
    return {
      bytes: bytes,
      filename: safeFileName(data),
      submissionId: value(data, 'pof_submission_id', ''),
      usedTemplate: Boolean(templateDoc)
    };
  }

  window.DispoDeskPofLetter = { generate: generate };
})();
