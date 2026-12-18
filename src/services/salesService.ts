import { apiClient } from './apiClient';
import type { PaginatedResponse } from './catalogService';

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  status: 'completed' | 'partially_paid' | 'credit' | 'cancelled';
  subtotal?: string;
  discountAmount?: string;
  totalAmount: string;
  paidAmount: string;
  dueAmount: string;
  createdAt: string;
}

export interface SaleItemRecord {
  id: string;
  variantId: string;
  productNameSnapshot: string;
  quantity: string;
  unitPrice: string;
  discountAmount: string;
  lineTotal: string;
}

export interface SalePaymentRecord {
  id: string;
  paymentMethod: string;
  amount: string;
  reference: string | null;
  createdAt: string;
}

export interface SaleDetailsResponse {
  sale: SaleRecord;
  items: SaleItemRecord[];
  payments: SalePaymentRecord[];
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

  async getSaleById(saleId: string): Promise<SaleDetailsResponse> {
    return apiClient.get<SaleDetailsResponse>(`/sales/${saleId}`);
  },

  async getInvoice(saleId: string): Promise<SaleDetailsResponse> {
    return apiClient.get<SaleDetailsResponse>(`/sales/${saleId}/invoice`);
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

  async cancelSale(saleId: string) {
    return apiClient.post(`/sales/${saleId}/cancel`);
  },
};
