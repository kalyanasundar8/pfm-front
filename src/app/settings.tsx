import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Globe,
  Lock,
  Moon,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/profile');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navIconBtn} onPress={handleBack} activeOpacity={0.8}>
          <ArrowLeft size={22} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.navbarTitle}>Settings</Text>
        <View style={styles.navIconBtn} />
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={styles.block}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Bell size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>App Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={notificationsEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Moon size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={darkModeEnabled}
              onValueChange={setDarkModeEnabled}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={darkModeEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <ShieldCheck size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>Biometric Lock</Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={biometricEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.block}>
          <TouchableOpacity style={styles.row} activeOpacity={0.8}>
            <View style={styles.rowLeft}>
              <User size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>Edit Profile</Text>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.row, styles.rowBorder]} activeOpacity={0.8}>
            <View style={styles.rowLeft}>
              <Lock size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>Change PIN</Text>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.row, styles.rowBorder]} activeOpacity={0.8}>
            <View style={styles.rowLeft}>
              <Globe size={16} color="#6B7280" />
              <Text style={styles.rowLabel}>Currency & Region</Text>
            </View>
            <Text style={styles.rowValue}>INR</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
  content: {
    padding: Spacing.two,
    gap: Spacing.two,
  },
  sectionLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
  },
  block: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E8E9EB',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: 14,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.text,
  },
  rowValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
});
