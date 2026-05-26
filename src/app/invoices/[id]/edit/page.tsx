"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Invoice,
  InvoiceLineItem,
  Customer,
  getInvoiceById,
  updateInvoice,
  getCustomers,
  createCustomer,
  generateInvoiceNumber,
  getDefaultDueDate,
  getToday,
} from "@/lib/invoices";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { ArrowLeft, Plus, Trash2, ChevronDown, UserPlus, Loader2 } from "lucide-react";

export default function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [invoiceId, setInvoiceId] = useState<string>("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [invoice, setInvoice] = useState<Partial<Invoice>>({
    invoice_number: "",
    invoice_date: getToday(),
    due_date: getDefaultDueDate(),
    status: "draft",
    line_items: [{ description: "", quantity: 1, price: 0, total: 0 }],
    total: 0,
    customer_id: "",
  });

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    params.then(({ id }) => {
      setInvoiceId(id);
      loadInvoice(id);
    });
  }, [params]);

  async function loadInvoice(id: string) {
    setLoading(true);
    try {
      const [invoiceData, customersData] = await Promise.all([
        getInvoiceById(id),
        getCustomers(),
      ]);
      
      if (!invoiceData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setCustomers(customersData || []);
      setInvoice({
        ...invoiceData,
        line_items: invoiceData.line_items || [],
      });
    } catch (err) {
      console.error("Gagal memuat invoice:", err);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  const calculateLineTotal = (item: InvoiceLineItem): number => {
    return item.quantity * item.price;
  };

  const calculateInvoiceTotal = (items: InvoiceLineItem[]): number => {
    return items.reduce((sum, item) => sum + calculateLineTotal(item), 0);
  };

  const updateLineItem = (index: number, field: keyof InvoiceLineItem, value: any) => {
    const updated = [...(invoice.line_items || [])];
    updated[index] = { ...updated[index], [field]: value };
    if (field === "quantity" || field === "price") {
      updated[index].total = calculateLineTotal(updated[index]);
    }
    setInvoice({
      ...invoice,
      line_items: updated,
      total: calculateInvoiceTotal(updated),
    });
  };

  const addLineItem = () => {
    const updated = [
      ...(invoice.line_items || []),
      { description: "", quantity: 1, price: 0, total: 0 },
    ];
    setInvoice({
      ...invoice,
      line_items: updated,
    });
  };

  const removeLineItem = (index: number) => {
    const updated = [...(invoice.line_items || [])];
    updated.splice(index, 1);
    if (updated.length === 0) {
      updated.push({ description: "", quantity: 1, price: 0, total: 0 });
    }
    setInvoice({
      ...invoice,
      line_items: updated,
      total: calculateInvoiceTotal(updated),
    });
  };

  const handleSelectCustomer = (customer: Customer) => {
    setInvoice({ ...invoice, customer_id: customer.id! });
    setCustomerDropdownOpen(false);
  };

  const handleAddNewCustomer = async () => {
    if (!newCustomer.name.trim()) return;
    try {
      const customer = await createCustomer(newCustomer);
      setCustomers([...customers, customer]);
      setInvoice({ ...invoice, customer_id: customer.id! });
      setShowNewCustomer(false);
      setNewCustomer({ name: "", phone: "", email: "" });
    } catch (err) {
      console.error("Gagal menambah pelanggan:", err);
      alert("Gagal menambah pelanggan. Silakan coba lagi.");
    }
  };

  const handleSave = async () => {
    if (!invoice.customer_id) {
      alert("Pilih pelanggan terlebih dahulu");
      return;
    }
    if (!invoice.line_items?.some((item) => item.description.trim())) {
      alert("Tambahkan setidaknya satu item");
      return;
    }

    setSaving(true);
    try {
      const validItems = invoice.line_items!.filter(
        (item) => item.description.trim() && item.quantity > 0
      );
      const total = calculateInvoiceTotal(validItems);

      await updateInvoice(invoiceId, {
        invoice_number: invoice.invoice_number!,
        customer_id: invoice.customer_id!,
        invoice_date: invoice.invoice_date!,
        due_date: invoice.due_date!,
        line_items: validItems,
        total,
      });

      router.push(`/invoices/${invoiceId}`);
    } catch (err) {
      console.error("Gagal menyimpan invoice:", err);
      alert("Gagal menyimpan invoice. Silakan coba lagi.");
      setSaving(false);
    }
  };

  const selectedCustomer = customers.find((c) => c.id === invoice.customer_id);

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin h-6 w-6 border-2 border-slate-900 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900">Invoice tidak ditemukan</p>
          <Button className="mt-4" onClick={() => router.push("/invoices")}>
            Kembali ke Daftar Invoice
          </Button>
        </div>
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
              onClick={() => router.push(`/invoices/${invoiceId}`)}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <h1 className="font-bold text-slate-900">Edit Invoice</h1>
          </div>
          <Button size="sm" onClick={handleSave} isLoading={saving} disabled={saving}>
            Simpan Perubahan
          </Button>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Invoice Info */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                No. Invoice
              </span>
              <span className="text-sm font-mono font-medium text-slate-900">
                {invoice.invoice_number}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Tanggal Invoice
                </label>
                <input
                  type="date"
                  value={invoice.invoice_date}
                  onChange={(e) =>
                    setInvoice({ ...invoice, invoice_date: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Jatuh Tempo
                </label>
                <input
                  type="date"
                  value={invoice.due_date}
                  onChange={(e) =>
                    setInvoice({ ...invoice, due_date: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Selection */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Pelanggan
              </span>
              <button
                onClick={() => setShowNewCustomer(!showNewCustomer)}
                className="text-xs font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {showNewCustomer ? "Pilih Existing" : "Pelanggan Baru"}
              </button>
            </div>

            {!showNewCustomer ? (
              <div className="relative">
                <button
                  onClick={() => setCustomerDropdownOpen(!customerDropdownOpen)}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
                >
                  <span className={selectedCustomer ? "text-slate-900" : "text-slate-400"}>
                    {selectedCustomer?.name || "Pilih pelanggan..."}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {customerDropdownOpen && (
                  <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg max-h-60 overflow-auto">
                    {customers.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-slate-400">
                        Belum ada pelanggan
                      </div>
                    ) : (
                      customers.map((customer) => (
                        <button
                          key={customer.id}
                          onClick={() => handleSelectCustomer(customer)}
                          className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                        >
                          <div className="font-medium text-slate-900">{customer.name}</div>
                          {customer.phone && (
                            <div className="text-xs text-slate-400 mt-0.5">{customer.phone}</div>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <Input
                  label="Nama Pelanggan"
                  placeholder="Masukkan nama pelanggan"
                  value={newCustomer.name}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, name: e.target.value })
                  }
                />
                <Input
                  label="Telepon"
                  placeholder="0812-3456-7890"
                  value={newCustomer.phone}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, phone: e.target.value })
                  }
                />
                <Input
                  label="Email (opsional)"
                  placeholder="email@contoh.com"
                  type="email"
                  value={newCustomer.email}
                  onChange={(e) =>
                    setNewCustomer({ ...newCustomer, email: e.target.value })
                  }
                />
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={handleAddNewCustomer}
                  disabled={!newCustomer.name.trim()}
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Simpan Pelanggan
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Line Items */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Item Invoice
              </span>
              <Button variant="ghost" size="sm" onClick={addLineItem}>
                <Plus className="w-4 h-4 mr-1" />
                Tambah Item
              </Button>
            </div>

            <div className="space-y-3">
              {invoice.line_items?.map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-50 rounded-xl p-3 space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <input
                      type="text"
                      placeholder="Deskripsi item..."
                      value={item.description}
                      onChange={(e) =>
                        updateLineItem(index, "description", e.target.value)
                      }
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                    />
                    {invoice.line_items!.length > 1 && (
                      <button
                        onClick={() => removeLineItem(index)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 font-medium">
                        Qty
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateLineItem(
                            index,
                            "quantity",
                            parseInt(e.target.value) || 1
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] text-slate-400 font-medium">
                        Harga Satuan
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.price}
                        onChange={(e) =>
                          updateLineItem(
                            index,
                            "price",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  {item.total > 0 && (
                    <div className="text-right">
                      <span className="text-xs text-slate-400">
                        Subtotal:{" "}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {formatRupiah(item.total)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Invoice</span>
              <span className="text-xl font-bold text-slate-900">
                {formatRupiah(invoice.total || 0)}
              </span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
