// ─── Budget Model ────────────────────────────────────────────────────────────

import { Category } from '@/features/transactions/model/transaction.model';

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  month: string; // format "YYYY-MM-01"
  limit_amount: number; // in paisa
  spent_amount: number; // in paisa
  category?: Category;
}

export interface SetBudgetPayload {
  category_id: string;
  month: string;
  limit_amount: number;
}
