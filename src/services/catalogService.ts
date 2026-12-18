import { apiClient } from './apiClient';

export interface InventoryStockItem {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  variantName: string;
  sku: string | null;
  quantityOnHand: string;
  reservedQuantity: string;
  averageCost: string;
  sellingPrice: string;
  lowStockThreshold: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export const catalogService = {
  async listInventory(page = 1, limit = 50, search?: string) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search?.trim()) {
      params.set('search', search.trim());
    }
    return apiClient.get<PaginatedResponse<InventoryStockItem>>(
      `/inventory?${params.toString()}`,
    );
  },

  async createProduct(input: {
    name: string;
    sku?: string;
    categoryId?: string;
    openingShopId?: string;
    variants: Array<{
      name: string;
      barcode?: string;
      costPrice: number;
      sellingPrice: number;
      lowStockThreshold?: number;
      openingStock?: number;
    }>;
  }) {
    return apiClient.post('/products', input);
  },

  async listCategories() {
    return apiClient.get<CategoryRecord[]>('/categories');
  },

  async createCategory(name: string) {
    return apiClient.post<CategoryRecord>('/categories', { name });
  },

  async lookupBarcode(barcode: string) {
    return apiClient.get(`/barcodes/${encodeURIComponent(barcode)}`);
  },
};
