import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Colors, Fonts, Spacing, BottomTabInset } from '@/constants/theme';
import { AppHeader } from '@/components/AppHeader';
import { useAuthStore } from '@/store/auth';
import { useTransactionViewModel } from '@/features/transactions/viewmodel/useTransactionViewModel';
import { useBudgetViewModel } from '@/features/budgets/viewmodel/useBudgetViewModel';
import { MonthPickerDropdown } from '@/features/transactions/view/components/MonthPickerDropdown';
import { AnalyticsCharts, ChartDataItem } from '@/features/analytics/view/components/AnalyticsCharts';
import { AnalyticsSkeleton } from '@/features/analytics/view/components/AnalyticsSkeleton';
import { exportAndShareFile, ExportData } from '@/utils/export-helper';

const CHART_COLORS = [
  '#1A73E8', // Blue
  '#10B981', // Green
  '#EF4444', // Red
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#EC4899', // Pink
  '#84CC16', // Lime
  '#64748B', // Slate
];

export default function AnalyticsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const vmTx = useTransactionViewModel();
  const vmBudget = useBudgetViewModel();

  useFocusEffect(
    useCallback(() => {
      vmTx.fetchData(true);
      vmBudget.fetchBudgetsData(true);
    }, [vmTx.fetchData, vmBudget.fetchBudgetsData])
  );

  // Selected filters
  const [activeDataSource, setActiveDataSource] = useState<'tx' | 'budget' | 'account'>('tx');
  const [activeTxType, setActiveTxType] = useState<'expense' | 'income' | 'transfer' | 'all'>('expense');
  const [activeVariety, setActiveVariety] = useState<'donut' | 'pie' | 'bar' | 'hbar' | 'line'>('donut');

  // Export state
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState<'xlsx' | 'pdf' | 'csv'>('csv');
  const [isExporting, setIsExporting] = useState(false);

  // Sync dates between viewmodels
  useEffect(() => {
    vmTx.fetchData();
    vmBudget.setSelectedPeriod(vmTx.selectedPeriod);
    vmBudget.fetchBudgetsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vmTx.selectedPeriod]);

  // Filtered transactions for the selected month
  const monthTransactions = useMemo(() => {
    return vmTx.transactions.filter((tx) => {
      const d = new Date(tx.transaction_date);
      return (
        d.getMonth() === vmTx.selectedPeriod.month &&
        d.getFullYear() === vmTx.selectedPeriod.year
      );
    });
  }, [vmTx.transactions, vmTx.selectedPeriod]);

  // Calculations
  const chartData = useMemo<ChartDataItem[]>(() => {
    if (activeDataSource === 'account') {
      return vmTx.accounts.map((acc, index) => ({
        label: acc.account_name,
        value: acc.balance,
        color: CHART_COLORS[index % CHART_COLORS.length],
      }));
    }

    if (activeDataSource === 'budget') {
      return vmBudget.budgets.map((b, index) => ({
        label: b.category?.name || 'Category',
        value: b.spent_amount,
        color: CHART_COLORS[index % CHART_COLORS.length],
      }));
    }

    if (activeTxType === 'all') {
      const totals = { income: 0, expense: 0, transfer: 0 };
      monthTransactions.forEach((tx) => {
        if (tx.type === 'income') totals.income += tx.amount;
        else if (tx.type === 'expense') totals.expense += tx.amount;
        else if (tx.type === 'transfer') totals.transfer += tx.amount;
      });

      return [
        { label: 'Income', value: totals.income, color: '#10B981' },
        { label: 'Expense', value: totals.expense, color: '#EF4444' },
        { label: 'Transfer', value: totals.transfer, color: '#1A73E8' },
      ].filter((t) => t.value > 0);
    }

    // Filter by type
    const txFiltered = monthTransactions.filter((tx) => tx.type === activeTxType);
    const grouped: Record<string, number> = {};
    txFiltered.forEach((tx) => {
      const catName = tx.category?.name || 'Other';
      grouped[catName] = (grouped[catName] || 0) + tx.amount;
    });

    const entries = Object.entries(grouped);
    if (entries.length === 0) return [];

    return entries
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], index) => ({
        label,
        value,
        color: CHART_COLORS[index % CHART_COLORS.length],
      }));
  }, [activeDataSource, activeTxType, vmTx.accounts, vmBudget.budgets, monthTransactions]);

  const totalValue = useMemo(() => {
    if (activeDataSource === 'tx' && activeTxType === 'all') {
      let income = 0;
      let expense = 0;
      monthTransactions.forEach((tx) => {
        if (tx.type === 'income') income += tx.amount;
        else if (tx.type === 'expense') expense += tx.amount;
      });
      return income - expense;
    }
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData, activeDataSource, activeTxType, monthTransactions]);

  const summaryLabelText = useMemo(() => {
    if (activeDataSource === 'tx' && activeTxType === 'all') {
      return 'Net Savings (Income - Expense)';
    }
    if (activeDataSource === 'account') {
      return 'Total Account Balances';
    }
    if (activeDataSource === 'budget') {
      return 'Total Monthly Budget Spent';
    }
    return `Total ${activeTxType.toUpperCase()} Volume`;
  }, [activeDataSource, activeTxType]);

  const formatCurrency = (amount: number) => {
    return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);
  };

  // Export trigger
  const handleExport = async (format: 'xlsx' | 'pdf' | 'csv') => {
    setExportFormat(format);
    setExportModalVisible(true);
    setIsExporting(true);

    try {
      const exportData: ExportData = {
        periodLabel: vmTx.periodLabel,
        totalAmount: totalValue,
        dataDimension:
          activeDataSource === 'tx'
            ? `Transactions (${activeTxType.toUpperCase()})`
            : activeDataSource === 'budget'
            ? 'Budgets'
            : 'Accounts',
        type: activeTxType,
        items: chartData,
        transactions: monthTransactions.map((tx) => ({
          date: String(tx.transaction_date).substring(0, 10),
          type: tx.type,
          category: tx.category?.name || 'Uncategorized',
          account: tx.account?.account_name || 'Primary',
          amount: tx.amount,
          merchant: tx.merchant_name || '',
          notes: tx.note || '',
        })),
      };

      await exportAndShareFile(format, exportData);
    } catch (err: any) {
      console.error('[Export Error]', err);
      Alert.alert('Export Failed', err?.message || 'Could not generate report file.');
    } finally {
      setIsExporting(false);
      setExportModalVisible(false);
    }
  };

  const displayName = user?.name ?? 'User';
  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  if (vmTx.loading || vmBudget.loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <AppHeader
          selectedPeriod={vmTx.selectedPeriod}
          onSelectPeriod={vmTx.setSelectedPeriod}
          periodLabel={vmTx.periodLabel}
          showDownload={true}
          isDownloading={isExporting}
          onDownload={() => handleExport('pdf')}
        />
        <AnalyticsSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader
        selectedPeriod={vmTx.selectedPeriod}
        onSelectPeriod={vmTx.setSelectedPeriod}
        periodLabel={vmTx.periodLabel}
        showDownload={true}
        isDownloading={isExporting}
        onDownload={() => handleExport('pdf')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Metric Summary Card ─────────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.summaryLabel}>{summaryLabelText}</Text>
          <Text style={styles.summaryValue}>{formatCurrency(totalValue)}</Text>
          <Text style={styles.summarySub}>Data for {vmTx.periodLabel}</Text>
        </View>

        {/* ── Section: Analysis Dimension ─────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Data Dimension</Text>
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeDataSource === 'tx' && styles.segmentBtnActive]}
            onPress={() => setActiveDataSource('tx')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.segmentText,
                activeDataSource === 'tx' && styles.segmentTextActive,
              ]}
            >
              Categories
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeDataSource === 'budget' && styles.segmentBtnActive]}
            onPress={() => setActiveDataSource('budget')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.segmentText,
                activeDataSource === 'budget' && styles.segmentTextActive,
              ]}
            >
              Budgets
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeDataSource === 'account' && styles.segmentBtnActive]}
            onPress={() => setActiveDataSource('account')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.segmentText,
                activeDataSource === 'account' && styles.segmentTextActive,
              ]}
            >
              Accounts
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Context Type Toggles (Categories active) ───────────────────── */}
        {activeDataSource === 'tx' && (
          <View style={styles.pillRow}>
            {(['expense', 'income', 'transfer', 'all'] as const).map((type) => {
              const isActive = activeTxType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.pillBtn, isActive && styles.pillBtnActive]}
                  onPress={() => setActiveTxType(type)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                    {type === 'all' ? 'COMBINED' : type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── Section: Graph Varieties ───────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Graph Variety</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.varietyScroll}
        >
          {(['donut', 'pie', 'bar', 'hbar', 'line'] as const).map((v) => {
            const isActive = activeVariety === v;
            return (
              <TouchableOpacity
                key={v}
                style={[styles.varietyBtn, isActive && styles.varietyBtnActive]}
                onPress={() => setActiveVariety(v)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.varietyBtnText, isActive && styles.varietyBtnTextActive]}
                >
                  {v.toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Section: Visual Charts Display + Breakdown ─────────────────── */}
        <View style={styles.card}>
          <AnalyticsCharts data={chartData} variety={activeVariety} />

          {/* Breakdown Table */}
          {chartData.length > 0 && (
            <View style={styles.breakdownContainer}>
              <Text style={styles.breakdownHeader}>Breakdown</Text>
              {chartData.map((item, idx) => {
                const pct =
                  totalValue > 0
                    ? Math.round((item.value / Math.max(totalValue, 1)) * 100)
                    : 0;
                return (
                  <View
                    key={idx}
                    style={[
                      styles.breakdownRow,
                      idx === chartData.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={styles.breakdownLeft}>
                      <View
                        style={[
                          styles.dot,
                          { backgroundColor: item.color || '#1A73E8' },
                        ]}
                      />
                      <Text style={styles.breakdownLabel} numberOfLines={1}>
                        {item.label}
                      </Text>
                    </View>
                    <View style={styles.breakdownRight}>
                      <Text style={styles.breakdownPct}>{pct}%</Text>
                      <Text style={styles.breakdownValue}>
                        {formatCurrency(item.value)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Bottom tab inset spacing */}
        <View style={{ height: BottomTabInset + Spacing.four }} />
      </ScrollView>

      {/* Export Loader Overlay Modal */}
      <Modal visible={exportModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ActivityIndicator size="large" color="#1A73E8" />
            <Text style={styles.modalTitle}>
              Exporting {exportFormat.toUpperCase()} Report...
            </Text>
            <Text style={styles.modalSub}>Preparing file for download &amp; share</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9FB',
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two, // 16
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E7EB',
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
  },
  navbarTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.two, // 16
    paddingTop: Spacing.two, // 16
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard, // 5
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: Spacing.two, // 16
    marginBottom: Spacing.two, // 16
  },
  summaryLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  summaryValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 24,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  summarySub: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  sectionLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    marginTop: 4,
    marginBottom: 8,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: Spacing.borderRadiusCard, // 5
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 3,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 4,
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  segmentText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  segmentTextActive: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  pillBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: Spacing.borderRadiusCard, // 5
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  pillBtnActive: {
    borderColor: '#1A73E8',
    backgroundColor: '#EBF3FE',
  },
  pillText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  pillTextActive: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  varietyScroll: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  varietyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Spacing.borderRadiusCard, // 5
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  varietyBtnActive: {
    borderColor: '#1A73E8',
    backgroundColor: '#EBF3FE',
  },
  varietyBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  varietyBtnTextActive: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  breakdownContainer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  breakdownHeader: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  breakdownLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.text,
  },
  breakdownRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  breakdownPct: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  breakdownValue: {
    fontFamily: Fonts.numbersBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  exportGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  exportCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard, // 5
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    alignItems: 'center',
  },
  exportIconBox: {
    width: 36,
    height: 36,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  exportTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    color: Colors.dark.text,
    marginBottom: 2,
  },
  exportMeta: {
    fontFamily: Fonts.sans,
    fontSize: 9,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard, // 5
    padding: 24,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modalTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.dark.text,
  },
  modalSub: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
});
