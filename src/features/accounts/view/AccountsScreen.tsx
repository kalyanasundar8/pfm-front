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
import { Menu, Plus } from 'lucide-react-native';
import { Colors, Fonts, Spacing, BottomTabInset } from '@/constants/theme';
import { useAccountViewModel } from '../viewmodel/useAccountViewModel';
import { AccountCard } from './components/AccountCard';
import { AddAccountModal } from './components/AddAccountModal';
import { useUiStore } from '@/store/ui';

export default function AccountsScreen() {
  const vm = useAccountViewModel();

  useFocusEffect(
    useCallback(() => {
      vm.fetchAccounts();
    }, [vm.fetchAccounts])
  );

  useEffect(() => {
    vm.fetchAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm.isAuthenticated]);

  if (vm.loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#1A73E8" />
      </View>
    );
  }

  // Format helper for headers (no decimals)
  const fmt = (paisa: number) =>
    '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* ── Navbar (white bg) ────────────────────────────────────────────── */}
      <View style={styles.navbar}>
        <View style={styles.navLeft}>
          <TouchableOpacity style={styles.navIconBtn} onPress={() => useUiStore.getState().setSidebarOpen(true)}>
            <Menu size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.navbarTitle}>My Net Worth</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Net Worth Section (white bg) ───────────────────────────────── */}
        <View style={styles.whiteSection}>
          <View style={styles.netWorthHeader}>
            <View>
              <Text style={styles.netWorthLabel}>Net Worth</Text>
              <Text style={styles.netWorthSub}>Across all assets & liabilities</Text>
            </View>
            <Text style={styles.netWorthAmount}>
              {vm.formatCurrency(vm.netWorth)}
            </Text>
          </View>

          {/* Asset vs Liability Summary */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={[styles.summaryLabel, { color: Colors.dark.green }]}>
                TOTAL ASSETS
              </Text>
              <Text style={styles.summaryAmount}>{fmt(vm.totalAssetBalance)}</Text>
            </View>

            <View style={styles.summaryCol}>
              <Text style={[styles.summaryLabel, { color: Colors.dark.red }]}>
                TOTAL LIABILITIES
              </Text>
              <Text style={styles.summaryAmount}>{fmt(vm.totalLiabilityBalance)}</Text>
            </View>
          </View>
        </View>

        {/* ── List of Accounts (gray bg) ─────────────────────────────────── */}
        <View style={styles.graySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Accounts List</Text>
            <Text style={styles.sectionCount}>
              {vm.accounts.length} Accounts
            </Text>
          </View>

          {vm.accounts.length === 0 ? (
            <Text style={styles.empty}>No accounts found.</Text>
          ) : (
            vm.accounts.map((acc) => (
              <AccountCard
                key={acc.id}
                account={acc}
                formatCurrency={vm.formatCurrency}
              />
            ))
          )}

          <View style={{ height: BottomTabInset + Spacing.five }} />
        </View>
      </ScrollView>

      {/* FAB to add account */}
      <TouchableOpacity style={styles.fab} onPress={vm.openModal}>
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Account Modal */}
      <AddAccountModal
        visible={vm.modalVisible}
        onClose={vm.closeModal}
        accountName={vm.accountName}
        setAccountName={vm.setAccountName}
        accountType={vm.accountType}
        setAccountType={vm.setAccountType}
        bankName={vm.bankName}
        setBankName={vm.setBankName}
        last4={vm.last4}
        setLast4={vm.setLast4}
        balance={vm.balance}
        setBalance={vm.setBalance}
        submitting={vm.submitting}
        onSubmit={vm.handleCreateAccount}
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
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,          // user spec: 24px
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  navIconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  navIconBtnRight: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  navbarTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },

  // ── Net Worth white section ──────────────────────────────────────────────
  whiteSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 0,
  },
  netWorthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,            // 14px top and bottom padding
  },
  netWorthLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
    marginBottom: 2,
  },
  netWorthSub: {
    fontFamily: Fonts.sans,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  netWorthAmount: {
    fontFamily: Fonts.numbersBold,
    fontSize: 18,
    color: Colors.dark.text,
    letterSpacing: -0.3,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 24,                         // 24px gap
    paddingVertical: 14,            // 14px top/bottom padding
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',            // center-align values to match BalanceCard
  },
  summaryLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryAmount: {
    fontFamily: Fonts.numbers,
    fontSize: 14,
    color: Colors.dark.text,
  },

  // ── Gray accounts list section ──────────────────────────────────────────
  graySection: {
    backgroundColor: Colors.dark.background, // Match signup page background (#F9F9FB)
    paddingHorizontal: 24,          // user spec: 24px
    paddingTop: 24,                 // 24px margin top
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,      // 16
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
    marginTop: Spacing.four,
  },
  fab: {
    position: 'absolute',
    right: Spacing.two,             // 16
    bottom: 80,
    width: 56,                      // 7×8
    height: 56,                     // 7×8
    borderRadius: 28,               // keeps it circular
    backgroundColor: '#1A73E8',     // Brand blue theme
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
});
