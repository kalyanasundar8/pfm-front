import { Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function AnalyticsSkeleton() {
  return (
    <View style={styles.container}>
      {/* Month Selector Skeleton */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Skeleton width={32} height={32} borderRadius={8} />
        <Skeleton width={140} height={20} borderRadius={4} />
        <Skeleton width={32} height={32} borderRadius={8} />
      </View>

      {/* Overview Metric Card Skeleton */}
      <View style={styles.card}>
        <Skeleton width={120} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
        <Skeleton width={160} height={28} borderRadius={6} style={{ marginBottom: 16 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Skeleton width={60} height={12} borderRadius={3} style={{ marginBottom: 4 }} />
            <Skeleton width={80} height={16} borderRadius={4} />
          </View>
          <View>
            <Skeleton width={60} height={12} borderRadius={3} style={{ marginBottom: 4 }} />
            <Skeleton width={80} height={16} borderRadius={4} />
          </View>
          <View>
            <Skeleton width={60} height={12} borderRadius={3} style={{ marginBottom: 4 }} />
            <Skeleton width={80} height={16} borderRadius={4} />
          </View>
        </View>
      </View>

      {/* Chart Card Skeleton */}
      <View style={styles.card}>
        <Skeleton width={150} height={16} borderRadius={4} style={{ marginBottom: 16 }} />
        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <Skeleton width={160} height={160} borderRadius={80} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.one,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});
