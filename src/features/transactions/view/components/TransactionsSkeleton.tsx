import { Colors, Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function TransactionsSkeleton() {
  return (
    <View style={styles.container}>
      {/* ── Balance Card Skeleton ────────────────────────────────────────── */}
      <View style={styles.balanceCard}>
        <View style={styles.topRow}>
          <Skeleton width={110} height={18} borderRadius={4} />
          <Skeleton width={130} height={26} borderRadius={6} />
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCol}>
            <Skeleton width={60} height={12} borderRadius={3} style={{ marginBottom: 6 }} />
            <Skeleton width={80} height={16} borderRadius={4} />
          </View>
          <View style={styles.summaryCol}>
            <Skeleton width={60} height={12} borderRadius={3} style={{ marginBottom: 6 }} />
            <Skeleton width={80} height={16} borderRadius={4} />
          </View>
          <View style={styles.summaryCol}>
            <Skeleton width={60} height={12} borderRadius={3} style={{ marginBottom: 6 }} />
            <Skeleton width={80} height={16} borderRadius={4} />
          </View>
        </View>
      </View>

      {/* ── Transaction Section Header ───────────────────────────────────── */}
      <View style={styles.sectionHeader}>
        <Skeleton width={120} height={16} borderRadius={4} />
        <Skeleton width={80} height={14} borderRadius={4} />
      </View>

      {/* ── Group 1 Skeleton ─────────────────────────────────────────────── */}
      <View style={styles.groupCard}>
        <View style={styles.groupHeader}>
          <Skeleton width={140} height={16} borderRadius={4} />
          <Skeleton width={70} height={16} borderRadius={4} />
        </View>
        <View style={styles.txRow}>
          <Skeleton width={38} height={38} borderRadius={8} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Skeleton width="60%" height={16} borderRadius={4} style={{ marginBottom: 6 }} />
            <Skeleton width="40%" height={12} borderRadius={3} />
          </View>
          <Skeleton width={70} height={18} borderRadius={4} />
        </View>
        <View style={styles.txRow}>
          <Skeleton width={38} height={38} borderRadius={8} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Skeleton width="75%" height={16} borderRadius={4} style={{ marginBottom: 6 }} />
            <Skeleton width="45%" height={12} borderRadius={3} />
          </View>
          <Skeleton width={60} height={18} borderRadius={4} />
        </View>
      </View>

      {/* ── Group 2 Skeleton ─────────────────────────────────────────────── */}
      <View style={styles.groupCard}>
        <View style={styles.groupHeader}>
          <Skeleton width={130} height={16} borderRadius={4} />
          <Skeleton width={65} height={16} borderRadius={4} />
        </View>
        <View style={styles.txRow}>
          <Skeleton width={38} height={38} borderRadius={8} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Skeleton width="65%" height={16} borderRadius={4} style={{ marginBottom: 6 }} />
            <Skeleton width="50%" height={12} borderRadius={3} />
          </View>
          <Skeleton width={80} height={18} borderRadius={4} />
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
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  summaryCol: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.one,
    marginBottom: Spacing.one,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
    paddingBottom: Spacing.one,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.one,
  },
});
