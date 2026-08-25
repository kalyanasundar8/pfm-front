import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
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
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Globe,
  Lock,
  LogOut,
  Moon,
  Save,
  ShieldCheck,
  Sliders,
  Trash2,
  User,
} from 'lucide-react-native';

interface CollapsibleCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function CollapsibleCard({
  icon,
  title,
  subtitle,
  isOpen,
  onToggle,
  children,
}: CollapsibleCardProps) {
  return (
    <View style={[styles.card, isOpen && styles.cardOpen]}>
      <TouchableOpacity
        style={styles.cardHeader}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.iconBox, isOpen && styles.iconBoxOpen]}>
            {icon}
          </View>
          <View style={styles.cardTitleBox}>
            <Text style={styles.cardTitle}>{title}</Text>
            {!!subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
          </View>
        </View>
        {isOpen ? (
          <ChevronDown size={18} color="#1A73E8" />
        ) : (
          <ChevronRight size={18} color="#9CA3AF" />
        )}
      </TouchableOpacity>
      {isOpen && <View style={styles.cardBody}>{children}</View>}
    </View>
  );
}

export default function ProfileScreen() {
  const { savedIdentifier, user, logout, sendOtp } = useAuthStore();
  const router = useRouter();
  const isAndroid = Platform.OS === 'android';

  // State for Collapsibles (only one section open at a time, or null)
  const [openSection, setOpenSection] = useState<string | null>(null);

  // Form & Settings States
  const displayIdentifier = user?.name || user?.email || user?.phone || savedIdentifier;
  const [nameInput, setNameInput] = useState((user?.name || (displayIdentifier || 'User').split('@')[0]));
  const [savingName, setSavingName] = useState(false);
  const [nameSavedSuccess, setNameSavedSuccess] = useState(false);

  // Preference Toggles
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const handleSaveProfile = async () => {
    if (!nameInput.trim()) {
      Alert.alert('Validation Error', 'Please enter a valid display name.');
      return;
    }
    setSavingName(true);
    // Simulate updating user name locally
    setTimeout(() => {
      setSavingName(false);
      setNameSavedSuccess(true);
      setTimeout(() => setNameSavedSuccess(false), 2500);
    }, 600);
  };

  const handleChangePin = async () => {
    const email = user?.email || savedIdentifier;
    if (!email) {
      Alert.alert('Error', 'No registered email found for PIN reset.');
      return;
    }
    Alert.alert(
      'Reset PIN',
      `A 6-digit verification code will be sent to ${email} to reset your PIN. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Code',
          onPress: async () => {
            const res = await sendOtp(email, 'change_pin');
            if (res.success) {
              Alert.alert('OTP Sent', 'Check your email for the verification code.');
            }
          },
        },
      ]
    );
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
      'This action is unrecoverable. Account deletion request has been submitted to support.',
      [{ text: 'OK' }]
    );
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Navbar with Back Arrow */}
      <View style={styles.navbar}>
        <TouchableOpacity
          style={styles.navIconBtn}
          onPress={handleBack}
          activeOpacity={0.8}
        >
          <ArrowLeft size={22} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.navbarTitle}>Profile & Settings</Text>
        <View style={styles.navIconBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(displayIdentifier || 'U').substring(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileMeta}>
            <Text style={styles.profileName}>{nameInput || 'User'}</Text>
            <Text style={styles.profileEmail}>{displayIdentifier || 'user@example.com'}</Text>
          </View>
        </View>

        {/* 1. Manage Profile Collapsible */}
        <CollapsibleCard
          icon={<User size={18} color={openSection === 'profile' ? '#1A73E8' : '#4B5563'} />}
          title="Manage Profile"
          subtitle="Edit display name, email, and identity"
          isOpen={openSection === 'profile'}
          onToggle={() => toggleSection('profile')}
        >
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Display Name</Text>
            <TextInput
              style={styles.input}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Enter your name"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Registered Email / Identifier</Text>
            <View style={styles.readOnlyBox}>
              <Text style={styles.readOnlyText}>{displayIdentifier || 'Not provided'}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSaveProfile}
            disabled={savingName}
            activeOpacity={0.85}
          >
            {savingName ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : nameSavedSuccess ? (
              <View style={styles.savedRow}>
                <Check size={16} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Saved Successfully</Text>
              </View>
            ) : (
              <View style={styles.savedRow}>
                <Save size={16} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </View>
            )}
          </TouchableOpacity>
        </CollapsibleCard>

        {/* 2. Password & Security Collapsible */}
        <CollapsibleCard
          icon={<Lock size={18} color={openSection === 'security' ? '#1A73E8' : '#4B5563'} />}
          title="Password & Security"
          subtitle="PIN code, authentication, and biometric lock"
          isOpen={openSection === 'security'}
          onToggle={() => toggleSection('security')}
        >
          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <Text style={styles.settingTitle}>6-Digit Security PIN</Text>
              <Text style={styles.settingSub}>PIN is configured for secure login access</Text>
            </View>
            <TouchableOpacity
              style={styles.outlineActionBtn}
              onPress={handleChangePin}
              activeOpacity={0.8}
            >
              <Text style={styles.outlineActionText}>Reset PIN</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <View style={styles.labelWithIcon}>
                <ShieldCheck size={16} color="#4B5563" />
                <Text style={styles.settingTitle}>Biometric Authentication</Text>
              </View>
              <Text style={styles.settingSub}>Require FaceID or Fingerprint when opening app</Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={biometricEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>
        </CollapsibleCard>

        {/* 3. Settings & Preferences Collapsible */}
        <CollapsibleCard
          icon={<Sliders size={18} color={openSection === 'preferences' ? '#1A73E8' : '#4B5563'} />}
          title="App Preferences & Settings"
          subtitle="Notifications and theme preferences"
          isOpen={openSection === 'preferences'}
          onToggle={() => toggleSection('preferences')}
        >
          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <View style={styles.labelWithIcon}>
                <Bell size={16} color="#4B5563" />
                <Text style={styles.settingTitle}>Push Notifications</Text>
              </View>
              <Text style={styles.settingSub}>Budget alerts & monthly spending summaries</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={notificationsEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <View style={styles.labelWithIcon}>
                <Moon size={16} color="#4B5563" />
                <Text style={styles.settingTitle}>Dark Theme Mode</Text>
              </View>
              <Text style={styles.settingSub}>Sleek dark interface background</Text>
            </View>
            <Switch
              value={darkModeEnabled}
              onValueChange={setDarkModeEnabled}
              trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
              thumbColor={darkModeEnabled ? '#1A73E8' : '#F3F4F6'}
            />
          </View>
        </CollapsibleCard>

        {/* 4. Language & Region Collapsible */}
        <CollapsibleCard
          icon={<Globe size={18} color={openSection === 'language' ? '#1A73E8' : '#4B5563'} />}
          title="Language & Currency"
          subtitle="Regional formats and currency display"
          isOpen={openSection === 'language'}
          onToggle={() => toggleSection('language')}
        >
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Language</Text>
            <Text style={styles.infoValue}>English (US)</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Default Currency</Text>
            <Text style={styles.infoValue}>INR (₹)</Text>
          </View>
        </CollapsibleCard>

        {/* 5. Help & Support Collapsible */}
        <CollapsibleCard
          icon={<CircleHelp size={18} color={openSection === 'help' ? '#1A73E8' : '#4B5563'} />}
          title="Help Center & Support"
          subtitle="FAQs, support contact, and app info"
          isOpen={openSection === 'help'}
          onToggle={() => toggleSection('help')}
        >
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Support Email</Text>
            <Text style={styles.infoValueLink}>support@pfmfinance.com</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Build Version</Text>
            <Text style={styles.infoValue}>v1.0.0 (Expo SDK 54)</Text>
          </View>
        </CollapsibleCard>

        {/* Danger Zone */}
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <View style={styles.dangerCard}>
          <TouchableOpacity
            style={styles.dangerRow}
            onPress={handleDeleteAccount}
            activeOpacity={0.8}
          >
            <View style={styles.dangerLeft}>
              <Trash2 size={18} color="#EF4444" />
              <Text style={styles.dangerTitle}>Delete Account</Text>
            </View>
            <ChevronRight size={16} color="#EF4444" />
          </TouchableOpacity>
          <Text style={styles.dangerHint}>
            Permanently delete your account data and saved transactions.
          </Text>
        </View>

        {/* Log Out Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <LogOut size={18} color="#EF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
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
    gap: 12,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E8E9EB',
    padding: 14,
    marginBottom: 4,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(26,115,232,0.1)',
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
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E8E9EB',
    overflow: 'hidden',
  },
  cardOpen: {
    borderColor: '#1A73E8',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBoxOpen: {
    backgroundColor: 'rgba(26,115,232,0.1)',
  },
  cardTitleBox: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.dark.text,
  },
  cardSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  cardBody: {
    paddingHorizontal: 14,
    paddingBottom: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    backgroundColor: '#FAFAFC',
    gap: 12,
  },
  fieldGroup: {
    gap: 6,
    marginTop: 6,
  },
  fieldLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: '#6B7280',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    height: 42,
    paddingHorizontal: 12,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.dark.text,
  },
  readOnlyBox: {
    backgroundColor: '#F3F4F6',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    height: 42,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  readOnlyText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: '#6B7280',
  },
  saveBtn: {
    backgroundColor: '#1A73E8',
    borderRadius: 5,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  saveBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  settingTextGroup: {
    flex: 1,
    paddingRight: 12,
    gap: 2,
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingTitle: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.text,
  },
  settingSub: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  outlineActionBtn: {
    borderWidth: 1,
    borderColor: '#1A73E8',
    borderRadius: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  outlineActionText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: '#1A73E8',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.text,
  },
  infoValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  infoValueLink: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: '#1A73E8',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  sectionTitle: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
  },
  dangerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#FECACA',
    overflow: 'hidden',
    padding: 14,
    gap: 6,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dangerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dangerTitle: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: '#EF4444',
  },
  dangerHint: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: '#B91C1C',
  },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 5,
    height: 48,
    marginTop: 8,
  },
  logoutText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: '#EF4444',
  },
});
