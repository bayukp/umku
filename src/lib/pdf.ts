import { Invoice, InvoiceLineItem } from "./invoices";
import { getAppSettings } from "./supabase";

export function generateInvoicePDF(invoice: Invoice): Blob {
  const html = generateInvoiceHTML(invoice);
  const blob = new Blob([html], { type: "text/html" });
  return blob;
}

export function generateInvoiceHTML(invoice: Invoice): string {
  const settings = typeof window !== "undefined" ? getAppSettings() : {
    companyName: "Nama Bisnis Anda",
    companyAddress: "",
    companyPhone: "",
    companyEmail: "",
    logoUrl: "",
  };
  
  const companyName = settings.companyName || "Nama Bisnis Anda";
  const companyAddress = settings.companyAddress || "";
  const companyPhone = settings.companyPhone || "";
  const companyEmail = settings.companyEmail || "";
  const paymentInstructions = `Transfer ke rekening:\nBank: [Nama Bank]\nNo. Rekening: [Nomor Rekening]\nAtas Nama: [Nama Pemilik Rekening]`;

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const statusLabel: Record<string, string> = {
    draft: "Draft",
    sent: "Terkirim",
    paid: "Lunas",
    overdue: "Jatuh Tempo",
    cancelled: "Dibatalkan",
  };

  const lineItemsHTML = invoice.line_items
    .map(
      (item: InvoiceLineItem, index: number) => `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${index + 1}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${item.description}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; text-align: right;">${formatRupiah(item.price)}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 600;">${formatRupiah(item.total)}</td>
      </tr>
    `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invoice.invoice_number}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; color: #1e293b; background: #fff; }
    .invoice-container { max-width: 800px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
    .company-info h1 { font-size: 24px; font-weight: 700; margin: 0 0 8px 0; color: #0f172a; }
    .company-info p { margin: 0; color: #64748b; font-size: 13px; line-height: 1.5; }
    .invoice-title { text-align: right; }
    .invoice-title h2 { font-size: 32px; font-weight: 700; margin: 0; color: #0f172a; letter-spacing: -1px; }
    .invoice-meta { margin-top: 12px; font-size: 13px; color: #64748b; }
    .invoice-meta p { margin: 4px 0; }
    .invoice-meta strong { color: #334155; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-top: 8px; }
    .status-draft { background: #f1f5f9; color: #475569; }
    .status-sent { background: #fef3c7; color: #92400e; }
    .status-paid { background: #d1fae5; color: #065f46; }
    .status-overdue { background: #fee2e2; color: #991b1b; }
    .status-cancelled { background: #f3f4f6; color: #6b7280; }
    .customer-section { display: flex; justify-content: space-between; margin-bottom: 40px; }
    .customer-info { max-width: 50%; }
    .customer-label { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
    .customer-info h3 { font-size: 16px; font-weight: 600; margin: 0 0 4px 0; color: #0f172a; }
    .customer-info p { margin: 0; color: #64748b; font-size: 13px; line-height: 1.5; }
    .invoice-dates { text-align: right; }
    .invoice-dates p { margin: 0; font-size: 13px; color: #64748b; }
    .invoice-dates strong { color: #334155; display: inline-block; width: 100px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
    thead th { background: #f8fafc; padding: 12px; text-align: left; font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0; }
    thead th:last-child { text-align: right; }
    tbody td { font-size: 13px; color: #334155; }
    tbody td:last-child { text-align: right; }
    .total-section { display: flex; justify-content: flex-end; margin-bottom: 40px; }
    .total-box { min-width: 280px; }
    .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; color: #64748b; }
    .total-row.grand-total { padding: 16px 0; border-top: 2px solid #0f172a; font-size: 18px; font-weight: 700; color: #0f172a; }
    .payment-section { background: #f8fafc; border-radius: 12px; padding: 24px; margin-bottom: 40px; }
    .payment-section h4 { font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 8px 0; }
    .payment-section p { margin: 0; font-size: 13px; color: #334155; line-height: 1.8; }
    .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 40px; padding-top: 24px; border-top: 1px solid #e2e8f0; }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <div class="company-info">
        <h1>${companyName}</h1>
        ${companyAddress ? `<p>${companyAddress}</p>` : ""}
        ${companyPhone ? `<p>${companyPhone}</p>` : ""}
        ${companyEmail ? `<p>${companyEmail}</p>` : ""}
      </div>
      <div class="invoice-title">
        <h2>INVOICE</h2>
        <span class="status-badge status-${invoice.status}">${statusLabel[invoice.status] || invoice.status}</span>
        <div class="invoice-meta">
          <p><strong>No Invoice:</strong> ${invoice.invoice_number}</p>
        </div>
      </div>
    </div>

    <div class="customer-section">
      <div class="customer-info">
        <div class="customer-label">Ditagihkan Kepada</div>
        <h3>${invoice.customer?.name || "Pelanggan"}</h3>
        ${invoice.customer?.phone ? `<p>Telp: ${invoice.customer.phone}</p>` : ""}
        ${invoice.customer?.email ? `<p>Email: ${invoice.customer.email}</p>` : ""}
      </div>
      <div class="invoice-dates">
        <p><strong>Tanggal:</strong> ${formatDate(invoice.invoice_date)}</p>
        <p><strong>Jatuh Tempo:</strong> ${formatDate(invoice.due_date)}</p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 40px;">#</th>
          <th>Deskripsi</th>
          <th style="text-align: center; width: 80px;">Qty</th>
          <th style="text-align: right; width: 120px;">Harga</th>
          <th style="text-align: right; width: 140px;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${lineItemsHTML}
      </tbody>
    </table>

    <div class="total-section">
      <div class="total-box">
        <div class="total-row grand-total">
          <span>Total</span>
          <span>${formatRupiah(invoice.total)}</span>
        </div>
      </div>
    </div>

    <div class="payment-section">
      <h4>Instruksi Pembayaran</h4>
      <p>${paymentInstructions.replace(/\n/g, "<br>")}</p>
    </div>

    <div class="footer">
      <p>Terima kasih telah berbisnis dengan kami.</p>
      <p>Invoice ini dibuat menggunakan UMKU.</p>
    </div>
  </div>
</body>
</html>`;
}

export function downloadInvoiceHTML(invoice: Invoice) {
  const html = generateInvoiceHTML(invoice);
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Invoice-${invoice.invoice_number}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
