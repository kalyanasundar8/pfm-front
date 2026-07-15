// ─── Account Model ────────────────────────────────────────────────────────────

export interface Account {
  id: string;
  account_name: string;
  account_type: string;
  bank_name?: string;
  last4?: string;
  balance: number;
}

/** Formats a paisa integer into a ₹ Indian-locale currency string. */
export function formatCurrency(paisa: number, maxFractionDigits = 2): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: maxFractionDigits,
  }).format(paisa);
}
