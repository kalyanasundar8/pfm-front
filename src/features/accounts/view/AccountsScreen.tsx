import { BottomTabInset, ButtonSystem, Colors, Fonts, Spacing } from '@/constants/theme';
import { AppHeader } from '@/components/AppHeader';
import { useAuthStore } from '@/store/auth';
import { useFocusEffect, useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAccountViewModel } from '../viewmodel/useAccountViewModel';
import { useTransactionViewModel } from '@/features/transactions/viewmodel/useTransactionViewModel';
import { AccountCard } from './components/AccountCard';
import { AccountsSkeleton } from './components/AccountsSkeleton';

export default function AccountsScreen() {
  const vm = useAccountViewModel();
  const vmTx = useTransactionViewModel();
  const router = useRouter();
  const { user } = useAuthStore();

  useFocusEffect(
    useCallback(() => {
      vm.fetchAccounts(true);
    }, [vm.fetchAccounts])
  );

  useEffect(() => {
    vm.fetchAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm.isAuthenticated]);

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
        <AppHeader
          selectedPeriod={vmTx.selectedPeriod}
          onSelectPeriod={vmTx.setSelectedPeriod}
          periodLabel={vmTx.periodLabel}
        />
        <AccountsSkeleton />
      </SafeAreaView>
    );
  }

  // Format helper for headers (no decimals)
  const fmt = (paisa: number) =>
    '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader
        selectedPeriod={vmTx.selectedPeriod}
        onSelectPeriod={vmTx.setSelectedPeriod}
        periodLabel={vmTx.periodLabel}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Net Worth Section (white bg) ───────────────────────────────── */}
        <View style={styles.whiteSection}>
          <View style={styles.netWorthHeader}>
            <View>
              <Text style={styles.netWorthLabel}>Net Worth</Text>
              <Text style={styles.netWorthSub}>Across all assets &amp; liabilities</Text>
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
            <>
              {vm.accounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  formatCurrency={vm.formatCurrency}
                />
              ))}
              <Text style={styles.caughtUpText}>YOU&apos;RE CAUGHT UP ALL</Text>
            </>
          )}

          <View style={{ height: BottomTabInset + Spacing.five }} />
        </View>
      </ScrollView>

      {/* FAB — navigates to full-page Add Account */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/add-account')}>
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E7EB',
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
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
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 0,
  },
  netWorthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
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
    gap: 0,
    paddingVertical: 14,
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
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
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 16,
    paddingTop: 24,
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.one,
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
  caughtUpText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    opacity: 0.7,
    textAlign: 'center',
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  empty: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.one,
  },
  fab: {
    position: 'absolute',
    right: Spacing.two,
    bottom: BottomTabInset,
    ...ButtonSystem.fab,
  },
});
