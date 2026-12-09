import { apiClient } from './apiClient';
import { safeStorage } from './storage';

const OFFLINE_QUEUE_KEY = 'dd_offline_sync_queue_v1';

export interface QueuedOfflineOperation {
  operationId: string;
  entityType: 'sale';
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface SyncPushResult {
  serverTime: string;
  results: Array<{
    operationId: string;
    status: 'applied' | 'duplicate' | 'conflict' | 'failed';
    serverEntityId?: string | null;
    conflictReason?: string | null;
  }>;
}

export const offlineQueueService = {
  async getQueue(): Promise<QueuedOfflineOperation[]> {
    const raw = await safeStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as QueuedOfflineOperation[];
    } catch {
      return [];
    }
  },

  async enqueue(op: QueuedOfflineOperation): Promise<void> {
    const queue = await this.getQueue();
    queue.push(op);
    await safeStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  },

  async syncNow(): Promise<SyncPushResult | null> {
    const queue = await this.getQueue();
    if (queue.length === 0) {
      return { serverTime: new Date().toISOString(), results: [] };
    }

    const res = await apiClient.post<SyncPushResult>('/sync/push', {
      operations: queue.map((op) => ({
        operationId: op.operationId,
        entityType: op.entityType,
        payload: op.payload,
      })),
    });

    const resolvedIds = new Set(
      res.results
        .filter((r) => r.status === 'applied' || r.status === 'duplicate')
        .map((r) => r.operationId),
    );
    const remaining = queue.filter((op) => !resolvedIds.has(op.operationId));
    await safeStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));

    return res;
  },
};
