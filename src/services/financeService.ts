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

  async createPurchase(input: {
    supplierId: string;
    paidAmount?: number;
    receiveImmediately?: boolean;
    items: Array<{ variantId: string; quantity: number; unitCost: number }>;
  }) {
    return apiClient.post('/purchases', input);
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
};
