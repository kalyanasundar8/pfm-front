// ─── TransactionGroup ─────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { TransactionItem } from './TransactionItem';
import type { TransactionGroup as TGroup } from '../../model/transaction.model';

interface TransactionGroupProps {
  group: TGroup;
  formatCurrency: (paisa: number, maxFractionDigits?: number) => string;
  defaultExpanded?: boolean;
  onItemPress?: (item: any) => void;
}

export function TransactionGroup({
  group,
  formatCurrency,
  defaultExpanded = true,
  onItemPress,
}: TransactionGroupProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const parts = group.dateStr.split('  ');
  const datePart = parts[0];
  const dayPart = parts[1];

  const fmt = (amount: number) => {
    const val = Number(amount || 0);
    return (
      '₹' +
      new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: val % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      }).format(val)
    );
  };

  return (
    <View style={styles.card}>
      {/* ── Date header ─────────────────────────────────────────────────── */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(e => !e)}
        activeOpacity={0.8}
      >
        <View style={styles.dateBlock}>
          <Text style={styles.datePart}>{datePart}</Text>
          <Text style={styles.dayPart}>{dayPart}</Text>
        </View>

        <View style={styles.totalsRow}>
          {group.incomeTotal > 0 && (
            <Text style={[styles.totalText, { color: Colors.dark.green }]}>
              {fmt(group.incomeTotal)}
            </Text>
          )}
          {group.expenseTotal > 0 && (
            <Text style={[styles.totalText, { color: Colors.dark.red }]}>
              {fmt(group.expenseTotal)}
            </Text>
          )}
          {group.transferTotal > 0 && (
            <Text style={[styles.totalText, { color: Colors.dark.blue }]}>
              {fmt(group.transferTotal)}
            </Text>
          )}
          {expanded ? (
            <ChevronDown size={15} color={Colors.dark.textSecondary} />
          ) : (
            <ChevronUp size={15} color={Colors.dark.textSecondary} />
          )}
        </View>
      </TouchableOpacity>

      {/* ── Transaction items ────────────────────────────────────────────── */}
      {expanded &&
        group.items.map((item, index) => (
          <TransactionItem
            key={item.id}
            item={item}
            isLast={index === group.items.length - 1}
            onPress={() => onItemPress && onItemPress(item)}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,              // design spec
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8E9EB',
    marginBottom: 8,              // 1×8
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F4F5F6',
    paddingVertical: 8,
    paddingHorizontal: 24,          // user spec: 24px to match page gutter
  },
  dateBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,                       // 1×8
  },
  datePart: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  dayPart: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,                       // 1×8
  },
  totalText: {
    fontFamily: Fonts.numbers,
    fontSize: 12,
    letterSpacing: -0.2,
  },
});
