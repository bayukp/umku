/**
 * UMKU Invoice Operations
 * Uses localStorage for MVP (no Supabase dependency)
 */

import {
  getCustomers as lsGetCustomers,
  getCustomerById as lsGetCustomerById,
  createCustomer as lsCreateCustomer,
  getInvoices as lsGetInvoices,
  getInvoiceById as lsGetInvoiceById,
  createInvoice as lsCreateInvoice,
  updateInvoice as lsUpdateInvoice,
  deleteInvoice as lsDeleteInvoice,
  updateInvoiceStatus as lsUpdateInvoiceStatus,
  checkOverdueInvoices as lsCheckOverdueInvoices,
} from "./localStorage";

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

export async function getCustomers(): Promise<Customer[]> {
  return lsGetCustomers();
}

export async function createCustomer(data: Omit<Customer, "id" | "created_at">): Promise<Customer> {
  return lsCreateCustomer(data);
}

export async function getCustomerById(id: string): Promise<Customer> {
  const customer = await lsGetCustomerById(id);
  if (!customer) throw new Error("Customer not found");
  return customer;
}

// ============================
// Invoice Operations
// ============================

export async function createInvoice(data: Omit<Invoice, "id" | "created_at" | "updated_at" | "user_id">): Promise<Invoice> {
  return lsCreateInvoice(data);
}

export async function getInvoices(): Promise<Invoice[]> {
  return lsGetInvoices();
}

export async function getInvoiceById(id: string): Promise<Invoice> {
  const invoice = await lsGetInvoiceById(id);
  if (!invoice) throw new Error("Invoice not found");
  return invoice;
}

export async function updateInvoice(id: string, data: Partial<Invoice>): Promise<Invoice> {
  return lsUpdateInvoice(id, data);
}

export async function deleteInvoice(id: string): Promise<void> {
  await lsDeleteInvoice(id);
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
  return lsUpdateInvoiceStatus(id, status);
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
  return lsCheckOverdueInvoices();
}
