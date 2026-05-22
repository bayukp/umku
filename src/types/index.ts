export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  user_id: string;
  created_at?: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  date: string;
  due_date?: string;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  total: number;
  user_id: string;
  created_at?: string;
  customers?: Customer;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  price: number;
  total: number;
  created_at?: string;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  date: string;
  method?: string;
  created_at?: string;
}
