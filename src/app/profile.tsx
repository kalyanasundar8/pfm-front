import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/auth';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  CircleHelp,
  Globe,
  Lock,
  LogOut,
  Trash2,
  User,
} from 'lucide-react-native';
import {
  isSmsTrackingEnabled,
  requestSmsPermission,
  setSmsTrackingEnabled,
} from '@/utils/sms-auth';

function Row({
  icon,
  label,
  value,
  onPress,
  showChevron = true,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.8}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.rowLeft}>
        {icon}
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
      </View>
      <View style={styles.rowRight}>
        {!!value && <Text style={styles.rowValue}>{value}</Text>}
        {showChevron && <ChevronRight size={15} color={danger ? '#EF4444' : '#9CA3AF'} />}
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { savedIdentifier, user, logout } = useAuthStore();
  const router = useRouter();
  const isAndroid = Platform.OS === 'android';
  const [smsTrackingEnabled, setSmsTrackingEnabledState] = useState(false);

  useEffect(() => {
    if (isAndroid) {
      isSmsTrackingEnabled().then(setSmsTrackingEnabledState);
    }
  }, [isAndroid]);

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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action is unrecoverable. Account deletion flow will be connected in the next update.',
      [{ text: 'OK' }],
    );
  };

  const displayIdentifier = user?.name || user?.email || user?.phone || savedIdentifier;
  const displayName = (displayIdentifier || 'User').split('@')[0];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.navbar}>
        <TouchableOpacity
          style={styles.navIconBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <ArrowLeft size={22} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.navbarTitle}>Profile</Text>
        <View style={styles.navIconBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(displayIdentifier || 'U').substring(0, 2).toUpperCase()}</Text>
          </View>
          <View style={styles.profileMeta}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{displayIdentifier || 'user@example.com'}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <Row
            icon={<User size={16} color="#6B7280" />}
            label="Manage Profile"
            onPress={() => router.push('/settings')}
          />
          <View style={styles.divider} />
          <Row
            icon={<Lock size={16} color="#6B7280" />}
            label="Password & Security"
            onPress={() => router.push('/settings')}
          />
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Bell size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>Auto-track Bank SMS</Text>
            </View>
            <Switch
              value={smsTrackingEnabled}
              onValueChange={handleToggleSms}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={smsTrackingEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>
          <View style={styles.divider} />
          <Row
            icon={<Globe size={16} color="#6B7280" />}
            label="Language"
            value="English"
            onPress={() => router.push('/settings')}
          />
        </View>

        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.card}>
          <Row
            icon={<CircleHelp size={16} color="#6B7280" />}
            label="Help Center"
            onPress={() => router.push('/settings')}
          />
        </View>

        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <View style={styles.dangerCard}>
          <Row
            icon={<Trash2 size={16} color="#EF4444" />}
            label="Delete Account"
            danger
            onPress={handleDeleteAccount}
          />
          <Text style={styles.dangerHint}>Unrecoverable items are managed here.</Text>
        </View>

        <TouchableOpacity style={styles.logoutLink} onPress={handleLogout} activeOpacity={0.8}>
          <LogOut size={16} color={Colors.dark.red} />
          <Text style={styles.logoutLinkText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  navIconBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navbarTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: Spacing.five,
    gap: 10,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E8E9EB',
    padding: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(26,115,232,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: '#1A73E8',
  },
  profileMeta: {
    flex: 1,
  },
  profileName: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  profileEmail: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 6,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E8E9EB',
    overflow: 'hidden',
  },
  dangerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#FECACA',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.dark.text,
  },
  rowLabelDanger: {
    color: '#EF4444',
  },
  rowValue: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: 38,
  },
  dangerHint: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: '#B91C1C',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  logoutLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingVertical: 6,
  },
  logoutLinkText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.dark.red,
  },
});
