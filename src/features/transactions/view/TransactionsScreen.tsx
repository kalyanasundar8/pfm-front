import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Menu, Plus } from 'lucide-react-native';
import { Colors, Fonts, Spacing, BottomTabInset } from '@/constants/theme';
import { useTransactionViewModel } from '../viewmodel/useTransactionViewModel';
import { useUiStore } from '@/store/ui';
import { requestSmsPermission } from '@/utils/sms-auth';

import { BalanceCard } from './components/BalanceCard';
import { MonthPickerDropdown } from './components/MonthPickerDropdown';
import { SearchBar } from './components/SearchBar';
import { TransactionGroup } from './components/TransactionGroup';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddAccountModal } from '@/features/accounts/view/components/AddAccountModal';
import { AddCategoryModal } from './components/AddCategoryModal';
import { FilterModal } from './components/FilterModal';

export default function TransactionsScreen() {
  const vm = useTransactionViewModel();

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

        {/* ── Gray section: search + list ──────────────────────────────── */}
        <View style={styles.graySection}>
          <SearchBar
            value={vm.search}
            onChangeText={vm.setSearch}
            onFilterPress={() => vm.setFilterModalVisible(true)}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            <Text style={styles.sectionCount}>{totalTxCount} Transactions</Text>
          </View>

          {vm.groupedTransactions.length === 0 ? (
            <Text style={styles.empty}>No transactions found.</Text>
          ) : (
            vm.groupedTransactions.map((group) => (
              <TransactionGroup
                key={group.dateKey}
                group={group}
                formatCurrency={vm.formatCurrency}
                defaultExpanded
                onItemPress={vm.openEditModal}
              />
            ))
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
    backgroundColor: Colors.dark.background, // Match signup page background (#F9F9FB)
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
    paddingHorizontal: 16,          // user spec: 24px
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomColor: "#ebebebff",
    borderBottomWidth: 1
  },
  navIconBtn: {
    width: 40,                      // 5×8
    height: 40,                     // 5×8
    justifyContent: 'center',
  },
  whiteSection: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 0,
  },
  graySection: {
    backgroundColor: Colors.dark.background, // Match signup page background (#F9F9FB)
    paddingHorizontal: 0,          // user spec: 24px
    paddingTop: 0,                  // let SearchBar handle top padding (24px)
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.one,      // 8
    paddingHorizontal: 16
  },
  sectionTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 17,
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
    marginTop: Spacing.four,        // 32
  },
  // FAB must stay circular (borderRadius = half of width/height = 28)
  fab: {
    position: 'absolute',
    right: Spacing.two,             // 16
    bottom: 80,
    width: 56,                      // 7×8
    height: 56,                     // 7×8
    borderRadius: 28,               // keeps it circular — exception to 5px rule
    backgroundColor: '#1A73E8',     // Match signup page primary blue theme
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  searchFilterRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  filterIconButton: {
    backgroundColor: '#FFFFFF',
    width: 44,
    height: 44,
    borderRadius: 5,              // design spec: 5px
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});
