import { supabase } from "./supabase";

// Types
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface InvoiceLineItem {
  id?: string;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Customer {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
  created_at?: string;
}

export interface Invoice {
  id?: string;
  invoice_number: string;
  customer_id: string;
  customer?: Customer;
  invoice_date: string;
  due_date: string;
  line_items: InvoiceLineItem[];
  total: number;
  status: InvoiceStatus;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
}

// Invoice Number Generator
export function generateInvoiceNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const random = String(Math.floor(1 + Math.random() * 999)).padStart(3, "0");
  return `INV-${year}${month}-${random}`;
}

// Calculate due date (+14 days)
export function getDefaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().split("T")[0];
}

// Get today in YYYY-MM-DD
export function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

// ============================
// Customer Operations
// ============================

export async function getCustomers() {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return (data || []) as Customer[];
}

export async function createCustomer(data: Omit<Customer, "id" | "created_at">) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data: customer, error } = await supabase
    .from("customers")
    .insert({ ...data, user_id: user.id })
    .select()
    .single();

  if (error) throw error;
  return customer as Customer;
}

export async function getCustomerById(id: string) {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as Customer;
}

// ============================
// Invoice Operations
// ============================

export async function createInvoice(data: Omit<Invoice, "id" | "created_at" | "updated_at" | "user_id">) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      ...data,
      user_id: user.id,
    })
    .select(`
      *,
      customer:customers(*)
    `)
    .single();

  if (error) throw error;
  return invoice as Invoice;
}

export async function getInvoices() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      customer:customers(name, phone, email)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []) as Invoice[];
}

export async function getInvoiceById(id: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      customer:customers(*)
    `)
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) throw error;
  return data as Invoice;
}

export async function updateInvoice(id: string, data: Partial<Invoice>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data: invoice, error } = await supabase
    .from("invoices")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select(`
      *,
      customer:customers(*)
    `)
    .single();

  if (error) throw error;
  return invoice as Invoice;
}

export async function deleteInvoice(id: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { error } = await supabase
    .from("invoices")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw error;
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("invoices")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select(`
      *,
      customer:customers(*)
    `)
    .single();

  if (error) throw error;
  return data as Invoice;
}

// ============================
// Status Helpers
// ============================

export function getStatusLabel(status: InvoiceStatus): string {
  const labels: Record<InvoiceStatus, string> = {
    draft: "Draft",
    sent: "Terkirim",
    paid: "Lunas",
    overdue: "Jatuh Tempo",
    cancelled: "Dibatalkan",
  };
  return labels[status] || status;
}

export function getStatusVariant(status: InvoiceStatus) {
  const variants: Record<InvoiceStatus, any> = {
    draft: "secondary",
    sent: "warning",
    paid: "success",
    overdue: "danger",
    cancelled: "outline",
  };
  return variants[status] || "default";
}

export function canEdit(status: InvoiceStatus): boolean {
  return status === "draft";
}

export function canSend(status: InvoiceStatus): boolean {
  return status === "draft";
}

export function canMarkPaid(status: InvoiceStatus): boolean {
  return status === "sent" || status === "overdue";
}

export function canCancel(status: InvoiceStatus): boolean {
  return status === "draft";
}

export function canShare(status: InvoiceStatus): boolean {
  return status !== "draft" && status !== "cancelled";
}

// Check for overdue invoices and update status
export async function checkOverdueInvoices(): Promise<number> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;

  const today = new Date().toISOString().split("T")[0];

  const { data: overdueInvoices, error: fetchError } = await supabase
    .from("invoices")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "sent")
    .lt("due_date", today);

  if (fetchError || !overdueInvoices || overdueInvoices.length === 0) return 0;

  const ids = overdueInvoices.map((inv) => inv.id);

  const { error: updateError } = await supabase
    .from("invoices")
    .update({ status: "overdue", updated_at: new Date().toISOString() })
    .in("id", ids)
    .eq("user_id", user.id);

  if (updateError) return 0;
  return ids.length;
}
