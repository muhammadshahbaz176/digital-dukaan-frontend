import { apiClient } from './apiClient';
import type { PaginatedResponse } from './catalogService';

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  status: 'completed' | 'partially_paid' | 'credit' | 'cancelled';
  totalAmount: string;
  paidAmount: string;
  dueAmount: string;
  createdAt: string;
}

export interface CreateSaleResponse {
  sale: SaleRecord;
}

export const salesService = {
  async listSales(page = 1, limit = 20) {
    return apiClient.get<PaginatedResponse<SaleRecord>>(
      `/sales?page=${page}&limit=${limit}`,
    );
  },

  async createSale(
    payload: {
      customerId?: string;
      discountAmount?: number;
      items: Array<{ variantId: string; quantity: number }>;
      payments?: Array<{ paymentMethod: 'cash' | 'card' | 'khata'; amount: number }>;
    },
    idempotencyKey: string,
  ): Promise<CreateSaleResponse> {
    return apiClient.post<CreateSaleResponse>('/sales', payload, { idempotencyKey });
  },

  async createReturn(
    saleId: string,
    items: Array<{ variantId: string; quantity: number }>,
    reason?: string,
  ) {
    return apiClient.post(`/sales/${saleId}/returns`, { items, reason });
  },
};
