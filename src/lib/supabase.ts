/**
 * UMKU Data API
 * MVP: Uses localStorage only (no Supabase dependency)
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
  getDashboardStats as lsGetDashboardStats,
  getSettings as lsGetSettings,
  saveSettings as lsSaveSettings,
  seedDemoData as lsSeedDemoData,
  AppSettings,
} from "./localStorage";

export type { AppSettings } from "./localStorage";

// ============================
// AUTH (bypassed for MVP)
// ============================

export async function getUser() {
  return { id: "local_user", email: "user@umku.id" };
}

// ============================
// CUSTOMERS
// ============================

export async function getCustomers() {
  const data = await lsGetCustomers();
  return { data, error: null };
}

export async function createCustomer(customer: { name: string; phone?: string; email?: string }) {
  try {
    const data = await lsCreateCustomer(customer);
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error };
  }
}

export async function getCustomerById(id: string) {
  const data = await lsGetCustomerById(id);
  return { data, error: null };
}

// ============================
// INVOICES
// ============================

export async function getInvoices() {
  const data = await lsGetInvoices();
  return { data, error: null };
}

export async function getInvoiceById(id: string) {
  const data = await lsGetInvoiceById(id);
  return { data, error: null };
}

export async function createInvoice(invoice: {
  invoice_number: string;
  customer_id: string;
  invoice_date: string;
  due_date?: string;
  total: number;
  line_items: Array<{
    description: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  status: string;
}) {
  try {
    const data = await lsCreateInvoice(invoice as any);
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error };
  }
}

export async function updateInvoice(id: string, data: any) {
  try {
    const result = await lsUpdateInvoice(id, data);
    return { data: result, error: null };
  } catch (error: any) {
    return { data: null, error };
  }
}

export async function deleteInvoice(id: string) {
  try {
    await lsDeleteInvoice(id);
    return { error: null };
  } catch (error: any) {
    return { error };
  }
}

export async function updateInvoiceStatus(id: string, status: string) {
  try {
    const data = await lsUpdateInvoiceStatus(id, status as any);
    return { data, error: null };
  } catch (error: any) {
    return { data: null, error };
  }
}

export async function checkOverdueInvoices() {
  return lsCheckOverdueInvoices();
}

// ============================
// SETTINGS
// ============================

export function getAppSettings(): AppSettings {
  return lsGetSettings();
}

export function saveAppSettings(settings: AppSettings): void {
  lsSaveSettings(settings);
}

// ============================
// SEEDING
// ============================

export function initDemoData() {
  if (typeof window !== "undefined") {
    lsSeedDemoData();
  }
}

// ============================
// STATS
// ============================

export async function getDashboardStats() {
  return lsGetDashboardStats();
}

// Legacy export for compatibility
export const supabase = {
  auth: {
    getUser: async () => ({ data: { user: null }, error: null }),
    signOut: async () => {},
    signInWithPassword: async () => ({ error: null }),
    signUp: async () => ({ error: null }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
  },
};
