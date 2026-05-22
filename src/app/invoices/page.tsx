"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Invoice,
  InvoiceStatus,
  getInvoices,
  deleteInvoice,
  getStatusLabel,
  getStatusVariant,
  checkOverdueInvoices,
} from "@/lib/invoices";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  Plus,
  Search,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Filter,
  Trash2,
  ChevronRight,
  Loader2,
  ArrowLeft,
} from "lucide-react";

type StatusFilter = "all" | InvoiceStatus;

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const statusFilters: { value: StatusFilter; label: string; icon: any; color: string }[] = [
    { value: "all", label: "Semua", icon: FileText, color: "text-slate-500" },
    { value: "draft", label: "Draft", icon: FileText, color: "text-slate-400" },
    { value: "sent", label: "Terkirim", icon: Clock, color: "text-amber-500" },
    { value: "paid", label: "Lunas", icon: CheckCircle, color: "text-emerald-500" },
    { value: "overdue", label: "Jatuh Tempo", icon: AlertTriangle, color: "text-red-500" },
    { value: "cancelled", label: "Dibatalkan", icon: XCircle, color: "text-slate-400" },
  ];

  useEffect(() => {
    loadInvoices();
  }, []);

  async function loadInvoices() {
    setLoading(true);
    try {
      // Check overdue invoices first
      await checkOverdueInvoices();
      const data = await getInvoices();
      setInvoices(data || []);
    } catch (err) {
      console.error("Gagal memuat invoice:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Yakin ingin menghapus invoice ini?")) return;
    setDeletingId(id);
    try {
      await deleteInvoice(id);
      setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    } catch (err) {
      console.error("Gagal menghapus invoice:", err);
      alert("Gagal menghapus invoice");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesStatus =
      statusFilter === "all" || invoice.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      invoice.invoice_number
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      invoice.customer?.name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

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
      month: "short",
      year: "numeric",
    });
  };

  const activeFilterCount = statusFilter !== "all" ? 1 : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <h1 className="font-bold text-slate-900">Invoice</h1>
          </div>
          <Button size="sm" onClick={() => router.push("/invoices/new")}>
            <Plus className="w-4 h-4 mr-1.5" />
            Baru
          </Button>
        </div>
      </header>

      {/* Search & Filter */}
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nomor invoice atau pelanggan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                activeFilterCount > 0
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Filter className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="ml-0.5">{activeFilterCount}</span>
              )}
            </button>
            {showFilterMenu && (
              <div className="absolute right-0 mt-1 w-44 rounded-xl border border-slate-200 bg-white shadow-lg z-20">
                {statusFilters.map((filter) => {
                  const Icon = filter.icon;
                  return (
                    <button
                      key={filter.value}
                      onClick={() => {
                        setStatusFilter(filter.value);
                        setShowFilterMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 flex items-center gap-2 ${
                        statusFilter === filter.value
                          ? "bg-slate-50 font-medium"
                          : ""
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${filter.color}`} />
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Status Pills (horizontal scroll on mobile) */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
          {statusFilters.map((filter) => {
            const Icon = filter.icon;
            const count =
              filter.value === "all"
                ? invoices.length
                : invoices.filter((i) => i.status === filter.value).length;
            const isActive = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${!isActive ? filter.color : ""}`} />
                {filter.label}
                <span
                  className={`ml-0.5 ${
                    isActive ? "text-slate-300" : "text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Invoice List */}
      <main className="max-w-2xl mx-auto px-4 pb-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-400 mb-1">
              {invoices.length === 0
                ? "Belum ada invoice"
                : "Tidak ada invoice yang cocok"}
            </p>
            {invoices.length === 0 && (
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => router.push("/invoices/new")}
              >
                Buat Invoice Pertama
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredInvoices.map((invoice) => (
              <Card
                key={invoice.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => router.push(`/invoices/${invoice.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {invoice.invoice_number}
                        </span>
                        <Badge variant={getStatusVariant(invoice.status)} className="flex-shrink-0">
                          {getStatusLabel(invoice.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 truncate mb-1">
                        {invoice.customer?.name || "Tanpa Nama"}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span>{formatDate(invoice.invoice_date)}</span>
                        <span>&bull;</span>
                        <span>{formatDate(invoice.due_date)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(invoice.total)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleDelete(invoice.id!, e)}
                          disabled={deletingId === invoice.id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          {deletingId === invoice.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
