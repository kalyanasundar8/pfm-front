// ─── Add Account Page ─────────────────────────────────────────────────────────
// Full-screen Expo Router page replacing the AddAccountModal bottom sheet.

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { accountRepository } from '@/features/accounts/model/account.repository';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TYPE_LABELS: Record<string, string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit_card: 'Credit Card',
};

export default function AddAccountPage() {
  const router = useRouter();

  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState('checking');
  const [bankName, setBankName] = useState('');
  const [last4, setLast4] = useState('');
  const [balance, setBalance] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!accountName.trim()) {
      Alert.alert('Required Field', 'Please enter an account name.');
      return;
    }

    setSubmitting(true);
    try {
      const numericBalance = parseFloat(balance || '0');
      const paisaBalance = isNaN(numericBalance) ? 0 : Math.round(numericBalance * 100);

      await accountRepository.createAccount({
        account_name: accountName.trim(),
        account_type: accountType,
        bank_name: bankName.trim() || undefined,
        last4: last4.trim() || undefined,
        balance: paisaBalance,
      });

      Alert.alert('Success', 'Account created successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      console.error('[AddAccountPage] createAccount error', err);
      const errMsg = err.response?.data?.message || 'Error occurred while creating account.';
      Alert.alert('Creation Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <ArrowLeft size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Account</Text>
          <View style={styles.backBtn} />
        </View>

        {/* Scrollable Form */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
        >
        {/* Account Name */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Account Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. HDFC Salary"
            placeholderTextColor={Colors.dark.textSecondary}
            value={accountName}
            onChangeText={setAccountName}
            autoFocus
          />
        </View>

        {/* Account Type */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Account Type</Text>
          <View style={styles.typeRow}>
            {['checking', 'savings', 'credit_card'].map((type) => {
              const isSelected = accountType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, isSelected && styles.typeBtnSelected]}
                  onPress={() => setAccountType(type)}
                >
                  <Text style={[styles.typeBtnText, isSelected && styles.typeBtnTextSelected]}>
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

        <View style={{ height: Spacing.five }} />
      </ScrollView>

      {/* Sticky Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting} activeOpacity={0.85}>
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Create Account</Text>
          )}
        </TouchableOpacity>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  scroll: {
    flex: 1,
  },
  form: {
    padding: Spacing.two,
    gap: Spacing.two,
  },
  footer: {
    padding: Spacing.two,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    paddingHorizontal: Spacing.two,
    height: 48,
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
    borderRadius: 5,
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
    backgroundColor: '#1A73E8',
    borderRadius: 5,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
