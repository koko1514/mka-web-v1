import { LucideIcon } from "lucide-react";

export interface SalesStats {
  total_revenue: number;
  total_orders: number;
  wip_count: number;
}

export interface Order {
  id: string | number;
  order_number: string | number;
  customer_name: string;
  total_amount: number | string;
  status: string;
}

export interface ChartData {
  name: string;
  target: number;
  actual: number;
}

export interface PieData {
  name: string;
  value: number;
}

export interface FioriMenuCard {
  title: string;
  desc: string;
  icon: LucideIcon;
  href?: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
}

export interface Quotation {
  id: string;
  db_id: number;
  date: string;
  vehicle: string;
  total: number;
  status: string;
  state_raw?: string;
}

export interface SalesOrder {
  id: string;
  db_id: number;
  date: string;
  vehicle: string;
  total: number;
  status: string;
  state_raw?: string;
}

export interface SalesOrderLineDetail {
  id: number;
  product_id: [number, string] | false;
  name: string;
  product_uom_qty: number;
  price_unit: number;
  price_subtotal: number;
  tax_id?: number[] | false;
}

export interface SalesOrderDetail {
  id: number;
  name: string;
  partner_id: [number, string] | false;
  partner_invoice_id: [number, string] | false;
  partner_shipping_id: [number, string] | false;
  validity_date: string | false | null;
  date_order: string | false | null;
  payment_term_id: [number, string] | false;
  amount_untaxed: number;
  amount_tax: number;
  amount_total: number;
  state: "draft" | "sent" | "sale" | "done" | "cancel" | string;
  delivery_status?: "no" | "started" | "partial" | "full" | string;
  order_line: number[];
  invoice_ids: number[];
  order_line_details?: SalesOrderLineDetail[];
  lines?: SalesOrderLineDetail[];
  error?: string;
}

export interface Invoice {
  id: string;
  db_id: number;
  soId: string;
  date: string;
  dueDate: string;
  total: number;
  status: string;
}

export interface InvoiceLineDetail {
  id: number;
  product_id: [number, string] | false;
  name: string;
  quantity: number;
  price_unit: number;
  price_subtotal: number;
  tax_ids?: number[] | false;
}

export interface InvoiceDetail {
  id: number;
  name: string;
  partner_id: [number, string] | false;
  invoice_date: string | false | null;
  invoice_date_due: string | false | null;
  amount_untaxed: number;
  amount_tax: number;
  amount_total: number;
  amount_residual: number;
  state: "draft" | "posted" | "cancel" | string;
  payment_state: "not_paid" | "in_payment" | "paid" | "partial" | "reversed" | string;
  is_move_sent?: boolean;
  lines?: InvoiceLineDetail[];
  invoice_line_details?: InvoiceLineDetail[];
  invoice_line_ids: number[];
  error?: string;
}

export interface Product {
  id: number;
  name: string;
  default_code: string | false;
  list_price: number;
  qty_available: number;
  uom_id: [number, string] | false;
  type: string;
  image_512?: string | false;
}

export interface ValuationItem {
  id: number;
  name: string;
  default_code: string | false;
  qty_available: number;
  standard_price: number;
  uom_id: [number, string] | false;
  category_name: string;
  stock_type: "raw" | "finished";
}

export interface ProjectWorkOrder {
  id: number;
  name: string;
  workcenter_id: [number, string];
  state: "pending" | "ready" | "progress" | "done" | "cancel";
  duration_expected: number;
  duration: number;
}

export interface ProjectDetail {
  id: number;
  name: string;
  mo_name?: string;
  product_name: string;
  customer_name: string;
  origin: string;
  state: string;
  date_start: string | false;
  work_orders?: ProjectWorkOrder[];
  error?: string;
}

export interface CustomerProgress {
  soId: string;
  moId: string;
  vehicle: string;
  stage: string;
  percentage: number;
  updateDate: string;
}

export interface StockMove {
  id: number;
  product_id: [number, string] | false;
  product_uom_qty: number;
  quantity: number;
  product_uom: [number, string] | false;
  state: string;
}

export interface ManufacturingOrder {
  id: number;
  name: string;
  product_id: [number, string] | string | number;
  product_qty: number;
  date_start: string | false;
  state: "draft" | "confirmed" | "progress" | "to_close" | "done" | "cancel";
}

export interface ManufacturingOrderDetail extends ManufacturingOrder {
  move_raw_ids: number[];
  move_raw_details?: StockMove[];
  workorder_ids: number[];
  workorder_details?: ProjectWorkOrder[];
  user_id: [number, string] | false;
  origin: string | false;
  date_finished: string | false;
  product_uom_id: [number, string] | false;
  error?: string;
}

export interface PurchaseOrderLineDetail {
  id: number;
  product_id: [number, string] | false;
  name: string;
  product_qty: number;
  product_uom: [number, string] | false;
  price_unit: number;
  price_subtotal: number;
}

export interface PurchaseOrderDetail {
  id: number;
  name: string;
  partner_id: [number, string] | false;
  date_order: string | false | null;
  date_planned: string | false | null;
  amount_untaxed: number;
  amount_tax: number;
  amount_total: number;
  state: "draft" | "sent" | "purchase" | "done" | "cancel" | string;
  invoice_status: "no" | "to invoice" | "invoiced" | string;
  order_line: number[];
  order_line_details?: PurchaseOrderLineDetail[];
  notes: string | false;
  origin: string | false;
  error?: string;
}

export interface PurchaseOrderListItem {
  id: number;
  name: string;
  partner_id: [number, string];
  date_order: string;
  amount_total: number;
  state: string;
  invoice_status: string;
}
export interface Vendor {
  id: number;
  name: string;
}

export interface OrderLine {
  product_id: string;
  qty: string;
}

export interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export interface Payment {
  id: number;
  date: string | false;
  name: string;
  partner_id: [number, string] | false;
  payment_type: "inbound" | "outbound" | string;
  amount: number;
  state: "draft" | "posted" | "paid" | "cancel" | string;
}

export interface FinancialAccount {
  name: string;
  balance: number;
}

export interface FinancialReport {
  profitAndLoss: {
    income: FinancialAccount[];
    totalIncome: number;
    expense: FinancialAccount[];
    totalExpense: number;
    netProfit: number;
  };
  balanceSheet: {
    assets: FinancialAccount[];
    totalAssets: number;
    liabilities: FinancialAccount[];
    totalLiabilities: number;
    equity: FinancialAccount[];
    totalEquity: number;
  };
  error?: string;
}

export interface RecentActivity {
  name: string;
  product: string;
  state: string;
  done: boolean;
}

export interface InboundItem {
  id: number;
  name: string;
  partner_id: [number, string] | false | string;
  origin: string | false;
  scheduled_date: string | false;
  state: "done" | "assigned" | "confirmed" | "draft" | "cancel" | string;
}

export interface OutboundItem {
  id: number;
  name: string;
  partner_id: [number, string] | false | string;
  origin: string | false;
  scheduled_date: string | false;
  state: "done" | "assigned" | "confirmed" | "draft" | "cancel" | string;
}

export interface BoM {
  id: number;
  product_tmpl_id: [number, string] | string;
  code: string | false;
  product_qty: number;
  type: "normal" | "phantom" | string;
}

export interface Scrap {
  id: number;
  name: string;
  product_id: [number, string] | string;
  scrap_qty: number;
  product_uom_id: [number, string] | false;
  date_done: string | false;
  state: "done" | "draft" | string;
}

export interface Workcenter {
  id: number;
  code: string | false;
  name: string;
  time_efficiency: number;
  costs_hour: number;
}

export interface Project {
  id: number;
  name: string;
  mo_name: string;
  partner_id: string | false;
  user_id: [number, string] | false | string;
  date_start: string | false;
}

export interface ProjectTask {
  id: number;
  name: string;
  project_id: [number, string] | false | string;
  user_ids: number[] | false;
  date_deadline: string | false;
  stage_id: [number, string] | false | string;
}

export interface Timesheet {
  id: number;
  date: string | false;
  employee_id: [number, string] | false | string;
  project_id: [number, string] | false | string;
  task_id: [number, string] | false | string;
  name: string;
  unit_amount: number;
}

export interface AdminNotification {
  name: string;
  email: string;
  subject: string;
  message?: string;
}

export interface ProductLatest {
  id: number | string;
  name: string;
  image_512?: string | false;
  description_sale?: string | false;
}

