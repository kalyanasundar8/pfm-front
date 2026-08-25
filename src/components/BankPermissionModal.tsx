import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import {
  openNotificationListenerSettings,
  requestSmsPermission,
  setSmsTrackingEnabled,
  syncSmsAuth,
} from '@/utils/sms-auth';
import { useAuthStore } from '@/store/auth';
import { Bell, MessageSquare, ShieldCheck, X } from 'lucide-react-native';

interface BankPermissionModalProps {
  visible: boolean;
  onClose: () => void;
  onPermissionGranted?: () => void;
}

export function BankPermissionModal({
  visible,
  onClose,
  onPermissionGranted,
}: BankPermissionModalProps) {
  const [loading, setLoading] = useState(false);
  const { token, user, savedIdentifier } = useAuthStore();

  const handleAllowAndEnable = async () => {
    if (Platform.OS !== 'android') {
      Alert.alert('Notice', 'Bank message auto-tracking is available on Android physical devices.');
      onClose();
      return;
    }

    setLoading(true);
    try {
      // 1. Trigger native Android system OS SMS Permission popup ("Allow / Don't Allow")
      const granted = await requestSmsPermission();

      if (!granted) {
        Alert.alert(
          'Enable SMS Permission in Settings',
          'Android denied SMS access. Would you like to open App Settings to turn on SMS permission for PFM?',
          [
            {
              text: 'Open Settings',
              onPress: () => Linking.openSettings(),
            },
            {
              text: 'Cancel',
              style: 'cancel',
            },
          ]
        );
        setLoading(false);
        return;
      }

      // 2. Sync token and enable SMS tracking state
      const userEmail = user?.email || savedIdentifier;
      if (token && userEmail) {
        await syncSmsAuth(token, userEmail);
      }
      await setSmsTrackingEnabled(true);

      if (onPermissionGranted) {
        onPermissionGranted();
      }

      // 3. Prompt user to grant Notification Listener Access for instant UPI push alerts (GPay, PhonePe, Paytm)
      Alert.alert(
        'Enable Bank Notification Access',
        'SMS access granted! Next, please enable Notification Access on your device so instant UPI app notifications can also be parsed.',
        [
          {
            text: 'Open Notification Settings',
            onPress: async () => {
              await openNotificationListenerSettings();
              onClose();
            },
          },
          {
            text: 'Skip',
            onPress: () => onClose(),
            style: 'cancel',
          },
        ]
      );
    } catch (err) {
      console.error('[BankPermissionModal] Error granting permissions:', err);
      Alert.alert('Permission Error', 'Failed to request permissions on device.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <ShieldCheck size={22} color="#1A73E8" />
              <Text style={styles.title}>Enable Bank Message Parsing</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Explanation Content */}
          <Text style={styles.description}>
            Allow PFM to read bank transaction SMS messages and UPI app notifications to automatically track your expenses (amount, merchant, and category) on your device.
          </Text>

          {/* Privacy Note */}
          <View style={styles.privacyNote}>
            <ShieldCheck size={16} color="#059669" />
            <Text style={styles.privacyText}>
              100% Local & Secure: Parsing happens on your physical mobile phone. Personal chat texts are never read or stored.
            </Text>
          </View>

          <View style={styles.featuresBox}>
            <View style={styles.featureItem}>
              <MessageSquare size={16} color="#1A73E8" />
              <Text style={styles.featureText}>Auto-reads bank debit/credit SMS messages</Text>
            </View>
            <View style={styles.featureItem}>
              <Bell size={16} color="#1A73E8" />
              <Text style={styles.featureText}>Auto-reads UPI payment notifications (GPay, PhonePe)</Text>
            </View>
          </View>

          {/* Single Action Button */}
          <TouchableOpacity
            style={styles.singleActionBtn}
            onPress={handleAllowAndEnable}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.singleActionText}>Allow & Enable Auto-Tracking</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  closeBtn: {
    padding: 4,
  },
  description: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 19,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 6,
    padding: 10,
  },
  privacyText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: '#065F46',
    flex: 1,
  },
  featuresBox: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    gap: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.text,
  },
  singleActionBtn: {
    backgroundColor: '#1A73E8',
    borderRadius: 6,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  singleActionText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
