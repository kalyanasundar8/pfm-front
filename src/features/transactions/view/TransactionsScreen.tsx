import { BottomTabInset, ButtonSystem, Colors, Fonts, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { requestSmsPermission } from '@/utils/sms-auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { BarChart3, Plus, SlidersHorizontal } from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTransactionViewModel } from '../viewmodel/useTransactionViewModel';

import { AddAccountModal } from '@/features/accounts/view/components/AddAccountModal';
import { AddCategoryModal } from './components/AddCategoryModal';
import { AddTransactionModal } from './components/AddTransactionModal';
import { BalanceCard } from './components/BalanceCard';
import { FilterModal } from './components/FilterModal';
import { MonthPickerDropdown } from './components/MonthPickerDropdown';
import { TransactionGroup } from './components/TransactionGroup';

export default function TransactionsScreen() {
  const vm = useTransactionViewModel();
  const router = useRouter();
  const { user } = useAuthStore();

  useFocusEffect(
    useCallback(() => {
      vm.fetchData();
    }, [vm.fetchData])
  );

  useEffect(() => {
    vm.fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm.isAuthenticated]);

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

  if (vm.loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#1A73E8" />
      </View>
    );
  }

  const totalTxCount = vm.groupedTransactions.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  const displayName = user?.name ?? 'User';
  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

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
          {/* <Text style={styles.navUserName} numberOfLines={1}>{displayName}</Text> */}
        </View>

        {/* Right: reports + filter icons */}
        <View style={styles.navRight}>
          {/* Center: month picker */}
          <MonthPickerDropdown
            selectedPeriod={vm.selectedPeriod}
            onSelect={vm.setSelectedPeriod}
            label={vm.periodLabel}
          />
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

      <ScrollView showsVerticalScrollIndicator={false}>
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
                  onItemPress={vm.openEditModal}
                />
              ))}
              <Text style={styles.caughtUpText}>YOU&apos;RE CAUGHT UP ALL</Text>
            </>
          )}

          <View style={{ height: BottomTabInset + Spacing.five }} />
        </View>
      </ScrollView>

      {/* ── FAB (borderRadius stays 28 to remain circular) ────────────── */}
      <TouchableOpacity style={styles.fab} onPress={vm.openModal}>
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <AddTransactionModal
        visible={vm.modalVisible}
        onClose={vm.closeModal}
        txType={vm.txType}
        setTxType={vm.setTxType}
        amount={vm.amount}
        setAmount={vm.setAmount}
        merchantName={vm.merchantName}
        setMerchantName={vm.setMerchantName}
        accountId={vm.accountId}
        setAccountId={vm.setAccountId}
        categoryId={vm.categoryId}
        setCategoryId={vm.setCategoryId}
        note={vm.note}
        setNote={vm.setNote}
        submitting={vm.submitting}
        onSubmit={vm.handleAddTransaction}
        accounts={vm.accounts}
        categories={vm.categories}
        onAddAccountPress={() => vm.setAddAccountModalVisible(true)}
        onAddCategoryPress={() => vm.setAddCategoryModalVisible(true)}
        transferTargetType={vm.transferTargetType}
        setTransferTargetType={vm.setTransferTargetType}
        transferTargetAccountId={vm.transferTargetAccountId}
        setTransferTargetAccountId={vm.setTransferTargetAccountId}
        transferTargetPerson={vm.transferTargetPerson}
        setTransferTargetPerson={vm.setTransferTargetPerson}
        transactionDateTime={vm.transactionDateTime}
        setTransactionDateTime={vm.setTransactionDateTime}
        isEdit={!!vm.editingTransactionId}
      />

      <AddAccountModal
        visible={vm.addAccountModalVisible}
        onClose={() => vm.setAddAccountModalVisible(false)}
        accountName={vm.newAccountName}
        setAccountName={vm.setNewAccountName}
        accountType={vm.newAccountType}
        setAccountType={vm.setNewAccountType}
        bankName={vm.newBankName}
        setBankName={vm.setNewBankName}
        last4={vm.newLast4}
        setLast4={vm.setNewLast4}
        balance={vm.newBalance}
        setBalance={vm.setNewBalance}
        submitting={vm.submittingAccount}
        onSubmit={vm.handleCreateAccountDirect}
      />

      <AddCategoryModal
        visible={vm.addCategoryModalVisible}
        onClose={() => vm.setAddCategoryModalVisible(false)}
        onSubmit={vm.handleCreateCategory}
        categories={vm.categories}
        onUpdateCategory={vm.handleUpdateCategory}
        onDeleteCategory={vm.handleDeleteCategory}
      />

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
