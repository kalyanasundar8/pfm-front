// ─── Budget ViewModel ─────────────────────────────────────────────────────────

import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/auth';
import { budgetRepository } from '../model/budget.repository';
import { transactionRepository } from '@/features/transactions/model/transaction.repository';
import { Budget } from '../model/budget.model';
import { Category, getCategoryIconMap, getFallbackIconName } from '@/features/transactions/model/transaction.model';
import { useUiStore } from '@/store/ui';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export interface BudgetViewModel {
  budgets: Budget[];
  categories: Category[];
  loading: boolean;
  selectedPeriod: { month: number; year: number };
  setSelectedPeriod: (period: { month: number; year: number }) => void;
  periodLabel: string;
  modalVisible: boolean;
  openModal: () => void;
  closeModal: () => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (v: string) => void;
  limitAmount: string;
  setLimitAmount: (v: string) => void;
  submitting: boolean;
  fetchBudgetsData: () => Promise<void>;
  handleSetBudget: () => Promise<void>;
  isAuthenticated: boolean;
}

export function useBudgetViewModel(): BudgetViewModel {
  const { isAuthenticated } = useAuthStore();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const [selectedPeriod, setSelectedPeriod] = useState({
    month: now.getMonth(),
    year: now.getFullYear(),
  });

  // Modal form states
  const modalVisible = useUiStore((state) => state.addBudgetModalVisible);
  const setModalVisible = useUiStore((state) => state.setAddBudgetModalVisible);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const monthParam = useMemo(() => {
    const mStr = String(selectedPeriod.month + 1).padStart(2, '0');
    return `${selectedPeriod.year}-${mStr}-01`;
  }, [selectedPeriod]);

  const periodLabel = `${MONTH_NAMES[selectedPeriod.month]} ${selectedPeriod.year}`;

  const fetchBudgetsData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [bList, cList, iconMap] = await Promise.all([
        budgetRepository.fetchBudgets(monthParam),
        transactionRepository.fetchCategories(),
        getCategoryIconMap(),
      ]);

      const mappedCats = cList.map(cat => ({
        ...cat,
        icon: iconMap[cat.id] || getFallbackIconName(cat.name),
      }));

      const mappedBudgets = bList.map(b => ({
        ...b,
        category: b.category ? {
          ...b.category,
          icon: iconMap[b.category.id] || getFallbackIconName(b.category.name),
        } : undefined,
      }));

      setBudgets(mappedBudgets);
      setCategories(mappedCats);

      if (mappedCats.length > 0 && !selectedCategoryId) {
        setSelectedCategoryId(mappedCats[0].id);
      }
    } catch (err) {
      console.error('[BudgetViewModel] fetchBudgetsData error', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, monthParam, selectedCategoryId]);

  const openModal = useCallback(() => setModalVisible(true), []);
  const closeModal = useCallback(() => {
    setModalVisible(false);
    setLimitAmount('');
  }, []);

  const handleSetBudget = useCallback(async () => {
    if (!selectedCategoryId) {
      Alert.alert('Selection Required', 'Please select a category first.');
      return;
    }

    const numericAmount = parseFloat(limitAmount);
    if (isNaN(numericAmount) || numericAmount < 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid positive number for the budget limit.');
      return;
    }

    const limitPaisa = Math.round(numericAmount * 100);

    setSubmitting(true);
    try {
      await budgetRepository.setBudget({
        category_id: selectedCategoryId,
        month: monthParam,
        limit_amount: limitPaisa,
      });
      setModalVisible(false);
      setLimitAmount('');
      await fetchBudgetsData();
      Alert.alert('Success', 'Budget set successfully.');
    } catch (err: any) {
      console.error('[BudgetViewModel] setBudget error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Budget Error', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setSubmitting(false);
    }
  }, [selectedCategoryId, monthParam, limitAmount, fetchBudgetsData]);

  return {
    budgets,
    categories,
    loading,
    selectedPeriod,
    setSelectedPeriod,
    periodLabel,
    modalVisible,
    openModal,
    closeModal,
    selectedCategoryId,
    setSelectedCategoryId,
    limitAmount,
    setLimitAmount,
    submitting,
    fetchBudgetsData,
    handleSetBudget,
    isAuthenticated,
  };
}
