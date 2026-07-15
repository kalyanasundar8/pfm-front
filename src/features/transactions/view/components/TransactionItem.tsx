// ─── TransactionItem ──────────────────────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import type { Transaction } from '../../model/transaction.model';
import { CategoryIcon } from './CategoryIcons';

interface TransactionItemProps {
  item: Transaction;
  isLast: boolean;
  onPress?: () => void;
}

export function TransactionItem({ item, isLast, onPress }: TransactionItemProps) {
  const typeColor =
    item.type === 'income'
      ? Colors.dark.green
      : item.type === 'expense'
        ? Colors.dark.red
        : Colors.dark.blue;

  const d = new Date(item.transaction_date);
  const shortDate = d.toLocaleDateString('en-IN', { month: 'short', day: '2-digit' });
  const year2 = String(d.getFullYear()).slice(-2);
  const dateLabel = `${shortDate}/${year2}`;

  const amountStr =
    '₹' +
    new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(item.amount);

  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowBorder]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Notion Style Category Icon prefix */}
      <View style={styles.categoryIconWrapper}>
        <CategoryIcon name={item.category?.icon} size={15} color="#4B5563" />
      </View>

      <View style={styles.left}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{item.merchant_name}</Text>
          {item.type === 'transfer' && (
            <RefreshCw size={13} color={Colors.dark.textSecondary} style={styles.icon} />
          )}
        </View>
        <Text style={styles.details} numberOfLines={1}>
          {item.category?.name || 'Category'}
          {'  •  '}
          {item.account?.account_name || 'Account'}
          {'  •  '}
          {dateLabel}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>{amountStr}</Text>
        <Text style={[styles.typeBadge, { color: typeColor }]}>
          {item.type.toUpperCase()}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,          // user spec: 24px to match page gutter
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  left: {
    flex: 1,
    paddingRight: 8,              // 1×8
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,                       // 1×8
  },
  name: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.dark.text,
    marginBottom: 8,              // 1×8
    flexShrink: 1,
  },
  icon: {
    marginBottom: 8,              // 1×8
  },
  details: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontFamily: Fonts.numbers,
    fontSize: 15,
    color: Colors.dark.text,
    marginBottom: 8,              // 1×8
    letterSpacing: -0.2,
  },
  typeBadge: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  categoryIconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 5,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
});
