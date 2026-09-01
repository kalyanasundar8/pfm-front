import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { RefreshCw, SlidersHorizontal, Download } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { MonthPickerDropdown } from '@/features/transactions/view/components/MonthPickerDropdown';

export interface AppHeaderProps {
  selectedPeriod?: { month: number; year: number };
  onSelectPeriod?: (period: { month: number; year: number }) => void;
  periodLabel?: string;
  showSync?: boolean;
  isSyncing?: boolean;
  onSync?: () => void;
  onClearAndResync?: () => void;
  showFilter?: boolean;
  showDownload?: boolean;
  isDownloading?: boolean;
  onDownload?: () => void;
}

export function AppHeader({
  selectedPeriod,
  onSelectPeriod,
  periodLabel,
  showSync = false,
  isSyncing = false,
  onSync,
  onClearAndResync,
  showFilter = false,
  showDownload = false,
  isDownloading = false,
  onDownload,
}: AppHeaderProps) {
  const router = useRouter();
  const { user } = useAuthStore();

  const displayName = user?.name ?? 'User';
  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <View style={styles.navbar}>
      {/* Left: Avatar Circle */}
      <View style={styles.navLeft}>
        <TouchableOpacity
          style={styles.avatarCircle}
          onPress={() => router.push('/profile')}
          activeOpacity={0.8}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </TouchableOpacity>
      </View>

      {/* Right: Calendar + Action Icons */}
      <View style={styles.navRight}>
        {selectedPeriod && onSelectPeriod && periodLabel && (
          <MonthPickerDropdown
            selectedPeriod={selectedPeriod}
            onSelect={onSelectPeriod}
            label={periodLabel}
          />
        )}

        {showDownload && onDownload && (
          <TouchableOpacity
            style={styles.navIconBtn}
            onPress={onDownload}
            disabled={isDownloading}
            activeOpacity={0.7}
          >
            {isDownloading ? (
              <ActivityIndicator size="small" color="#1A73E8" />
            ) : (
              <Download size={18} color="#1A73E8" />
            )}
          </TouchableOpacity>
        )}

        {showSync && onSync && (
          <TouchableOpacity
            style={styles.navIconBtn}
            onPress={onSync}
            onLongPress={onClearAndResync}
            delayLongPress={600}
            disabled={isSyncing}
            activeOpacity={0.7}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#1A73E8" />
            ) : (
              <RefreshCw size={18} color="#1A73E8" />
            )}
          </TouchableOpacity>
        )}

        {showFilter && (
          <TouchableOpacity
            style={styles.navIconBtn}
            onPress={() => useUiStore.getState().setFilterModalVisible(true)}
            activeOpacity={0.7}
          >
            <SlidersHorizontal size={18} color={Colors.dark.text} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two, // 16
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E7EB',
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
