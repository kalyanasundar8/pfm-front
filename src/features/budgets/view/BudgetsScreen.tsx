import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Menu, Plus, Sliders } from 'lucide-react-native';
import { Colors, Fonts, Spacing, BottomTabInset } from '@/constants/theme';
import { useBudgetViewModel } from '../viewmodel/useBudgetViewModel';
import { useUiStore } from '@/store/ui';
import { MonthPickerDropdown } from '@/features/transactions/view/components/MonthPickerDropdown';
import { BudgetProgressCard } from './components/BudgetProgressCard';
import { AddBudgetModal } from './components/AddBudgetModal';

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

  const formatNoDecimal = (paisa: number) =>
    '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navIconBtn} onPress={() => useUiStore.getState().setSidebarOpen(true)}>
          <Menu size={22} color={Colors.dark.text} />
        </TouchableOpacity>
        <MonthPickerDropdown
          selectedPeriod={vm.selectedPeriod}
          onSelect={vm.setSelectedPeriod}
          label={vm.periodLabel}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Overview Panel ─────────────────────────────────────────────── */}
        <View style={styles.overviewSection}>
          <Text style={styles.overviewLabel}>Overall Budget Status</Text>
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
              <BudgetProgressCard key={b.id} budget={b} />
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
    paddingHorizontal: 24,          // user spec: 24px
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  navIconBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  overviewSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 24,          // user spec: 24px
    paddingTop: 24,
    paddingBottom: 24,
  },
  overviewLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  overviewStats: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: Colors.dark.text,
    marginBottom: 16,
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
    paddingHorizontal: 24,          // user spec: 24px
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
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
    backgroundColor: '#1A73E8',     // Brand blue primary button style
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,                // design spec: 5px
    marginTop: 4,
  },
  emptyBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,               // fab remains circular (radius stays 28)
    backgroundColor: '#1A73E8',     // Brand blue FAB color
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});
