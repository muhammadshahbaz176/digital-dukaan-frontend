import { Linking } from 'react-native';
import { ENV } from '../config/env';

export interface PrintableInvoicePayload {
  shop: string;
  branch: string;
  inv: string;
  date: string;
  paymentType: string;
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  items: Array<{
    name: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
}

export async function openInvoiceA4Print(payload: PrintableInvoicePayload): Promise<void> {
  const params = new URLSearchParams({
    shop: payload.shop,
    branch: payload.branch,
    inv: payload.inv,
    date: payload.date,
    paymentType: payload.paymentType,
    subtotal: String(payload.subtotal),
    discount: String(payload.discount),
    total: String(payload.total),
    paid: String(payload.paid),
    items: JSON.stringify(payload.items),
  });
  await Linking.openURL(`${ENV.API_BASE_URL}/print/invoice?${params.toString()}`);
}

export async function openBarcodeA4Print(payload: {
  shop: string;
  name: string;
  price: number;
  barcode: string;
}): Promise<void> {
  const params = new URLSearchParams({
    shop: payload.shop,
    name: payload.name,
    price: String(payload.price),
    barcode: payload.barcode,
  });
  await Linking.openURL(`${ENV.API_BASE_URL}/print/barcode?${params.toString()}`);
}
