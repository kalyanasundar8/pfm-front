// ─── BudgetProgressCard ───────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CategoryIcon } from '@/features/transactions/view/components/CategoryIcons';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Budget } from '../../model/budget.model';

interface BudgetProgressCardProps {
  budget: Budget;
}

export function BudgetProgressCard({ budget }: BudgetProgressCardProps) {
  const limit = budget.limit_amount;
  const spent = budget.spent_amount;
  const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 100;
  const isOver = spent > limit;

  // Format currency helpers
  const fmt = (paisa: number) =>
    '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);

  const diff = limit - spent;
  const diffLabel = isOver ? `${fmt(Math.abs(diff))} over budget` : `${fmt(diff)} remaining`;

  return (
    <View style={styles.card}>
      {/* Title block with Category Icon */}
      <View style={styles.header}>
        <View style={styles.categoryInfo}>
          <View style={styles.iconContainer}>
            <CategoryIcon name={budget.category?.icon} size={15} color="#4B5563" />
          </View>
          <Text style={styles.categoryName} numberOfLines={1}>
            {budget.category?.name || 'Category'}
          </Text>
        </View>
        <Text style={[styles.diffText, isOver ? styles.overText : styles.safeText]}>
          {diffLabel}
        </Text>
      </View>

      {/* Progress metrics */}
      <View style={styles.metaRow}>
        <Text style={styles.metaLeft}>
          <Text style={styles.spentText}>{fmt(spent)}</Text>
          <Text style={styles.slashText}> of </Text>
          <Text style={styles.limitText}>{fmt(limit)}</Text>
        </Text>
        <Text style={[styles.percentText, isOver && styles.percentTextOver]}>
          {Math.round(limit > 0 ? (spent / limit) * 100 : 100)}%
        </Text>
      </View>

      {/* Visual Progress Bar */}
      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBar,
            { width: `${percent}%` },
            isOver ? styles.progressBarOver : styles.progressBarSafe,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E8E9EB',
    padding: Spacing.two,           // 16
    marginBottom: Spacing.two,      // 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 5,                // design spec: 5px
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  categoryName: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.dark.text,
  },
  diffText: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
  },
  safeText: {
    color: Colors.dark.textSecondary,
  },
  overText: {
    color: Colors.dark.red,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  metaLeft: {
    flexDirection: 'row',
  },
  spentText: {
    fontFamily: Fonts.numbers,
    fontSize: 15,
    color: Colors.dark.text,
  },
  slashText: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  limitText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  percentText: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  percentTextOver: {
    color: Colors.dark.red,
  },
  progressContainer: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  progressBarSafe: {
    backgroundColor: '#1A73E8',     // Brand blue progress indicator
  },
  progressBarOver: {
    backgroundColor: Colors.dark.red, // Over limit indicator
  },
});
