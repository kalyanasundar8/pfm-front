// ─── Transaction Model ────────────────────────────────────────────────────────
// Defines all domain types used across the transaction feature.

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Account {
  id: string;
  account_name: string;
  balance: number;
}

export interface Category {
  id: string;
  name: string;
  icon?: string; // name of icon from CATEGORY_ICONS set
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  merchant_name: string;
  transaction_date: string;
  note?: string;
  account: { id: string; account_name: string };
  category: { id: string; name: string; icon?: string };
}

// ─── AsyncStorage Category Icon Mappings ──────────────────────────────────
const ICON_STORAGE_KEY = '@pfm/category_icons';

export async function getCategoryIconMap(): Promise<Record<string, string>> {
  try {
    const data = await AsyncStorage.getItem(ICON_STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export async function saveCategoryIcon(categoryId: string, iconName: string): Promise<void> {
  try {
    const map = await getCategoryIconMap();
    map[categoryId] = iconName;
    await AsyncStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(map));
  } catch (err) {
    console.error('Failed to save category icon mapping', err);
  }
}

export function getFallbackIconName(name: string): string {
  const normalized = name.toLowerCase();
  if (normalized.includes('salary') || normalized.includes('income')) return 'salary';
  if (normalized.includes('food') || normalized.includes('restaurant') || normalized.includes('dining')) return 'food';
  if (normalized.includes('recharge') || normalized.includes('phone') || normalized.includes('mobile')) return 'phone';
  if (normalized.includes('shopping') || normalized.includes('grocery') || normalized.includes('store')) return 'shopping';
  if (normalized.includes('entertainment') || normalized.includes('movie') || normalized.includes('film')) return 'entertainment';
  if (normalized.includes('rent') || normalized.includes('home') || normalized.includes('house')) return 'home';
  if (normalized.includes('coffee') || normalized.includes('cafe')) return 'coffee';
  if (normalized.includes('gift') || normalized.includes('present')) return 'gift';
  if (normalized.includes('travel') || normalized.includes('flight') || normalized.includes('plane')) return 'plane';
  if (normalized.includes('work') || normalized.includes('job') || normalized.includes('office')) return 'work';
  if (normalized.includes('health') || normalized.includes('medicine') || normalized.includes('doctor')) return 'health';
  if (normalized.includes('transport') || normalized.includes('cab') || normalized.includes('uber') || normalized.includes('car')) return 'transport';
  return 'default';
}

/** A group of transactions sharing the same calendar date */
export interface TransactionGroup {
  /** e.g. "June 01  Monday" */
  dateStr: string;
  /** ISO date string used as the sort/group key */
  dateKey: string;
  items: Transaction[];
  incomeTotal: number;
  expenseTotal: number;
  transferTotal: number;
}

export interface CreateTransactionPayload {
  account_id: string;
  category_id: string;
  amount: number; // in paisa (100ths of rupee)
  type: TransactionType;
  merchant_name: string;
  note?: string;
  transaction_date: string;
}

// ─── Formatting helpers ───────────────────────────────────────────────────────

/**
 * Formats a paisa integer into a ₹ Indian-locale currency string.
 * @param paisa  Amount in the smallest unit (paisa). e.g. 3000000 → ₹30,000
 * @param maxFractionDigits  How many decimal places to show (default 2)
 */
export function formatCurrency(amount: number, maxFractionDigits = 2): string {
  const val = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: maxFractionDigits,
  }).format(val);
}

/**
 * Groups an array of transactions by calendar date (local timezone).
 */
export function groupTransactionsByDate(transactions: Transaction[]): TransactionGroup[] {
  const groups: Record<string, TransactionGroup> = {};

  for (const tx of transactions) {
    const date = new Date(tx.transaction_date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const monthDay = date.toLocaleDateString('en-US', { month: 'long', day: '2-digit' });
    
    // Use local timezone YYYY-MM-DD so dateKey strictly aligns with dayName & monthDay
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;
    const dateStr = `${monthDay}  ${dayName}`;

    if (!groups[dateKey]) {
      groups[dateKey] = {
        dateStr,
        dateKey,
        items: [],
        incomeTotal: 0,
        expenseTotal: 0,
        transferTotal: 0,
      };
    }

    groups[dateKey].items.push(tx);

    if (tx.type === 'income') groups[dateKey].incomeTotal += tx.amount;
    else if (tx.type === 'expense') groups[dateKey].expenseTotal += tx.amount;
    else if (tx.type === 'transfer') groups[dateKey].transferTotal += tx.amount;
  }

  // Sort by date descending (newest first)
  return Object.values(groups).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}
