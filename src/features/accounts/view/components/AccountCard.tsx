// ─── AccountCard ──────────────────────────────────────────────────────────────

import { Colors, Fonts } from '@/constants/theme';
import { CreditCard, Landmark, Wallet } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Account } from '../../model/account.model';

interface AccountCardProps {
  account: Account;
  formatCurrency: (paisa: number, maxFractionDigits?: number) => string;
}

export function AccountCard({ account, formatCurrency }: AccountCardProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'credit_card':
        return <CreditCard size={18} color="#1A73E8" />;
      case 'checking':
        return <Landmark size={18} color="#10B981" />;
      default:
        return <Wallet size={18} color="#6B7280" />;
    }
  };

  const isLiability = account.account_type === 'credit_card';

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        {/* Rounded Icon container (Notion/signup styling) */}
        <View style={styles.iconContainer}>
          {getIcon(account.account_type)}
        </View>
        <View style={styles.details}>
          <Text style={styles.accountName} numberOfLines={1}>
            {account.account_name}
          </Text>
          <Text style={styles.subText} numberOfLines={1}>
            {account.bank_name || 'Manual Account'}
            {account.last4 ? `  •  •••• ${account.last4}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={[styles.balance, isLiability && styles.liabilityText]}>
          {formatCurrency(account.balance, 0)}
        </Text>
        <Text style={styles.typeText}>
          {account.account_type.replace('_', ' ').toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // backgroundColor: '#FFFFFF',
    // borderRadius: 5,              // design spec
    borderBottomColor: '#e6e6e6',  // clean light border
    borderBottomWidth: 0.2,
    // borderWidth: 1,
    // borderColor: '#E8E9EB',       // clean light border
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,          // 2×8
    paddingHorizontal: 0,         // 24px horizontal to match global padding
    marginBottom: 2,              // 1×8
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 5,              // design spec
    backgroundColor: '#F3F4F6',   // clean light gray background
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  accountName: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  subText: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
  },
  balance: {
    fontFamily: Fonts.numbers,
    fontSize: 15,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  liabilityText: {
    color: Colors.dark.red,
  },
  typeText: {
    fontFamily: Fonts.sansBold,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.dark.textSecondary,
  },
});
