import { apiClient } from './apiClient';
import type { PaginatedResponse } from './catalogService';

export interface ExpenseRecord {
  id: string;
  title: string;
  amount: string;
  paymentMethod: string;
  expenseDate: string;
  notes: string | null;
}

export interface CashAccountRecord {
  id: string;
  name: string;
  accountType: 'cash' | 'bank' | 'mobile_wallet';
  currentBalance: string;
}

export interface EmployeeRecord {
  membershipId: string;
  userId: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  status: string;
  role: {
    id: string;
    code: string;
    name: string;
  };
}

export interface RoleRecord {
  id: string;
  code: string;
  name: string;
}

export interface PurchaseRecord {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  status: string;
  totalAmount: string;
  paidAmount: string;
  dueAmount: string;
  createdAt: string;
}

export interface ImportJobRecord {
  id: string;
  importType: string;
  fileName: string;
  status: string;
  createdAt: string;
}

export const financeService = {
  async listExpenses(page = 1, limit = 30) {
    return apiClient.get<PaginatedResponse<ExpenseRecord>>(
      `/expenses?page=${page}&limit=${limit}`,
    );
  },

  async createExpense(input: { title: string; amount: number; notes?: string }) {
    return apiClient.post<ExpenseRecord>('/expenses', input);
  },

  async listCashAccounts() {
    return apiClient.get<CashAccountRecord[]>('/cash-management/accounts');
  },

  async createCashAccount(name: string) {
    return apiClient.post<CashAccountRecord>('/cash-management/accounts', {
      name,
      accountType: 'cash',
    });
  },

  async createCashTransaction(input: {
    cashAccountId: string;
    direction: 'in' | 'out';
    amount: number;
    notes?: string;
  }) {
    return apiClient.post('/cash-management/transactions', input);
  },

  async listPurchases(page = 1, limit = 20) {
    return apiClient.get<PaginatedResponse<PurchaseRecord>>(
      `/purchases?page=${page}&limit=${limit}`,
    );
  },

  async createPurchase(input: {
    supplierId: string;
    paidAmount?: number;
    receiveImmediately?: boolean;
    notes?: string;
    items: Array<{ variantId: string; quantity: number; unitCost: number }>;
  }) {
    return apiClient.post<PurchaseRecord>('/purchases', input);
  },

  async listEmployees() {
    return apiClient.get<EmployeeRecord[]>('/employees');
  },

  async listRoles() {
    return apiClient.get<RoleRecord[]>('/roles');
  },

  async createEmployee(input: {
    fullName: string;
    email?: string;
    phone?: string;
    password: string;
    roleId: string;
    shopIds?: string[];
  }) {
    return apiClient.post('/employees', input);
  },

  async updateEmployee(
    membershipId: string,
    input: { roleId?: string; status?: 'active' | 'inactive' | 'suspended' },
  ) {
    return apiClient.patch(`/employees/${membershipId}`, input);
  },

  async listImports(page = 1, limit = 20) {
    return apiClient.get<PaginatedResponse<ImportJobRecord>>(
      `/imports?page=${page}&limit=${limit}`,
    );
  },

  async createImport(importType: string, fileName: string) {
    return apiClient.post<ImportJobRecord>('/imports', { importType, fileName });
  },

  async createExport(exportType: string, format: 'pdf' | 'xlsx' | 'csv' = 'pdf') {
    return apiClient.post('/exports', { exportType, format });
  },
};
