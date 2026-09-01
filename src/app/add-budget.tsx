// ─── Add / Edit Budget Page ───────────────────────────────────────────────────
// Full-screen Expo Router page replacing the AddBudgetModal bottom sheet.
// Supports both "create" and "edit" modes via ?edit=<budgetId> search param.

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  getCategoryIconMap,
  getFallbackIconName,
} from '@/features/transactions/model/transaction.model';
import { transactionRepository } from '@/features/transactions/model/transaction.repository';
import { CategoryIcon } from '@/features/transactions/view/components/CategoryIcons';
import { CategoryDropdown } from '@/features/transactions/view/components/CategoryDropdown';
import { budgetRepository } from '@/features/budgets/model/budget.repository';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/auth';
import type { Category } from '@/features/transactions/model/transaction.model';
import type { Budget } from '@/features/budgets/model/budget.model';

export default function AddBudgetPage() {
  const router = useRouter();
  const { edit, month } = useLocalSearchParams<{ edit?: string; month?: string }>();
  const isEdit = !!edit;
  const { isAuthenticated } = useAuthStore();

  const now = new Date();
  const fallbackMonthParam = useMemo(() => {
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${now.getFullYear()}-${m}-01`;
  }, []);

  const monthParam = typeof month === 'string' && month ? month : fallbackMonthParam;

  const [categories, setCategories] = useState<Category[]>([]);
  const [existingBudgets, setExistingBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockCategory, setLockCategory] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    try {
      const [cats, budgets, iconMap] = await Promise.all([
        transactionRepository.fetchCategories(),
        budgetRepository.fetchBudgets(monthParam),
        getCategoryIconMap(),
      ]);
      const mappedCats = cats.map(cat => ({
        ...cat,
        icon: iconMap[cat.id] || getFallbackIconName(cat.name),
      }));
      setCategories(mappedCats);
      setExistingBudgets(budgets);

      if (isEdit && edit) {
        // Find the budget we're editing
        const budget = budgets.find(b => b.id === edit);
        if (budget) {
          setSelectedCategoryId(budget.category_id);
          setLimitAmount(String(budget.limit_amount || 0));
          setLockCategory(true);
        }
      } else {
        // Pre-select first category without a budget
        const budgeted = new Set(budgets.map(b => b.category_id));
        const firstUnbudgeted = mappedCats.find(c => !budgeted.has(c.id));
        if (firstUnbudgeted) {
          setSelectedCategoryId(firstUnbudgeted.id);
        } else if (mappedCats.length > 0) {
          setSelectedCategoryId(mappedCats[0].id);
        }
      }
    } catch (err) {
      console.error('[AddBudgetPage] fetchData error', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, monthParam, isEdit, edit]);

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async () => {
    if (!selectedCategoryId) {
      Alert.alert('Selection Required', 'Please select a category first.');
      return;
    }
    const numericAmount = parseFloat(limitAmount);
    if (isNaN(numericAmount) || numericAmount < 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid positive number for the budget limit.');
      return;
    }

    setSubmitting(true);
    try {
      await budgetRepository.setBudget({
        category_id: selectedCategoryId,
        month: monthParam,
        limit_amount: Math.round(numericAmount * 100),
      });

      const existingBudget = existingBudgets.find(b => b.category_id === selectedCategoryId);
      Alert.alert(
        'Success',
        existingBudget || isEdit ? 'Budget updated successfully.' : 'Budget set successfully.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err: any) {
      console.error('[AddBudgetPage] setBudget error', err);
      const status = err?.response?.status;
      const errMsg = err.response?.data?.message || 'Error occurred';
      if (status === 403) {
        Alert.alert('Budget Limit Reached', typeof errMsg === 'string' ? errMsg : 'Budget creation blocked by server.');
      } else {
        Alert.alert('Budget Error', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && isEdit) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <ArrowLeft size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Budget Limit</Text>
          <View style={styles.backBtn} />
        </View>
        <View style={{ padding: 16 }}>
          <Skeleton width={110} height={16} borderRadius={4} style={{ marginBottom: 8 }} />
          <Skeleton width="100%" height={48} borderRadius={10} style={{ marginBottom: 20 }} />
          <Skeleton width={110} height={16} borderRadius={4} style={{ marginBottom: 8 }} />
          <Skeleton width="100%" height={56} borderRadius={10} style={{ marginBottom: 24 }} />
          <Skeleton width="100%" height={50} borderRadius={10} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <ArrowLeft size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEdit ? 'Edit Budget Limit' : 'Set Budget Limit'}</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
        >
        {/* Category selection */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Select Category</Text>
          <CategoryDropdown
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
            disabled={lockCategory}
            onCreateCategoryPress={() => router.push('/manage-categories')}
          />
        </View>

        {/* Limit input */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Budget Limit (INR)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 5000"
            placeholderTextColor={Colors.dark.textSecondary}
            keyboardType="numeric"
            value={limitAmount}
            onChangeText={setLimitAmount}
          />
        </View>

        <View style={{ height: Spacing.five }} />
      </ScrollView>

      {/* Sticky Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting} activeOpacity={0.85}>
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>{isEdit ? 'Update Budget Limit' : 'Save Budget Limit'}</Text>
          )}
        </TouchableOpacity>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  loader: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  scroll: {
    flex: 1,
  },
  form: {
    padding: Spacing.two,
    gap: Spacing.two,
  },
  footer: {
    padding: Spacing.two,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    paddingHorizontal: Spacing.two,
    height: 48,
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: Colors.dark.backgroundSelected,
    padding: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  chipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.text,
  },
  submitBtn: {
    backgroundColor: '#1A73E8',
    borderRadius: 5,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
