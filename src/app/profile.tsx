// ─── ProfileScreen ────────────────────────────────────────────────────────────

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/auth';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { User, Shield, CreditCard, LogOut, Menu, MessageSquare } from 'lucide-react-native';
import { useUiStore } from '@/store/ui';
import { isSmsTrackingEnabled, setSmsTrackingEnabled, requestSmsPermission } from '@/utils/sms-auth';

export default function ProfileScreen() {
  const { identifier, logout } = useAuthStore();
  const [smsTrackingEnabled, setSmsTrackingEnabledState] = useState(false);
  const isAndroid = Platform.OS === 'android';

  useEffect(() => {
    if (isAndroid) {
      isSmsTrackingEnabled().then(setSmsTrackingEnabledState);
    }
  }, []);

  const handleToggleSms = async (value: boolean) => {
    if (!isAndroid) {
      Alert.alert('Android Only', 'SMS auto-tracking is only available on Android devices.');
      return;
    }
    if (value) {
      const granted = await requestSmsPermission();
      setSmsTrackingEnabledState(granted);
    } else {
      await setSmsTrackingEnabled(false);
      setSmsTrackingEnabledState(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Confirm Log Out', 'Are you sure you want to log out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', onPress: logout, style: 'destructive' },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navIconBtn} onPress={() => useUiStore.getState().setSidebarOpen(true)}>
          <Menu size={22} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.navbarTitle}>My Profile</Text>
      </View>

      <View style={styles.content}>
        {/* User Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {identifier ? identifier.substring(0, 2).toUpperCase() : 'U'}
            </Text>
          </View>
          <Text style={styles.userIdentifier}>{identifier || 'User'}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Free Subscription</Text>
          </View>
        </View>

        {/* Settings block */}
        <Text style={styles.sectionLabel}>Account Info</Text>
        <View style={styles.infoBlock}>
          <View style={styles.infoRow}>
            <Shield size={16} color="#6B7280" />
            <Text style={styles.infoLabel}>Account Status</Text>
            <Text style={styles.infoValue}>Verified</Text>
          </View>

          <View style={[styles.infoRow, styles.rowBorder]}>
            <CreditCard size={16} color="#6B7280" />
            <Text style={styles.infoLabel}>Current Tier</Text>
            <Text style={styles.infoValue}>Personal</Text>
          </View>
        </View>

        {/* Settings block for SMS Tracking */}
        {isAndroid && (
          <>
            <Text style={styles.sectionLabel}>Automation</Text>
            <View style={styles.infoBlock}>
              <View style={styles.infoRow}>
                <MessageSquare size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>Auto-track Bank SMS</Text>
                <Switch
                  value={smsTrackingEnabled}
                  onValueChange={handleToggleSms}
                  trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
                  thumbColor={smsTrackingEnabled ? '#1A73E8' : '#F3F4F6'}
                />
              </View>
            </View>
          </>
        )}

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#FFFFFF" />
          <Text style={styles.logoutBtnText}>Log Out of Account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background, // #F9F9FB
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,          // user spec: 24px
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  navIconBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  navbarTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,          // user spec: 24px
    paddingTop: 24,
    gap: Spacing.three,             // 16
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E8E9EB',
    padding: 24,
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 5,                // design spec: 5px
    backgroundColor: 'rgba(26,115,232,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.two,      // 16
  },
  avatarText: {
    fontFamily: Fonts.sansBold,
    fontSize: 22,
    color: '#1A73E8',
  },
  userIdentifier: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.dark.text,
    marginBottom: 8,
  },
  badge: {
    backgroundColor: 'rgba(26,115,232,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(26,115,232,0.15)',
    borderRadius: 5,                // design spec: 5px
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    color: '#1A73E8',
  },
  sectionLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  infoBlock: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E8E9EB',
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: Spacing.three, // 16
    gap: 12,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  infoLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.text,
    flex: 1,
  },
  infoValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  logoutBtn: {
    backgroundColor: Colors.dark.red, // red for logout
    borderRadius: 5,                // design spec: 5px
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: Spacing.two,         // 16
  },
  logoutBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
