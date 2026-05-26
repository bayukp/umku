/**
 * UMKU LocalStorage Data Layer
 * Replaces Supabase dependency for MVP deployment
 * Uses localStorage with JSON serialization
 */

import {
  Invoice,
  InvoiceLineItem,
  Customer,
  InvoiceStatus,
} from "./invoices";

const STORAGE_KEYS = {
  CUSTOMERS: "umku_customers",
  INVOICES: "umku_invoices",
  SETTINGS: "umku_settings",
};

// Generate deterministic ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================
// Generic Storage Helpers
// ============================

function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Failed to save to localStorage:", e);
  }
}

// ============================
// Settings
// ============================

export interface AppSettings {
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  logoUrl: string;
}

export function getSettings(): AppSettings {
  return getItem<AppSettings>(STORAGE_KEYS.SETTINGS, {
    companyName: "Nama Bisnis Anda",
    companyAddress: "",
    companyPhone: "",
    companyEmail: "",
    logoUrl: "",
  });
}

export function saveSettings(settings: AppSettings): void {
  setItem(STORAGE_KEYS.SETTINGS, settings);
}

// ============================
// Customers
// ============================

export async function getCustomers(): Promise<Customer[]> {
  return getItem<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const customers = await getCustomers();
  return customers.find((c) => c.id === id) || null;
}

export async function createCustomer(
  data: Omit<Customer, "id" | "created_at">
): Promise<Customer> {
  const customers = await getCustomers();
  const newCustomer: Customer = {
    ...data,
    id: generateId(),
    created_at: new Date().toISOString(),
  };
  customers.push(newCustomer);
  setItem(STORAGE_KEYS.CUSTOMERS, customers);
  return newCustomer;
}

export async function updateCustomer(
  id: string,
  data: Partial<Customer>
): Promise<Customer> {
  const customers = await getCustomers();
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Customer not found");
  customers[index] = { ...customers[index], ...data };
  setItem(STORAGE_KEYS.CUSTOMERS, customers);
  return customers[index];
}

export async function deleteCustomer(id: string): Promise<void> {
  const customers = await getCustomers();
  const filtered = customers.filter((c) => c.id !== id);
  setItem(STORAGE_KEYS.CUSTOMERS, filtered);
}

// ============================
// Invoices
// ============================

export async function getInvoices(): Promise<Invoice[]> {
  const invoices = getItem<Invoice[]>(STORAGE_KEYS.INVOICES, []);
  // Enrich with customer data
  const customers = await getCustomers();
  return invoices.map((inv) => ({
    ...inv,
    customer: customers.find((c) => c.id === inv.customer_id),
  }));
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  const invoices = await getInvoices();
  return invoices.find((inv) => inv.id === id) || null;
}

export async function createInvoice(
  data: Omit<Invoice, "id" | "created_at" | "updated_at" | "user_id">
): Promise<Invoice> {
  const invoices = getItem<Invoice[]>(STORAGE_KEYS.INVOICES, []);
  const newInvoice: Invoice = {
    ...data,
    id: generateId(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: "local_user",
  };
  invoices.push(newInvoice);
  setItem(STORAGE_KEYS.INVOICES, invoices);
  return newInvoice;
}

export async function updateInvoice(
  id: string,
  data: Partial<Invoice>
): Promise<Invoice> {
  const invoices = getItem<Invoice[]>(STORAGE_KEYS.INVOICES, []);
  const index = invoices.findIndex((inv) => inv.id === id);
  if (index === -1) throw new Error("Invoice not found");
  invoices[index] = {
    ...invoices[index],
    ...data,
    updated_at: new Date().toISOString(),
  };
  setItem(STORAGE_KEYS.INVOICES, invoices);
  return invoices[index];
}

export async function deleteInvoice(id: string): Promise<void> {
  const invoices = getItem<Invoice[]>(STORAGE_KEYS.INVOICES, []);
  const filtered = invoices.filter((inv) => inv.id !== id);
  setItem(STORAGE_KEYS.INVOICES, filtered);
}

export async function updateInvoiceStatus(
  id: string,
  status: InvoiceStatus
): Promise<Invoice> {
  return updateInvoice(id, { status });
}

// ============================
// Stats
// ============================

export interface DashboardStats {
  totalInvoices: number;
  totalCustomers: number;
  totalRevenue: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  totalPending: number;
  totalOverdue: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const invoices = await getInvoices();
  const customers = await getCustomers();

  const paidInvoices = invoices.filter((inv) => inv.status === "paid");
  const pending = invoices.filter(
    (inv) => inv.status === "sent" || inv.status === "draft"
  );
  const overdue = invoices.filter((inv) => inv.status === "overdue");

  return {
    totalInvoices: invoices.length,
    totalCustomers: customers.length,
    totalRevenue: paidInvoices.reduce((sum, inv) => sum + inv.total, 0),
    paidInvoices: paidInvoices.length,
    pendingInvoices: pending.length,
    overdueInvoices: overdue.length,
    totalPending: pending.reduce((sum, inv) => sum + inv.total, 0),
    totalOverdue: overdue.reduce((sum, inv) => sum + inv.total, 0),
  };
}

// ============================
// Check Overdue
// ============================

export async function checkOverdueInvoices(): Promise<number> {
  const invoices = getItem<Invoice[]>(STORAGE_KEYS.INVOICES, []);
  const today = new Date().toISOString().split("T")[0];
  let updated = 0;

  const updatedInvoices = invoices.map((inv) => {
    if (inv.status === "sent" && inv.due_date && inv.due_date < today) {
      updated++;
      return { ...inv, status: "overdue" as InvoiceStatus, updated_at: new Date().toISOString() };
    }
    return inv;
  });

  if (updated > 0) {
    setItem(STORAGE_KEYS.INVOICES, updatedInvoices);
  }
  return updated;
}

// ============================
// Seed Demo Data (for first-time users)
// ============================

export function seedDemoData(): void {
  if (typeof window === "undefined") return;
  
  // Check if already seeded
  if (localStorage.getItem("umku_seeded")) return;

  const demoCustomers: Customer[] = [
    {
      id: "demo-customer-1",
      name: "Toko Makmur",
      phone: "0812-3456-7890",
      email: "toko@makmur.id",
      created_at: new Date().toISOString(),
    },
    {
      id: "demo-customer-2",
      name: "Warung Bu Siti",
      phone: "0813-9876-5432",
      email: "",
      created_at: new Date().toISOString(),
    },
  ];

  const demoInvoices: Invoice[] = [
    {
      id: "demo-invoice-1",
      invoice_number: "INV-202505-001",
      customer_id: "demo-customer-1",
      invoice_date: new Date().toISOString().split("T")[0],
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      line_items: [
        { id: "item-1", description: "Produk A", quantity: 5, price: 50000, total: 250000 },
        { id: "item-2", description: "Produk B", quantity: 2, price: 75000, total: 150000 },
      ],
      total: 400000,
      status: "sent",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: "local_user",
    },
    {
      id: "demo-invoice-2",
      invoice_number: "INV-202505-002",
      customer_id: "demo-customer-2",
      invoice_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      due_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      line_items: [
        { id: "item-3", description: "Jasa Konsultasi", quantity: 1, price: 1000000, total: 1000000 },
      ],
      total: 1000000,
      status: "overdue",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: "local_user",
    },
  ];

  setItem(STORAGE_KEYS.CUSTOMERS, demoCustomers);
  setItem(STORAGE_KEYS.INVOICES, demoInvoices);
  localStorage.setItem("umku_seeded", "true");
}

// Clear all data (for testing/reset)
export function clearAllData(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
  localStorage.removeItem(STORAGE_KEYS.INVOICES);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem("umku_seeded");
}
