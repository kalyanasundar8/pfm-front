// ─── Transaction Repository ───────────────────────────────────────────────────
// Pure async functions that communicate with the backend API.
// No UI or state management here — only data fetching & mutation.

import { api } from '@/utils/api';
import type { Account, Category, Transaction, CreateTransactionPayload } from './transaction.model';

export const transactionRepository = {
  /** Fetch up to 200 transactions for the authenticated user */
  async fetchTransactions(): Promise<Transaction[]> {
    const res = await api.get('/transactions?limit=200');
    const data = res.data?.data || res.data;
    return data?.items || data || [];
  },

  /** Fetch a single transaction by ID */
  async fetchTransactionById(id: string): Promise<Transaction | null> {
    try {
      const res = await api.get(`/transactions/${id}`);
      const data = res.data?.data || res.data;
      return data || null;
    } catch (err) {
      console.error(`[transactionRepository] fetchTransactionById error for ${id}:`, err);
      return null;
    }
  },

  /** Fetch all accounts for the authenticated user */
  async fetchAccounts(): Promise<Account[]> {
    const res = await api.get('/accounts');
    const data = res.data?.data || res.data;
    return Array.isArray(data) ? data : [];
  },

  /** Fetch all categories */
  async fetchCategories(): Promise<Category[]> {
    const res = await api.get('/categories');
    const data = res.data?.data || res.data;
    return Array.isArray(data) ? data : [];
  },

  /** Create a new category */
  async createCategory(name: string): Promise<Category> {
    const res = await api.post('/categories', { name });
    return res.data?.data || res.data;
  },

  /** Update a custom category */
  async updateCategory(id: string, name: string): Promise<Category> {
    const res = await api.patch(`/categories/${id}`, { name });
    return res.data?.data || res.data;
  },

  /** Delete a custom category */
  async deleteCategory(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },

  /** Create a new transaction */
  async createTransaction(payload: CreateTransactionPayload): Promise<void> {
    await api.post('/transactions', payload);
  },

  /** Update an existing transaction */
  async updateTransaction(id: string, payload: Partial<CreateTransactionPayload>): Promise<void> {
    await api.patch(`/transactions/${id}`, payload);
  },

  /** Delete a single transaction */
  async deleteTransaction(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },

  /** Delete ALL transactions that were imported from bank SMS (source = 'upi_sms').
   *  Used to wipe corrupted old data before a clean re-sync.
   *  Returns the number of transactions deleted.
   */
  async bulkDeleteSmsTransactions(): Promise<number> {
    const res = await api.get('/transactions?limit=500');
    const data = res.data?.data || res.data;
    const all: Transaction[] = data?.items || data || [];

    const smsOnes = all.filter(
      (tx: any) => tx.source === 'upi_sms' || tx.note?.startsWith('Auto-parsed:')
    );

    let deleted = 0;
    for (const tx of smsOnes) {
      try {
        await api.delete(`/transactions/${tx.id}`);
        deleted++;
        // Small delay to avoid throttling
        await new Promise(r => setTimeout(r, 150));
      } catch (err) {
        console.error(`[transactionRepository] failed to delete ${tx.id}:`, err);
      }
    }
    return deleted;
  },
};
