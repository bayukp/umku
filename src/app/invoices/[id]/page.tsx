"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Invoice,
  getInvoiceById,
  updateInvoiceStatus,
  deleteInvoice,
  getStatusLabel,
  getStatusVariant,
  canEdit,
  canSend,
  canMarkPaid,
  canShare,
} from "@/lib/invoices";
import { shareInvoice } from "@/lib/share";
import { downloadInvoiceHTML } from "@/lib/pdf";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowLeft,
  Send,
  CheckCircle,
  Download,
  Share2,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Calendar,
  AlertTriangle,
  Loader2,
  MoreHorizontal,
} from "lucide-react";

export default function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    params.then(({ id }) => loadInvoice(id));
  }, [params]);

  async function loadInvoice(id: string) {
    setLoading(true);
    try {
      const data = await getInvoiceById(id);
      setInvoice(data);
    } catch (err) {
      console.error("Gagal memuat invoice:", err);
      router.push("/invoices");
    } finally {
      setLoading(false);
    }
  }

  const handleSend = async () => {
    if (!invoice) return;
    setActionLoading("send");
    try {
      const updated = await updateInvoiceStatus(invoice.id!, "sent");
      setInvoice(updated);
    } catch (err) {
      console.error("Gagal mengirim invoice:", err);
      alert("Gagal mengirim invoice");
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkPaid = async () => {
    if (!invoice) return;
    setActionLoading("paid");
    try {
      const updated = await updateInvoiceStatus(invoice.id!, "paid");
      setInvoice(updated);
    } catch (err) {
      console.error("Gagal menandai lunas:", err);
      alert("Gagal menandai invoice sebagai lunas");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!invoice) return;
    if (!confirm("Yakin ingin menghapus invoice ini?")) return;
    setActionLoading("delete");
    try {
      await deleteInvoice(invoice.id!);
      router.push("/invoices");
    } catch (err) {
      console.error("Gagal menghapus invoice:", err);
      alert("Gagal menghapus invoice");
      setActionLoading(null);
    }
  };

  const handleShare = async () => {
    if (!invoice) return;
    setActionLoading("share");
    try {
      // Generate PDF blob from invoice data
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      
      // Simple PDF content
      doc.setFontSize(20);
      doc.text("INVOICE", 105, 20, { align: "center" });
      doc.setFontSize(12);
      doc.text(`No: ${invoice.invoice_number}`, 20, 40);
      doc.text(`Customer: ${invoice.customer?.name || "N/A"}`, 20, 50);
      doc.text(`Date: ${invoice.invoice_date}`, 20, 60);
      doc.text(`Total: Rp ${invoice.total.toLocaleString("id-ID")}`, 20, 70);
      
      const pdfBlob = doc.output("blob");
      const shared = await shareInvoice(
        pdfBlob,
        invoice.invoice_number,
        invoice.customer?.name || "Customer"
      );
      
      if (shared.success) {
        alert(shared.method === "share" ? "Invoice berhasil dibagikan" : "Invoice telah diunduh");
      }
    } catch (err) {
      console.error("Gagal membagikan invoice:", err);
      alert("Gagal membagikan invoice");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownload = () => {
    if (!invoice) return;
    downloadInvoiceHTML(invoice);
  };

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const isOverdue = (inv: Invoice) => {
    if (inv.status === "paid" || inv.status === "cancelled") return false;
    const due = new Date(inv.due_date);
    const today = new Date();
    return due < today;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-500">Invoice tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/invoices")}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div>
              <h1 className="font-bold text-slate-900 text-sm leading-tight">
                {invoice.invoice_number}
              </h1>
              <Badge variant={getStatusVariant(invoice.status)} className="mt-0.5">
                {getStatusLabel(invoice.status)}
              </Badge>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <MoreHorizontal className="w-5 h-5 text-slate-600" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-1 w-48 rounded-xl border border-slate-200 bg-white shadow-lg z-20">
                {canEdit(invoice.status) && (
                  <button
                    onClick={() => {
                      router.push(`/invoices/${invoice.id}/edit`);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Pencil className="w-4 h-4 text-slate-400" />
                    Edit Invoice
                  </button>
                )}
                <button
                  onClick={() => {
                    handleDownload();
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-slate-400" />
                  Unduh Invoice
                </button>
                {canSend(invoice.status) && (
                  <button
                    onClick={() => {
                      handleSend();
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Send className="w-4 h-4 text-slate-400" />
                    Kirim Invoice
                  </button>
                )}
                <button
                  onClick={() => {
                    handleDelete();
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 text-red-600 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Invoice
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Actions Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto">
          {canEdit(invoice.status) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push(`/invoices/${invoice.id}/edit`)}
            >
              <Pencil className="w-3.5 h-3.5 mr-1.5" />
              Edit
            </Button>
          )}
          {canSend(invoice.status) && (
            <Button
              size="sm"
              onClick={handleSend}
              isLoading={actionLoading === "send"}
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              Kirim
            </Button>
          )}
          {canMarkPaid(invoice.status) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleMarkPaid}
              isLoading={actionLoading === "paid"}
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
              Tandai Lunas
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Unduh
          </Button>
          {canShare(invoice.status) && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              isLoading={actionLoading === "share"}
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5" />
              Bagikan
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Overdue Warning */}
        {isOverdue(invoice) && invoice.status === "sent" && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">Invoice Jatuh Tempo</p>
              <p className="text-xs text-red-600 mt-0.5">
                Invoice ini sudah melewati tanggal jatuh tempo. Status akan otomatis berubah menjadi Jatuh Tempo.
              </p>
            </div>
          </div>
        )}

        {/* Customer Info */}
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
              Ditagihkan Kepada
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-white">
                    {invoice.customer?.name?.charAt(0)?.toUpperCase() || "P"}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">
                    {invoice.customer?.name || "Pelanggan"}
                  </h3>
                </div>
              </div>
              {invoice.customer?.phone && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Phone className="w-3.5 h-3.5" />
                  {invoice.customer.phone}
                </div>
              )}
              {invoice.customer?.email && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Mail className="w-3.5 h-3.5" />
                  {invoice.customer.email}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Invoice Details */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Detail Invoice
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400 mb-0.5">Tanggal Invoice</p>
                <div className="flex items-center gap-1.5 text-sm text-slate-900">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(invoice.invoice_date)}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-0.5">Jatuh Tempo</p>
                <div className={`flex items-center gap-1.5 text-sm ${isOverdue(invoice) && invoice.status !== "paid" ? "text-red-600 font-medium" : "text-slate-900"}`}>
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(invoice.due_date)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Line Items */}
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-4">
              Item Invoice
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left text-xs font-medium text-slate-400 pb-2 pr-3">#</th>
                    <th className="text-left text-xs font-medium text-slate-400 pb-2 pr-3">Deskripsi</th>
                    <th className="text-center text-xs font-medium text-slate-400 pb-2 px-3">Qty</th>
                    <th className="text-right text-xs font-medium text-slate-400 pb-2 px-3">Harga</th>
                    <th className="text-right text-xs font-medium text-slate-400 pb-2 pl-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.line_items.map((item, index) => (
                    <tr key={index} className="border-b border-slate-50 last:border-0">
                      <td className="py-3 pr-3 text-sm text-slate-400">{index + 1}</td>
                      <td className="py-3 pr-3 text-sm text-slate-900">{item.description}</td>
                      <td className="py-3 px-3 text-sm text-slate-600 text-center">{item.quantity}</td>
                      <td className="py-3 px-3 text-sm text-slate-600 text-right">{formatRupiah(item.price)}</td>
                      <td className="py-3 pl-3 text-sm font-medium text-slate-900 text-right">{formatRupiah(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total</span>
              <span className="text-lg font-bold text-slate-900">
                {formatRupiah(invoice.total)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Payment Instructions */}
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
              Instruksi Pembayaran
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Silakan transfer ke rekening berikut:<br />
              Bank: [Nama Bank]<br />
              No. Rekening: [Nomor Rekening]<br />
              Atas Nama: [Nama Pemilik Rekening]
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
