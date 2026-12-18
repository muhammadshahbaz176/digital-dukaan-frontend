import { apiClient } from './apiClient';
import type { PaginatedResponse } from './catalogService';

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string | null;
  currentBalance: string;
  creditLimit: string;
  updatedAt: string;
}

export interface CustomerLedgerEntry {
  id: string;
  transactionType: string;
  amount: string;
  balanceAfter: string;
  notes: string | null;
  createdAt: string;
}

export interface DashboardReport {
  salesCount: number;
  totalRevenue: string;
  totalExpenses: string;
  lowStockItemsCount: number;
  totalReceivables: string;
  totalPayables: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  phone: string | null;
  currentBalance: string;
  updatedAt: string;
}

export const khataService = {
  async listCustomers(page = 1, limit = 50, search?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search?.trim()) {
      params.set('search', search.trim());
    }
    return apiClient.get<PaginatedResponse<CustomerRecord>>(
      `/customers?${params.toString()}`,
    );
  },

  async createCustomer(input: {
    name: string;
    phone?: string;
    creditLimit?: number;
  }) {
    return apiClient.post<CustomerRecord>('/customers', input);
  },

  async getCustomerLedger(customerId: string) {
    return apiClient.get<{
      customer: CustomerRecord;
      ledger: PaginatedResponse<CustomerLedgerEntry>;
    }>(`/customers/${customerId}/ledger`);
  },

  async recordPayment(
    customerId: string,
    amount: number,
    notes: string | undefined,
    idempotencyKey: string,
  ) {
    return apiClient.post(
      `/customers/${customerId}/payments`,
      { amount, notes },
      { idempotencyKey },
    );
  },

  async listSuppliers(page = 1, limit = 50, search?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search?.trim()) {
      params.set('search', search.trim());
    }
    return apiClient.get<PaginatedResponse<SupplierRecord>>(
      `/suppliers?${params.toString()}`,
    );
  },

  async createSupplier(input: { name: string; phone?: string }) {
    return apiClient.post<SupplierRecord>('/suppliers', input);
  },
};

export interface DailySalesReportRow {
  day: string;
  saleCount: number;
  totalSales: string;
  totalCollected: string;
  totalCredit: string;
}

export interface InventoryReportRow {
  skuCount: number;
  totalUnits: string;
  stockValuation: string;
}

export interface ExpenseCategoryReportRow {
  category: string;
  count: number;
  total: string;
}

export const reportsService = {
  async getDashboard(): Promise<DashboardReport> {
    return apiClient.get<DashboardReport>('/reports/dashboard');
  },

  async getProfit() {
    return apiClient.get<{
      revenue: string;
      cogs: string;
      grossProfit: string;
      operatingExpenses: string;
      netProfit: string;
    }>('/reports/profit');
  },

  async getSalesReport(from?: string, to?: string) {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const qs = params.toString();
    return apiClient.get<DailySalesReportRow[]>(
      qs ? `/reports/sales?${qs}` : '/reports/sales',
    );
  },

  async getInventoryReport() {
    return apiClient.get<InventoryReportRow[]>('/reports/inventory');
  },

  async getExpensesReport() {
    return apiClient.get<ExpenseCategoryReportRow[]>('/reports/expenses');
  },
};
