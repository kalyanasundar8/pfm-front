import { Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function AccountsSkeleton() {
  return (
    <View style={styles.container}>
      {/* Net Worth Card Skeleton */}
      <View style={styles.netWorthCard}>
        <Skeleton width={100} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
        <Skeleton width={160} height={28} borderRadius={6} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Skeleton width={110} height={14} borderRadius={4} />
          <Skeleton width={80} height={14} borderRadius={4} />
        </View>
      </View>

      {/* Account Cards Skeletons */}
      {[1, 2, 3].map(key => (
        <View key={key} style={styles.accountCard}>
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Skeleton width={40} height={40} borderRadius={10} style={{ marginRight: 12 }} />
              <View>
                <Skeleton width={130} height={16} borderRadius={4} style={{ marginBottom: 6 }} />
                <Skeleton width={80} height={12} borderRadius={3} />
              </View>
            </View>
            <Skeleton width={90} height={20} borderRadius={4} />
          </View>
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
  netWorthCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
