// ─── Account Repository ────────────────────────────────────────────────────────

import { api } from '@/utils/api';
import type { Account } from './account.model';

export const accountRepository = {
  /** Fetch all accounts for the authenticated user */
  async fetchAccounts(): Promise<Account[]> {
    const res = await api.get('/accounts');
    const data = res.data?.data || res.data;
    return Array.isArray(data) ? data : [];
  },

  /** Create a new account */
  async createAccount(payload: {
    account_name: string;
    account_type: string;
    bank_name?: string;
    last4?: string;
    balance: number; // in paisa
  }): Promise<void> {
    await api.post('/accounts', payload);
  },
};
