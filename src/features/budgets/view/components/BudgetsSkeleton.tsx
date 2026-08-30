import { Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function BudgetsSkeleton() {
  return (
    <View style={styles.container}>
      {/* Total Budget Card Skeleton */}
      <View style={styles.summaryCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Skeleton width={110} height={16} borderRadius={4} />
          <Skeleton width={80} height={16} borderRadius={4} />
        </View>
        <Skeleton width="100%" height={10} borderRadius={5} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Skeleton width={90} height={14} borderRadius={4} />
          <Skeleton width={90} height={14} borderRadius={4} />
        </View>
      </View>

      {/* Category Budget Card Skeletons */}
      {[1, 2, 3].map(key => (
        <View key={key} style={styles.budgetCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Skeleton width={36} height={36} borderRadius={8} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Skeleton width="50%" height={16} borderRadius={4} style={{ marginBottom: 6 }} />
              <Skeleton width="35%" height={12} borderRadius={3} />
            </View>
            <Skeleton width={70} height={16} borderRadius={4} />
          </View>
          <Skeleton width="100%" height={8} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.one,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  budgetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});
