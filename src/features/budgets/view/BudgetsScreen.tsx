import { BottomTabInset, ButtonSystem, Colors, Fonts, Spacing } from '@/constants/theme';
import { MonthPickerDropdown } from '@/features/transactions/view/components/MonthPickerDropdown';
import { useFocusEffect } from 'expo-router';
import { Plus, Sliders } from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudgetViewModel } from '../viewmodel/useBudgetViewModel';
import { AddBudgetModal } from './components/AddBudgetModal';
import { BudgetProgressCard } from './components/BudgetProgressCard';

export function BudgetsScreen() {
  const vm = useBudgetViewModel();

  useFocusEffect(
    useCallback(() => {
      vm.fetchBudgetsData();
    }, [vm.fetchBudgetsData])
  );

  useEffect(() => {
    vm.fetchBudgetsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm.isAuthenticated, vm.selectedPeriod]);

  if (vm.loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#1A73E8" />
      </View>
    );
  }

  // Calculate overall metrics
  const totalLimit = vm.budgets.reduce((sum, b) => sum + b.limit_amount, 0);
  const totalSpent = vm.budgets.reduce((sum, b) => sum + b.spent_amount, 0);
  const overallPercent = totalLimit > 0 ? Math.min((totalSpent / totalLimit) * 100, 100) : 0;

  const formatNoDecimal = (paisa: number) =>
    '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <View style={styles.navbar}>
        {/* Left: avatar + name */}
        <View style={styles.navLeft}>
          <Text style={styles.navbarTitle}>Budgets</Text>
        </View>

        {/* Right: reports + filter icons */}
        <View style={styles.navRight}>
          {/* Center: month picker */}
          <MonthPickerDropdown
            selectedPeriod={vm.selectedPeriod}
            onSelect={vm.setSelectedPeriod}
            label={vm.periodLabel}
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Overview Panel ─────────────────────────────────────────────── */}
        <View style={styles.overviewSection}>
          <View style={styles.overviewHeaderRow}>
            <Text style={styles.overviewLabel}>Overall Budget Status</Text>
            <Text style={[styles.overviewPercent, totalSpent > totalLimit && styles.overviewPercentOver]}>
              {Math.round(overallPercent)}%
            </Text>
          </View>
          <Text style={styles.overviewStats}>
            {formatNoDecimal(totalSpent)} spent of {formatNoDecimal(totalLimit)} limit
          </Text>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${totalLimit > 0 ? Math.min((totalSpent / totalLimit) * 100, 100) : 0}%` },
                totalSpent > totalLimit ? styles.fillOver : styles.fillSafe,
              ]}
            />
          </View>
        </View>

        {/* ── Budgets Category Limits ─────────────────────────────────────── */}
        <View style={styles.listSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Category Limits</Text>
            <Text style={styles.limitCount}>{vm.budgets.length} set</Text>
          </View>

          {vm.budgets.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Sliders size={26} color={Colors.dark.textSecondary} />
              </View>
              <Text style={styles.emptyTitle}>No Budgets Configured</Text>
              <Text style={styles.emptySubtitle}>
                Add a limit for any category to start tracking your monthly limits.
              </Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={vm.openModal}>
                <Text style={styles.emptyBtnText}>Create Budget Limit</Text>
              </TouchableOpacity>
            </View>
          ) : (
            vm.budgets.map((b) => (
              <TouchableOpacity
                key={b.id}
                activeOpacity={0.85}
                onPress={() => vm.openEditBudget(b)}
              >
                <BudgetProgressCard budget={b} />
              </TouchableOpacity>
            ))
          )}

          {/* Tab inset spacing */}
          <View style={{ height: BottomTabInset + Spacing.five }} />
        </View>
      </ScrollView>

      {/* ── FAB ─────────────────────────────────────────────────────────── */}
      <TouchableOpacity style={styles.fab} onPress={vm.openModal}>
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Budget Modal */}
      <AddBudgetModal
        visible={vm.modalVisible}
        onClose={vm.closeModal}
        onSubmit={vm.handleSetBudget}
        categories={vm.categories}
        selectedCategoryId={vm.selectedCategoryId}
        setSelectedCategoryId={vm.setSelectedCategoryId}
        limitAmount={vm.limitAmount}
        setLimitAmount={vm.setLimitAmount}
        submitting={vm.submitting}
        isEdit={!!vm.editingBudgetId}
        lockCategory={!!vm.editingBudgetId}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background, // #F9F9FB
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.dark.background,
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,          // user spec: 24px
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#E5E7EB',
    borderBottomWidth: 0.2
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  navbarTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overviewSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 24,          // user spec: 24px
    paddingTop: 16,
    paddingBottom: 16,
  },
  overviewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  overviewLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  overviewPercent: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.blue,
  },
  overviewPercentOver: {
    color: Colors.dark.red,
  },
  overviewStats: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
    marginBottom: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  fillSafe: {
    backgroundColor: '#1A73E8',     // Brand blue progress indicator
  },
  fillOver: {
    backgroundColor: Colors.dark.red,
  },
  listSection: {
    paddingHorizontal: 16,          // user spec: 24px
    paddingTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
  },
  limitCount: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 5,                // design spec: 5px
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.dark.text,
  },
  emptySubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyBtn: {
    ...ButtonSystem.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 4,
  },
  emptyBtnText: {
    ...ButtonSystem.primaryText,
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    bottom: BottomTabInset,
    right: 24,
    ...ButtonSystem.fab,
  },
});
