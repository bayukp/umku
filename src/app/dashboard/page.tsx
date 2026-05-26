"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getInvoices, getCustomers, checkOverdueInvoices } from "@/lib/invoices";
import { getDashboardStats, initDemoData } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatRupiah } from "@/lib/utils";
import { FileText, Users, TrendingUp, TrendingDown, Plus, AlertTriangle, Settings } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    paidInvoices: 0,
    pendingInvoices: 0,
    overdueInvoices: 0,
    totalPending: 0,
    totalOverdue: 0,
  });
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);

  useEffect(() => {
    // Initialize demo data on first load
    initDemoData();
    loadData();
  }, []);

  async function loadData() {
    try {
      // Check and update overdue invoices
      await checkOverdueInvoices();
      
      // Get dashboard stats
      const dashboardStats = await getDashboardStats();
      setStats(dashboardStats);
      
      // Get recent invoices
      const invoices = await getInvoices();
      setRecentInvoices(invoices?.slice(0, 5) || []);
    } catch (err) {
      console.error("Gagal memuat data:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin h-6 w-6 border-2 border-slate-900 border-t-transparent rounded-full" />
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    draft: "bg-slate-100 text-slate-700",
    sent: "bg-blue-100 text-blue-700",
    paid: "bg-green-100 text-green-700",
    overdue: "bg-red-100 text-red-700",
    cancelled: "bg-gray-100 text-gray-700",
  };

  const statusLabels: Record<string, string> = {
    draft: "Draft",
    sent: "Terkirim",
    paid: "Lunas",
    overdue: "Jatuh Tempo",
    cancelled: "Dibatalkan",
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">UMKU</span>
          </div>
          <Link href="/settings">
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div>
          <p className="text-sm text-slate-500">Selamat datang,</p>
          <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        </div>

        {/* Quick Action */}
        <Link href="/invoices/new">
          <Card className="bg-slate-900 text-white border-slate-800 cursor-pointer hover:bg-slate-800 transition-colors">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold">Buat Invoice Baru</p>
                <p className="text-xs text-slate-300">Buat dan bagikan invoice dalam hitungan menit</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="text-xs text-slate-500">Total Invoice</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stats.totalInvoices}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-slate-500" />
                <span className="text-xs text-slate-500">Pelanggan</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stats.totalCustomers}</p>
            </CardContent>
          </Card>

          <Card className="bg-green-50 border-green-100">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-600">Pendapatan</span>
              </div>
              <p className="text-xl font-bold text-green-700">{formatRupiah(stats.totalRevenue)}</p>
            </CardContent>
          </Card>

          <Card className="bg-amber-50 border-amber-100">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-4 h-4 text-amber-600" />
                <span className="text-xs text-amber-600">Menunggu</span>
              </div>
              <p className="text-xl font-bold text-amber-700">{stats.pendingInvoices}</p>
            </CardContent>
          </Card>
        </div>

        {/* Overdue alert */}
        {stats.overdueInvoices > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">{stats.overdueInvoices} Invoice Jatuh Tempo</p>
              <p className="text-xs text-red-600 mt-0.5">
                Total tunggakan: {formatRupiah(stats.totalOverdue)}
              </p>
            </div>
          </div>
        )}

        {/* Recent invoices */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">Invoice Terbaru</h2>
            <Link href="/invoices">
              <Button variant="ghost" size="sm" className="text-xs">
                Lihat Semua
              </Button>
            </Link>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Belum ada invoice</p>
              <Link href="/invoices/new">
                <Button className="mt-4" size="sm">
                  Buat Invoice Pertama
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentInvoices.map((inv) => (
                <Link key={inv.id} href={`/invoices/${inv.id}`}>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{inv.invoice_number}</p>
                          <p className="text-xs text-slate-500">{inv.customer?.name || "Tanpa Nama"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold">{formatRupiah(inv.total)}</p>
                          <Badge className={`text-xs ${statusColors[inv.status] || ""}`}>
                            {statusLabels[inv.status] || inv.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
