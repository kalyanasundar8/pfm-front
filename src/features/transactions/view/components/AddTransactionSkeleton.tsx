import { Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function AddTransactionSkeleton() {
  return (
    <View style={styles.container}>
      {/* Type Selector Skeleton */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 24 }}>
        <Skeleton width="31%" height={42} borderRadius={8} />
        <Skeleton width="31%" height={42} borderRadius={8} />
        <Skeleton width="31%" height={42} borderRadius={8} />
      </View>

      {/* Amount Input Skeleton */}
      <Skeleton width={100} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="100%" height={56} borderRadius={10} style={{ marginBottom: 20 }} />

      {/* Merchant / Description Skeleton */}
      <Skeleton width={130} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="100%" height={48} borderRadius={10} style={{ marginBottom: 20 }} />

      {/* Date & Time Skeleton */}
      <Skeleton width={90} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="100%" height={48} borderRadius={10} style={{ marginBottom: 20 }} />

      {/* Account Dropdown Skeleton */}
      <Skeleton width={80} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="100%" height={48} borderRadius={10} style={{ marginBottom: 20 }} />

      {/* Category Dropdown Skeleton */}
      <Skeleton width={90} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="100%" height={48} borderRadius={10} style={{ marginBottom: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.two,
  },
});
