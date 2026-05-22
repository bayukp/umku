import { createClient } from "@supabase/supabase-js";
import { Customer } from "@/types";

function getSupabaseClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

  try {
    return createClient(url, key);
  } catch (e) {
    return createClient("https://placeholder.supabase.co", "placeholder");
  }
}

export const supabase = getSupabaseClient();

// Customer API
export async function getCustomers() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], error: new Error("Not authenticated") };

  return supabase
    .from("customers")
    .select("*")
    .eq("user_id", user.id)
    .order("name");
}

export async function createCustomer(customer: Omit<Customer, "id" | "user_id" | "created_at">) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error("Not authenticated") };

  return supabase
    .from("customers")
    .insert({ ...customer, user_id: user.id })
    .select()
    .single();
}

// Invoice API
export async function getInvoices() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], error: new Error("Not authenticated") };

  return supabase
    .from("invoices")
    .select("*, customers(*)")
    .eq("user_id", user.id)
    .order("date", { ascending: false });
}

export async function getInvoiceById(id: string) {
  return supabase
    .from("invoices")
    .select("*, customers(*), invoice_items(*)")
    .eq("id", id)
    .single();
}

export async function createInvoice(invoice: {
  invoice_number: string;
  customer_id: string;
  date: string;
  due_date?: string;
  total: number;
  items: Array<{
    description: string;
    quantity: number;
    price: number;
    total: number;
  }>;
}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error("Not authenticated") };

  const { data: invData, error: invError } = await supabase
    .from("invoices")
    .insert({
      invoice_number: invoice.invoice_number,
      customer_id: invoice.customer_id,
      date: invoice.date,
      due_date: invoice.due_date,
      total: invoice.total,
      user_id: user.id,
    })
    .select()
    .single();

  if (invError || !invData) return { data: null, error: invError };

  const items = invoice.items.map((item) => ({
    ...item,
    invoice_id: invData.id,
  }));

  const { error: itemsError } = await supabase
    .from("invoice_items")
    .insert(items);

  if (itemsError) return { data: null, error: itemsError };

  return { data: invData, error: null };
}

export async function updateInvoiceStatus(id: string, status: string) {
  return supabase
    .from("invoices")
    .update({ status })
    .eq("id", id);
}

export async function deleteInvoice(id: string) {
  return supabase
    .from("invoices")
    .delete()
    .eq("id", id);
}
