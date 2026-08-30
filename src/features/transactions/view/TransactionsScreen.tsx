import { BottomTabInset, ButtonSystem, Colors, Fonts, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { requestSmsPermission } from '@/utils/sms-auth';
import { syncSmsInbox, clearSmsProcessedCache } from '@/utils/bank-sms-parser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { BarChart3, Plus, RefreshCw, SlidersHorizontal } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTransactionViewModel } from '../viewmodel/useTransactionViewModel';

import { BalanceCard } from './components/BalanceCard';
import { FilterModal } from './components/FilterModal';
import { MonthPickerDropdown } from './components/MonthPickerDropdown';
import { TransactionGroup } from './components/TransactionGroup';
import { TransactionsSkeleton } from './components/TransactionsSkeleton';
import { transactionRepository } from '../model/transaction.repository';

export default function TransactionsScreen() {
  const vm = useTransactionViewModel();
  const router = useRouter();
  const { user, token } = useAuthStore();

  const [isFetchingSms, setIsFetchingSms] = useState(false);

  const handleFetchTransactionsFromSms = async (showFeedback: boolean = true) => {
    if (isFetchingSms) return;
    setIsFetchingSms(true);

    try {
      if (Platform.OS === 'android') {
        const hasPermission = await requestSmsPermission();
        if (!hasPermission) {
          if (showFeedback) {
            Alert.alert(
              'Permission Required',
              'SMS permission is required to fetch bank transactions. Please allow SMS permission in your device Settings → Apps → pfm → Permissions.'
            );
          }
          await vm.fetchData();
          return;
        }

        const result = await syncSmsInbox(token ?? undefined);
        await vm.fetchData();

        if (showFeedback) {
          if (result.uploaded > 0) {
            Alert.alert(
              '✅ Transactions Synced',
              `Successfully imported ${result.uploaded} new transaction${result.uploaded > 1 ? 's' : ''} from your bank SMS!`
            );
          } else if (result.found === 0) {
            Alert.alert(
              'No Transactions Found',
              'No bank or UPI transaction messages were found in the last 30 days of your SMS inbox.'
            );
          } else {
            // found > 0 but uploaded = 0 → all already existed (up to date)
            Alert.alert('✅ Up to Date', 'All your bank transactions are already synced.');
          }
        }
      } else {
        await vm.fetchData();
        if (showFeedback) {
          Alert.alert('Refreshed', 'Transaction list updated.');
        }
      }
    } catch (err) {
      console.error('[Fetch SMS Transactions] Error:', err);
      if (showFeedback) {
        Alert.alert('Sync Error', 'Failed to fetch transactions from SMS. Please try again.');
      }
    } finally {
      setIsFetchingSms(false);
    }
  };

  // Long-press: clear all old SMS transactions and do a fresh re-sync
  const handleClearAndResync = () => {
    Alert.alert(
      '🗑️ Clear SMS Transactions?',
      'This will DELETE all bank-SMS-imported transactions (amounts may be wrong from old data) and re-import them with correct amounts.\n\nManually added transactions will NOT be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear & Re-sync',
          style: 'destructive',
          onPress: async () => {
            setIsFetchingSms(true);
            try {
              const deleted = await transactionRepository.bulkDeleteSmsTransactions();
              console.log(`[ClearResync] Deleted ${deleted} old SMS transactions`);
              await clearSmsProcessedCache();
              const result = await syncSmsInbox(token ?? undefined);
              await vm.fetchData();
              Alert.alert(
                '✅ Done!',
                `Cleared ${deleted} old transaction${deleted !== 1 ? 's' : ''} and imported ${result.uploaded} fresh transaction${result.uploaded !== 1 ? 's' : ''} with correct amounts.`
              );
            } catch (err) {
              console.error('[ClearResync] Error:', err);
              Alert.alert('Error', 'Something went wrong. Please try again.');
            } finally {
              setIsFetchingSms(false);
            }
          },
        },
      ]
    );
  };

  useFocusEffect(
    useCallback(() => {
      // Use silent background refresh so navigating back does not flash a loading skeleton
      vm.fetchData(true);
    }, [vm.fetchData])
  );

  useEffect(() => {
    const checkSmsPermission = async () => {
      if (Platform.OS !== 'android') return;
      try {
        const requested = await AsyncStorage.getItem('sms_permission_requested');
        if (!requested) {
          await requestSmsPermission();
          await AsyncStorage.setItem('sms_permission_requested', 'true');
        }
      } catch (err) {
        console.error('[SMS Onboarding Permission] Failed:', err);
      }
    };
    checkSmsPermission();
  }, []);

  const displayName = user?.name ?? 'User';
  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  if (vm.loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Navbar while loading */}
        <View style={styles.navbar}>
          <View style={styles.navLeft}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
        </View>
        <TransactionsSkeleton />
      </SafeAreaView>
    );
  }

  const totalTxCount = vm.groupedTransactions.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <View style={styles.navbar}>
        {/* Left: avatar + name */}
        <View style={styles.navLeft}>
          <TouchableOpacity
            style={styles.avatarCircle}
            onPress={() => router.push('/profile')}
            activeOpacity={0.8}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </TouchableOpacity>
        </View>

        {/* Right: reports + filter icons */}
        <View style={styles.navRight}>
          {/* Center: month picker */}
          <MonthPickerDropdown
            selectedPeriod={vm.selectedPeriod}
            onSelect={vm.setSelectedPeriod}
            label={vm.periodLabel}
          />
          <TouchableOpacity
            style={styles.navIconBtn}
            onPress={() => handleFetchTransactionsFromSms(true)}
            onLongPress={handleClearAndResync}
            delayLongPress={600}
            disabled={isFetchingSms}
            activeOpacity={0.7}
          >
            {isFetchingSms ? (
              <ActivityIndicator size="small" color="#1A73E8" />
            ) : (
              <RefreshCw size={18} color="#1A73E8" />
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.navIconBtn} onPress={() => router.push('/analytics')}>
            <BarChart3 size={18} color={Colors.dark.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navIconBtn}
            onPress={() => useUiStore.getState().setFilterModalVisible(true)}
          >
            <SlidersHorizontal size={18} color={Colors.dark.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetchingSms}
            onRefresh={() => handleFetchTransactionsFromSms(false)}
            colors={['#1A73E8']}
            tintColor="#1A73E8"
          />
        }
      >
        {/* ── White section: balance ───────────────────────────────────── */}
        <View style={styles.whiteSection}>
          <BalanceCard
            totalBalance={vm.totalBalance}
            income={vm.cardIncome}
            expense={vm.cardExpense}
            transfer={vm.cardTransfer}
            accountCount={vm.accounts.length}
            formatCurrency={vm.formatCurrency}
          />
        </View>

        {/* ── Gray section: list ──────────────────────────────────────── */}
        <View style={styles.graySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            <Text style={styles.sectionCount}>{totalTxCount} Transactions</Text>
          </View>

          {vm.groupedTransactions.length === 0 ? (
            <Text style={styles.empty}>No transactions found.</Text>
          ) : (
            <>
              {vm.groupedTransactions.map((group) => (
                <TransactionGroup
                  key={group.dateKey}
                  group={group}
                  formatCurrency={vm.formatCurrency}
                  defaultExpanded
                  onItemPress={(tx) => router.push(`/add-transaction?edit=${tx.id}`)}
                />
              ))}
              <Text style={styles.caughtUpText}>YOU&apos;RE CAUGHT UP ALL</Text>
            </>
          )}

          <View style={{ height: BottomTabInset + Spacing.five }} />
        </View>
      </ScrollView>

      {/* ── FAB — navigates to full-page Add Transaction ─────────────── */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/add-transaction')}>
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Filter Modal */}
      <FilterModal
        visible={vm.filterModalVisible}
        onClose={() => vm.setFilterModalVisible(false)}
        categories={vm.categories}
        startDate={vm.startDate}
        setStartDate={vm.setStartDate}
        endDate={vm.endDate}
        setEndDate={vm.setEndDate}
        minAmount={vm.minAmount}
        setMinAmount={vm.setMinAmount}
        maxAmount={vm.maxAmount}
        setMaxAmount={vm.setMaxAmount}
        selectedFilterCategoryId={vm.selectedFilterCategoryId}
        setSelectedFilterCategoryId={vm.setSelectedFilterCategoryId}
        onClearAll={vm.handleClearAllFilters}
      />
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
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#ebebebff',
    borderBottomWidth: 1,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1A73E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  navUserName: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.dark.text,
    flexShrink: 1,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navIconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  whiteSection: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 0,
  },
  graySection: {
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 0,
    paddingTop: 0,
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.two,
    marginBottom: Spacing.one,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
  },
  sectionCount: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  empty: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.four,
  },
  caughtUpText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    opacity: 0.7,
    textAlign: 'center',
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  fab: {
    position: 'absolute',
    right: Spacing.two,
    bottom: BottomTabInset,
    ...ButtonSystem.fab,
  },
});
