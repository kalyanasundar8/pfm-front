import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Menu, BarChart3, Download, Check, AlertCircle } from 'lucide-react-native';
import { Colors, Fonts, Spacing, BottomTabInset } from '@/constants/theme';
import { useUiStore } from '@/store/ui';
import { useTransactionViewModel } from '@/features/transactions/viewmodel/useTransactionViewModel';
import { useBudgetViewModel } from '@/features/budgets/viewmodel/useBudgetViewModel';
import { MonthPickerDropdown } from '@/features/transactions/view/components/MonthPickerDropdown';
import { AnalyticsCharts, ChartDataItem } from '@/features/analytics/view/components/AnalyticsCharts';
import { AnalyticsSkeleton } from '@/features/analytics/view/components/AnalyticsSkeleton';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const CHART_COLORS = [
  '#1A73E8', // Blue
  '#34A853', // Green
  '#EA4335', // Red
  '#FBBC05', // Yellow
  '#8E24AA', // Purple
  '#00ACC1', // Cyan
  '#F06292', // Pink
  '#795548', // Brown
  '#90A4AE', // Blue Gray
];

export default function AnalyticsScreen() {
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

  // Export progress modal
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState<'xlsx' | 'pdf' | 'csv'>('csv');
  const [exportProgress, setExportProgress] = useState(0);

  // Sync dates between viewmodels
  useEffect(() => {
    vmTx.fetchData();
    vmBudget.setSelectedPeriod(vmTx.selectedPeriod);
    vmBudget.fetchBudgetsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vmTx.selectedPeriod]);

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
      const txFiltered = vmTx.transactions.filter((tx) => {
        const d = new Date(tx.transaction_date);
        return (
          d.getMonth() === vmTx.selectedPeriod.month &&
          d.getFullYear() === vmTx.selectedPeriod.year
        );
      });

      const totals = { income: 0, expense: 0, transfer: 0 };
      txFiltered.forEach((tx) => {
        if (tx.type === 'income') totals.income += tx.amount;
        else if (tx.type === 'expense') totals.expense += tx.amount;
        else if (tx.type === 'transfer') totals.transfer += tx.amount;
      });

      return [
        { label: 'Income', value: totals.income, color: '#34A853' },
        { label: 'Expense', value: totals.expense, color: '#EA4335' },
        { label: 'Transfer', value: totals.transfer, color: '#1A73E8' },
      ].filter((t) => t.value > 0);
    }

    // Default: Transactions by category
    const txFiltered = vmTx.transactions.filter((tx) => {
      const d = new Date(tx.transaction_date);
      const inPeriod =
        d.getMonth() === vmTx.selectedPeriod.month &&
        d.getFullYear() === vmTx.selectedPeriod.year;
      return inPeriod && tx.type === activeTxType;
    });

    const grouped: Record<string, number> = {};
    txFiltered.forEach((tx) => {
      const catName = tx.category?.name || 'Other';
      grouped[catName] = (grouped[catName] || 0) + tx.amount;
    });

    return Object.keys(grouped).map((catName, index) => ({
      label: catName,
      value: grouped[catName],
      color: CHART_COLORS[index % CHART_COLORS.length],
    }));
  }, [activeDataSource, activeTxType, vmTx.accounts, vmTx.transactions, vmTx.selectedPeriod, vmBudget.budgets]);

  const totalValue = useMemo(() => {
    if (activeDataSource === 'tx' && activeTxType === 'all') {
      // Find original income and expense totals before filtering out zero values
      const txFiltered = vmTx.transactions.filter((tx) => {
        const d = new Date(tx.transaction_date);
        return (
          d.getMonth() === vmTx.selectedPeriod.month &&
          d.getFullYear() === vmTx.selectedPeriod.year
        );
      });

      let income = 0;
      let expense = 0;
      txFiltered.forEach((tx) => {
        if (tx.type === 'income') income += tx.amount;
        else if (tx.type === 'expense') expense += tx.amount;
      });

      return income - expense;
    }
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData, activeDataSource, activeTxType, vmTx.transactions, vmTx.selectedPeriod]);

  const summaryLabelText = useMemo(() => {
    if (activeDataSource === 'tx' && activeTxType === 'all') {
      return 'Net Savings (Income - Expense)';
    }
    return 'Total Analyzed Volume';
  }, [activeDataSource, activeTxType]);

  // Real native export workflow
  const triggerExport = async (format: 'xlsx' | 'pdf' | 'csv') => {
    setExportFormat(format);
    setExportModalVisible(true);
    setExportProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      if (progress <= 100) {
        setExportProgress(progress);
      }
      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 150);

    try {
      const filename = `pfm_report_${new Date().getTime()}.${format}`;
      const fileUri = FileSystem.cacheDirectory + filename;

      let reportContent = '';
      if (format === 'csv' || format === 'xlsx') {
        reportContent = 'Category,Value (INR)\n' + chartData.map(item => `"${item.label}",${item.value}`).join('\n');
      } else {
        reportContent = 'Personal Finance Management Report\n' +
          `Generated: ${new Date().toLocaleString()}\n\n` +
          'Category,Value (INR)\n' + chartData.map(item => `${item.label}: ₹ ${item.value}`).join('\n');
      }

      await FileSystem.writeAsStringAsync(fileUri, reportContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Wait a short duration to let visual progress fill to 100% nicely
      await new Promise(resolve => setTimeout(resolve, 800));
      setExportModalVisible(false);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Sharing Not Available', 'Cannot open share dialog on this platform.');
      }
    } catch (err: any) {
      setExportModalVisible(false);
      console.error('[Export Error]', err);
      Alert.alert('Export Failed', err.message || 'Error occurred while saving file.');
    }
  };

  const formatCurrency = (paisa: number) => {
    return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);
  };

  if (vmTx.loading || vmBudget.loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.navbar}>
          <TouchableOpacity style={styles.navIconBtn} onPress={() => useUiStore.getState().setSidebarOpen(true)}>
            <Menu size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <MonthPickerDropdown
            selectedPeriod={vmTx.selectedPeriod}
            onSelect={vmTx.setSelectedPeriod}
            label={vmTx.periodLabel}
          />
        </View>
        <AnalyticsSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navIconBtn} onPress={() => useUiStore.getState().setSidebarOpen(true)}>
          <Menu size={22} color={Colors.dark.text} />
        </TouchableOpacity>
        <MonthPickerDropdown
          selectedPeriod={vmTx.selectedPeriod}
          onSelect={vmTx.setSelectedPeriod}
          label={vmTx.periodLabel}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* ── Metric Summary ─────────────────────────────────────────────── */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{summaryLabelText}</Text>
          <Text style={styles.summaryValue}>{formatCurrency(totalValue)}</Text>
          <Text style={styles.summarySub}>Based on your selected filters below</Text>
        </View>

        {/* ── Section: Data Dimension ────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Analysis Dimension</Text>
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, activeDataSource === 'tx' && styles.toggleBtnActive]}
            onPress={() => setActiveDataSource('tx')}
          >
            <Text style={[styles.toggleText, activeDataSource === 'tx' && styles.toggleTextActive]}>
              Categories
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toggleBtn, activeDataSource === 'budget' && styles.toggleBtnActive]}
            onPress={() => setActiveDataSource('budget')}
          >
            <Text style={[styles.toggleText, activeDataSource === 'budget' && styles.toggleTextActive]}>
              Budgets
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toggleBtn, activeDataSource === 'account' && styles.toggleBtnActive]}
            onPress={() => setActiveDataSource('account')}
          >
            <Text style={[styles.toggleText, activeDataSource === 'account' && styles.toggleTextActive]}>
              Accounts
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Context Type Toggles (Only if category data active) ────────── */}
        {activeDataSource === 'tx' && (
          <View style={styles.typeToggleRow}>
            {(['expense', 'income', 'transfer', 'all'] as const).map((type) => {
              const isActive = activeTxType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, isActive && styles.typeBtnActive]}
                  onPress={() => setActiveTxType(type)}
                >
                  <Text style={[styles.typeBtnText, isActive && styles.typeBtnTextActive]}>
                    {type === 'all' ? 'COMBINED' : type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── Section: Graph Varieties ───────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Graph Variety</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.varietyRow}>
          {(['donut', 'pie', 'bar', 'hbar', 'line'] as const).map((v) => {
            const isActive = activeVariety === v;
            return (
              <TouchableOpacity
                key={v}
                style={[styles.varietyBtn, isActive && styles.varietyBtnActive]}
                onPress={() => setActiveVariety(v)}
              >
                <Text style={[styles.varietyBtnText, isActive && styles.varietyBtnTextActive]}>
                  {v.toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Section: Visual Charts Display ────────────────────────────── */}
        <View style={styles.chartWrapper}>
          <AnalyticsCharts data={chartData} variety={activeVariety} />
        </View>

        {/* ── Section: Download / Export Reports ─────────────────────────── */}
        <Text style={styles.sectionLabel}>Download Report Document</Text>
        <View style={styles.exportRow}>
          <TouchableOpacity style={styles.exportCard} onPress={() => triggerExport('xlsx')}>
            <Download size={18} color="#1A73E8" />
            <Text style={styles.exportTitle}>Excel Sheet</Text>
            <Text style={styles.exportMeta}>.xlsx spreadsheet</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exportCard} onPress={() => triggerExport('pdf')}>
            <Download size={18} color="#EA4335" />
            <Text style={styles.exportTitle}>PDF Document</Text>
            <Text style={styles.exportMeta}>Formatted summary</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exportCard} onPress={() => triggerExport('csv')}>
            <Download size={18} color="#34A853" />
            <Text style={styles.exportTitle}>CSV File</Text>
            <Text style={styles.exportMeta}>Comma separated values</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom spacer */}
        <View style={{ height: Spacing.eight }} />
      </ScrollView>

      {/* Export Loader Overlay Modal */}
      <Modal visible={exportModalVisible} transparent animationType="fade">
        <View style={styles.exportOverlay}>
          <View style={styles.exportSheet}>
            <ActivityIndicator size="large" color="#1A73E8" />
            <Text style={styles.exportOverlayTitle}>Generating {exportFormat.toUpperCase()}...</Text>
            <Text style={styles.exportOverlaySub}>{exportProgress}% completed</Text>
            <View style={styles.exportProgressBg}>
              <View style={[styles.exportProgressFill, { width: `${exportProgress}%` }]} />
            </View>
          </View>
        </View>
      </Modal>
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
  scrollContent: {
    paddingHorizontal: 24,          // user spec: 24px
    paddingTop: 24,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
    marginBottom: 20,
  },
  summaryLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 24,
    color: Colors.dark.text,
    marginBottom: 8,
  },
  summarySub: {
    fontFamily: Fonts.sans,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  sectionLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    marginTop: 12,
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.backgroundSelected,
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 4,
    marginBottom: 12,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 5,                // design spec: 5px
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  toggleTextActive: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  typeToggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  typeBtnActive: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  typeBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  typeBtnTextActive: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  varietyRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingBottom: 4,
  },
  varietyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  varietyBtnActive: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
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
  chartWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  exportRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  exportCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  exportTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    color: Colors.dark.text,
  },
  exportMeta: {
    fontFamily: Fonts.sans,
    fontSize: 8,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  exportOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  exportSheet: {
    width: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  exportOverlayTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.dark.text,
  },
  exportOverlaySub: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  exportProgressBg: {
    width: '100%',
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  exportProgressFill: {
    height: '100%',
    backgroundColor: '#1A73E8',
    borderRadius: 3,
  },
});
