// ─── AddAccountModal ──────────────────────────────────────────────────────────

import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { X, Check } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { AnimatedModal } from '@/components/ui/animated-modal';

interface AddAccountModalProps {
  visible: boolean;
  onClose: () => void;
  accountName: string;
  setAccountName: (v: string) => void;
  accountType: string;
  setAccountType: (v: string) => void;
  bankName: string;
  setBankName: (v: string) => void;
  last4: string;
  setLast4: (v: string) => void;
  balance: string;
  setBalance: (v: string) => void;
  submitting: boolean;
  onSubmit: () => void;
}

const TYPE_LABELS: Record<string, string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit_card: 'Credit Card',
};

export function AddAccountModal({
  visible,
  onClose,
  accountName,
  setAccountName,
  accountType,
  setAccountType,
  bankName,
  setBankName,
  last4,
  setLast4,
  balance,
  setBalance,
  submitting,
  onSubmit,
}: AddAccountModalProps) {
  return (
    <AnimatedModal visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={Colors.dark.text} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
            {/* Account Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Account Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. HDFC Salary"
                placeholderTextColor={Colors.dark.textSecondary}
                value={accountName}
                onChangeText={setAccountName}
              />
            </View>

            {/* Account Type Selector */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Account Type</Text>
              <View style={styles.typeRow}>
                {['checking', 'savings', 'credit_card'].map((type) => {
                  const isSelected = accountType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeBtn,
                        isSelected && styles.typeBtnSelected,
                      ]}
                      onPress={() => setAccountType(type)}
                    >
                      <Text
                        style={[
                          styles.typeBtnText,
                          isSelected && styles.typeBtnTextSelected,
                        ]}
                      >
                        {TYPE_LABELS[type]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Bank Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Bank Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. HDFC Bank"
                placeholderTextColor={Colors.dark.textSecondary}
                value={bankName}
                onChangeText={setBankName}
              />
            </View>

            {/* Last 4 Digits */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Last 4 Digits</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 1234"
                placeholderTextColor={Colors.dark.textSecondary}
                keyboardType="numeric"
                maxLength={4}
                value={last4}
                onChangeText={setLast4}
              />
            </View>

            {/* Initial Balance */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Initial Balance (INR)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 5000.00"
                placeholderTextColor={Colors.dark.textSecondary}
                keyboardType="numeric"
                value={balance}
                onChangeText={setBalance}
              />
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={onSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Create Account</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.dark.backgroundElement,
    borderTopLeftRadius: 5,       // design spec
    borderTopRightRadius: 5,      // design spec
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.two,         // 16
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: Colors.dark.text,
  },
  form: {
    padding: Spacing.two,         // 16
    gap: Spacing.two,             // 16
    paddingBottom: Spacing.five,  // 40
  },
  fieldGroup: {
    gap: 8,                       // 1×8
  },
  label: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  input: {
    backgroundColor: '#FFFFFF',   // white bg like signup page inputs
    borderRadius: 5,              // design spec
    paddingHorizontal: Spacing.two, // 16
    height: 48,                   // 6×8
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    height: 40,
    borderRadius: 5,              // design spec
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.dark.backgroundSelected,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typeBtnSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  typeBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  typeBtnTextSelected: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  submitBtn: {
    backgroundColor: '#1A73E8',   // brand blue
    borderRadius: 5,              // design spec
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.one,       // 8
  },
  submitText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
