// ─── BalanceCard ──────────────────────────────────────────────────────────────
// Flat layout (no card border / vector shapes) matching the reference design:
//
//  [Total Balance]                [₹1,20,000.00]
//  [Total N accounts]
//
//  [INCOME]       [EXPENSE]      [TRANSFER]
//  [₹ 30,000.00]  [₹ 30,000.00]  [₹ 30,000.00]

import { Colors, Fonts } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface BalanceCardProps {
  totalBalance: number;
  income: number;
  expense: number;
  transfer: number;
  accountCount: number;
  formatCurrency: (paisa: number, maxFractionDigits?: number) => string;
}

/** Strip ₹ and format amount → "30,000.00" using Indian locale */
function fmtAmount(amount: number, decimals = 2): string {
  const val = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(val);
}

export function BalanceCard({
  totalBalance,
  income,
  expense,
  transfer,
  accountCount,
  formatCurrency,
}: BalanceCardProps) {
  return (
    <View style={styles.wrapper}>
      {/* ── Top row: label (left) + balance amount (right) ──────────────── */}
      <View style={styles.topRow}>
        <View style={styles.labelCol}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          {/* <Text style={styles.subLabel}>Total {accountCount} accounts</Text> */}
        </View>
        <Text style={styles.balanceAmount}>{formatCurrency(totalBalance)}</Text>
      </View>

      {/* ── INCOME / EXPENSE / TRANSFER row ─────────────────────────────── */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCol}>
          <Text style={[styles.summaryLabel, { color: Colors.dark.green }]}>INCOME</Text>
          <Text style={styles.summaryAmount}>
            <Text style={styles.rupeeSymbol}>₹ </Text>
            {fmtAmount(income)}
          </Text>
        </View>

        <View style={styles.summaryCol}>
          <Text style={[styles.summaryLabel, { color: Colors.dark.red }]}>EXPENSE</Text>
          <Text style={styles.summaryAmount}>
            <Text style={styles.rupeeSymbol}>₹ </Text>
            {fmtAmount(expense)}
          </Text>
        </View>

        <View style={styles.summaryCol}>
          <Text style={[styles.summaryLabel, { color: Colors.dark.blue }]}>TRANSFER</Text>
          <Text style={styles.summaryAmount}>
            <Text style={styles.rupeeSymbol}>₹ </Text>
            {fmtAmount(transfer)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 0,           // 24px horizontal — matches global padding
    paddingTop: 0,
    paddingBottom: 0,
  },

  // ── Top row ──────────────────────────────────────────────────────────────
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,             // 14px top and bottom padding (reduced from 18px)
    paddingHorizontal: 16,
    borderBottomColor: "#ebebebff",
    borderBottomWidth: 1,
    backgroundColor: '#EAF7EC',
  },
  labelCol: {
    flex: 1,
  },
  balanceLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,                    // user spec: 12px
    color: Colors.dark.text,
    marginBottom: 2,
  },
  subLabel: {
    fontFamily: Fonts.sans,
    fontSize: 10,                    // user spec: small description
    color: Colors.dark.textSecondary,
  },
  balanceAmount: {
    fontFamily: Fonts.numbersBold,
    fontSize: 16,                    // user spec: 18px
    color: Colors.dark.text,
    letterSpacing: -0.3,
    textAlign: 'right',
  },

  // ── INCOME / EXPENSE / TRANSFER row ──────────────────────────────────────
  summaryRow: {
    flexDirection: 'row',
    gap: 24,                         // 24px gap between cards
    paddingVertical: 14,             // 14px top and bottom padding (reduced from 18px)
    borderBottomColor: "#ebebebff",
    borderBottomWidth: 1
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',            // center-aligned content within each column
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
  rupeeSymbol: {
    fontFamily: Fonts.sans,
    fontSize: 12,
  },
});
