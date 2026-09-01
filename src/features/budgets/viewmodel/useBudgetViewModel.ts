// ─── Budget ViewModel ─────────────────────────────────────────────────────────

import {
  Category,
  getCategoryIconMap,
  getFallbackIconName,
} from "@/features/transactions/model/transaction.model";
import { transactionRepository } from "@/features/transactions/model/transaction.repository";
import { useAuthStore } from "@/store/auth";

import { useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";
import { Budget } from "../model/budget.model";
import { budgetRepository } from "../model/budget.repository";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export interface BudgetViewModel {
  budgets: Budget[];
  categories: Category[];
  loading: boolean;
  selectedPeriod: { month: number; year: number };
  setSelectedPeriod: (period: { month: number; year: number }) => void;
  periodLabel: string;
  monthParam: string;
  modalVisible: boolean;
  openModal: () => void;
  closeModal: () => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (v: string) => void;
  limitAmount: string;
  setLimitAmount: (v: string) => void;
  submitting: boolean;
  editingBudgetId: string | null;
  openEditBudget: (budget: Budget) => void;
  fetchBudgetsData: (silent?: boolean) => Promise<void>;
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

  // Modal form states — budget form is now a full page, stubs kept for interface compatibility
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [limitAmount, setLimitAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);

  const monthParam = useMemo(() => {
    const mStr = String(selectedPeriod.month + 1).padStart(2, "0");
    return `${selectedPeriod.year}-${mStr}-01`;
  }, [selectedPeriod]);

  const periodLabel = `${MONTH_NAMES[selectedPeriod.month]} ${selectedPeriod.year}`;

  const fetchBudgetsData = useCallback(async (silent = false) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    if (!silent) {
      setLoading(true);
    }
    try {
      const [bList, cList, tList, iconMap] = await Promise.all([
        budgetRepository.fetchBudgets(monthParam),
        transactionRepository.fetchCategories(),
        transactionRepository.fetchTransactions(),
        getCategoryIconMap(),
      ]);

      // Calculate spent from expense transactions for the selected month.
      // This keeps budget UI accurate even if backend spent_amount is stale.
      const spentByCategory = new Map<string, number>();
      for (const tx of tList) {
        const d = new Date(tx.transaction_date);
        const isInSelectedMonth =
          d.getMonth() === selectedPeriod.month &&
          d.getFullYear() === selectedPeriod.year;
        if (!isInSelectedMonth) continue;
        if (tx.type !== "expense") continue;

        const catId = tx.category?.id || (tx as any).category_id;
        if (!catId) continue;

        spentByCategory.set(
          catId,
          (spentByCategory.get(catId) || 0) + Number(tx.amount || 0),
        );
      }

      const mappedCats = cList.map((cat) => ({
        ...cat,
        icon: iconMap[cat.id] || getFallbackIconName(cat.name),
      }));

      const mappedBudgets = bList.map((b) => ({
        ...b,
        spent_amount: spentByCategory.get(b.category_id) || 0,
        category: b.category
          ? {
              ...b.category,
              icon:
                iconMap[b.category.id] || getFallbackIconName(b.category.name),
            }
          : undefined,
      }));

      setBudgets(mappedBudgets);
      setCategories(mappedCats);

      if (mappedCats.length > 0 && !selectedCategoryId) {
        setSelectedCategoryId(mappedCats[0].id);
      }
    } catch (err) {
      console.error("[BudgetViewModel] fetchBudgetsData error", err);
    } finally {
      setLoading(false);
    }
  }, [
    isAuthenticated,
    monthParam,
    selectedCategoryId,
    selectedPeriod.month,
    selectedPeriod.year,
  ]);

  const openModal = useCallback(() => {
    // Default to first category that doesn't already have a budget this month.
    const budgeted = new Set(budgets.map((b) => b.category_id));
    const firstUnbudgeted = categories.find((c) => !budgeted.has(c.id));

    setEditingBudgetId(null);
    if (firstUnbudgeted) {
      setSelectedCategoryId(firstUnbudgeted.id);
    } else if (categories.length > 0) {
      setSelectedCategoryId(categories[0].id);
    }
    setLimitAmount("");
    setModalVisible(true);
  }, [budgets, categories, setModalVisible]);

  const openEditBudget = useCallback(
    (budget: Budget) => {
      setEditingBudgetId(budget.id);
      setSelectedCategoryId(budget.category_id);
      setLimitAmount(String(budget.limit_amount || 0));
      setModalVisible(true);
    },
    [setModalVisible],
  );

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setLimitAmount("");
    setEditingBudgetId(null);
  }, []);

  const handleSetBudget = useCallback(async () => {
    if (!selectedCategoryId) {
      Alert.alert("Selection Required", "Please select a category first.");
      return;
    }

    const numericAmount = parseFloat(limitAmount);
    if (isNaN(numericAmount) || numericAmount < 0) {
      Alert.alert(
        "Invalid Amount",
        "Please enter a valid positive number for the budget limit.",
      );
      return;
    }

    const limitPaisa = Math.round(numericAmount * 100);

    const existingBudget = budgets.find((b) => b.category_id === selectedCategoryId);

    setSubmitting(true);
    try {
      await budgetRepository.setBudget({
        category_id: selectedCategoryId,
        month: monthParam,
        limit_amount: limitPaisa,
      });
      setModalVisible(false);
      setLimitAmount("");
      setEditingBudgetId(null);
      await fetchBudgetsData();
      Alert.alert("Success", existingBudget || editingBudgetId ? "Budget updated successfully." : "Budget set successfully.");
    } catch (err: any) {
      console.error("[BudgetViewModel] setBudget error", err);
      const status = err?.response?.status;
      const errMsg = err.response?.data?.message || "Error occurred";

      if (status === 403) {
        Alert.alert(
          "Budget Limit Reached",
          typeof errMsg === "string"
            ? errMsg
            : "Server blocked creating another budget for this month. You can still edit existing budgets safely.",
        );
        return;
      }
      Alert.alert(
        "Budget Error",
        typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg),
      );
    } finally {
      setSubmitting(false);
    }
  }, [selectedCategoryId, monthParam, limitAmount, fetchBudgetsData, budgets, editingBudgetId]);

  return {
    budgets,
    categories,
    loading,
    selectedPeriod,
    setSelectedPeriod,
    periodLabel,
    monthParam,
    modalVisible,
    openModal,
    closeModal,
    selectedCategoryId,
    setSelectedCategoryId,
    limitAmount,
    setLimitAmount,
    submitting,
    editingBudgetId,
    openEditBudget,
    fetchBudgetsData,
    handleSetBudget,
    isAuthenticated,
  };
}
