// ─── Budget Repository ────────────────────────────────────────────────────────

import { api } from '@/utils/api';
import { Budget, SetBudgetPayload } from './budget.model';

export const budgetRepository = {
  /** Fetch all budgets for a given month YYYY-MM-01 */
  async fetchBudgets(month: string): Promise<Budget[]> {
    const res = await api.get('/budgets', { params: { month } });
    const data = res.data?.data || res.data;
    return Array.isArray(data) ? data : [];
  },

  /** Create or update a budget limit for a category */
  async setBudget(payload: SetBudgetPayload): Promise<Budget> {
    const res = await api.post('/budgets', payload);
    return res.data?.data || res.data;
  },
};
