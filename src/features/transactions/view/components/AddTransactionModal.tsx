import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { AnimatedModal } from '@/components/ui/animated-modal';
import { X, Check, Calendar } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import type { Account, Category, TransactionType } from '../../model/transaction.model';
import { CategoryIcon } from './CategoryIcons';
import { DateTimePickerModal } from './DateTimePickerModal';

interface AddTransactionModalProps {
  visible: boolean;
  onClose: () => void;
  txType: TransactionType;
  setTxType: (v: TransactionType) => void;
  amount: string;
  setAmount: (v: string) => void;
  merchantName: string;
  setMerchantName: (v: string) => void;
  accountId: string;
  setAccountId: (v: string) => void;
  categoryId: string;
  setCategoryId: (v: string) => void;
  note: string;
  setNote: (v: string) => void;
  submitting: boolean;
  onSubmit: () => void;
  accounts: Account[];
  categories: Category[];
  onAddAccountPress: () => void; // Callback to open Add Account sheet
  onAddCategoryPress: () => void; // Callback to open Add Category sheet

  // Transfer target fields
  transferTargetType: 'account' | 'person';
  setTransferTargetType: (v: 'account' | 'person') => void;
  transferTargetAccountId: string;
  setTransferTargetAccountId: (v: string) => void;
  transferTargetPerson: string;
  setTransferTargetPerson: (v: string) => void;

  // Custom date time fields
  transactionDateTime: string;
  setTransactionDateTime: (v: string) => void;

  // Editing state indicator
  isEdit?: boolean;
}

const TYPE_COLORS: Record<TransactionType, string> = {
  expense: Colors.dark.red,
  income: Colors.dark.green,
  transfer: Colors.dark.blue,
};

export function AddTransactionModal({
  visible,
  onClose,
  txType,
  setTxType,
  amount,
  setAmount,
  merchantName,
  setMerchantName,
  accountId,
  setAccountId,
  categoryId,
  setCategoryId,
  note,
  setNote,
  submitting,
  onSubmit,
  accounts,
  categories,
  onAddAccountPress,
  onAddCategoryPress,
  transferTargetType,
  setTransferTargetType,
  transferTargetAccountId,
  setTransferTargetAccountId,
  transferTargetPerson,
  setTransferTargetPerson,
  transactionDateTime,
  setTransactionDateTime,
  isEdit = false,
}: AddTransactionModalProps) {
  const [pickerVisible, setPickerVisible] = useState(false);
  return (
    <AnimatedModal visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{isEdit ? 'Edit Transaction' : 'Add Transaction'}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={Colors.dark.text} />
            </TouchableOpacity>
          </View>


          <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
            {/* Type selector */}
            <View style={styles.typeRow}>
              {(['expense', 'income', 'transfer'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeBtn,
                    txType === type && { backgroundColor: TYPE_COLORS[type] },
                  ]}
                  onPress={() => setTxType(type)}
                >
                  <Text
                    style={[
                      styles.typeBtnText,
                      txType === type && { color: '#FFFFFF', fontFamily: Fonts.sansBold },
                    ]}
                  >
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* If transfer type is selected, show target options */}
            {txType === 'transfer' && (
              <View style={styles.transferSection}>
                <Text style={styles.label}>Transfer Destination Type</Text>
                <View style={styles.typeRow}>
                  <TouchableOpacity
                    style={[
                      styles.typeBtn,
                      transferTargetType === 'account' && styles.transferBtnSelected,
                    ]}
                    onPress={() => setTransferTargetType('account')}
                  >
                    <Text
                      style={[
                        styles.typeBtnText,
                        transferTargetType === 'account' && styles.transferBtnTextSelected,
                      ]}
                    >
                      To Account
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.typeBtn,
                      transferTargetType === 'person' && styles.transferBtnSelected,
                    ]}
                    onPress={() => setTransferTargetType('person')}
                  >
                    <Text
                      style={[
                        styles.typeBtnText,
                        transferTargetType === 'person' && styles.transferBtnTextSelected,
                      ]}
                    >
                      To Person
                    </Text>
                  </TouchableOpacity>
                </View>

                {transferTargetType === 'account' ? (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Select Target Account</Text>
                    {accounts.length === 0 ? (
                      <Text style={styles.noAccountsText}>No target accounts available</Text>
                    ) : (
                      <View style={styles.chips}>
                        {accounts.map((acc) => (
                          <TouchableOpacity
                            key={acc.id}
                            style={[
                              styles.chip,
                              transferTargetAccountId === acc.id && styles.chipSelected,
                            ]}
                            onPress={() => setTransferTargetAccountId(acc.id)}
                          >
                            <Text style={styles.chipText}>{acc.account_name}</Text>
                            {transferTargetAccountId === acc.id && <Check size={14} color="#1A73E8" />}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Person Name</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter person's name..."
                      placeholderTextColor={Colors.dark.textSecondary}
                      value={transferTargetPerson}
                      onChangeText={setTransferTargetPerson}
                    />
                  </View>
                )}
              </View>
            )}

            {/* Amount */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Amount (INR)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 350.00"
                placeholderTextColor={Colors.dark.textSecondary}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>

            {/* Merchant */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Merchant / Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Jio Recharge"
                placeholderTextColor={Colors.dark.textSecondary}
                value={merchantName}
                onChangeText={setMerchantName}
              />
            </View>

            {/* Date & Time */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Date & Time (YYYY-MM-DD HH:MM)</Text>
              <View style={styles.dateTimeInputRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="e.g. 2026-07-05 14:30"
                  placeholderTextColor={Colors.dark.textSecondary}
                  value={transactionDateTime}
                  onChangeText={setTransactionDateTime}
                />
                <TouchableOpacity
                  style={styles.pickerBtn}
                  onPress={() => setPickerVisible(true)}
                  activeOpacity={0.8}
                >
                  <Calendar size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>

            <DateTimePickerModal
              visible={pickerVisible}
              onClose={() => setPickerVisible(false)}
              value={transactionDateTime}
              onSelect={setTransactionDateTime}
            />

            {/* Account */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Account</Text>
              {accounts.length === 0 ? (
                <View style={styles.noAccountsContainer}>
                  <Text style={styles.noAccountsText}>No accounts created</Text>
                  <TouchableOpacity style={styles.noAccountsBtn} onPress={onAddAccountPress}>
                    <Text style={styles.noAccountsBtnText}>Add Account</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.chips}>
                  {accounts.map((acc) => (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.chip, accountId === acc.id && styles.chipSelected]}
                      onPress={() => setAccountId(acc.id)}
                    >
                      <Text style={styles.chipText}>{acc.account_name}</Text>
                      {accountId === acc.id && <Check size={14} color="#1A73E8" />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Category */}
            <View style={styles.fieldGroup}>
              <View style={styles.accountLabelRow}>
                <Text style={styles.label}>Category</Text>
                <TouchableOpacity onPress={onAddCategoryPress}>
                  <Text style={styles.addAccountLink}>+ Create Category</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.chips}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, categoryId === cat.id && styles.chipSelected]}
                    onPress={() => setCategoryId(cat.id)}
                  >
                    <CategoryIcon name={cat.icon} size={14} color={categoryId === cat.id ? '#1A73E8' : '#6B7280'} />
                    <Text style={styles.chipText}>{cat.name}</Text>
                    {categoryId === cat.id && <Check size={14} color="#1A73E8" />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Notes */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Notes</Text>
              <TextInput
                style={styles.input}
                placeholder="Additional note..."
                placeholderTextColor={Colors.dark.textSecondary}
                value={note}
                onChangeText={setNote}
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
                <Text style={styles.submitText}>Submit Transaction</Text>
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
  typeRow: {
    flexDirection: 'row',
    gap: 8,                       // 1×8
  },
  typeBtn: {
    flex: 1,
    height: 40,                   // 5×8
    borderRadius: 5,              // design spec
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.dark.backgroundSelected,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typeBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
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
    backgroundColor: '#FFFFFF',   // White background to match signup fields
    borderRadius: 5,              // design spec
    paddingHorizontal: Spacing.two, // 16
    height: 48,                   // 6×8
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,                       // 1×8
    backgroundColor: Colors.dark.backgroundSelected,
    padding: 8,                   // 1×8
    borderRadius: 5,              // design spec
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,           // 1×8
    paddingHorizontal: 8,         // 1×8
    borderRadius: 5,              // design spec
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,                       // 1×8
  },
  chipSelected: {
    borderColor: '#1A73E8',       // Brand blue border
    backgroundColor: 'rgba(26,115,232,0.06)', // Brand blue transparent overlay
  },
  chipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.text,
  },
  submitBtn: {
    backgroundColor: '#1A73E8',   // Brand blue primary button style
    borderRadius: 5,              // design spec
    height: 48,                   // 6×8
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.one,       // 8
  },
  submitText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  accountLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addAccountLink: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: '#1A73E8',
  },
  noAccountsContainer: {
    backgroundColor: Colors.dark.backgroundSelected,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    alignItems: 'center',
    gap: 12,
  },
  noAccountsText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  noAccountsBtn: {
    backgroundColor: '#1A73E8',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  noAccountsBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  transferSection: {
    gap: Spacing.two,             // 16
    backgroundColor: '#F9F9FB',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: Spacing.two,
    marginTop: 4,
  },
  transferBtnSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  transferBtnTextSelected: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  dateTimeInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  pickerBtn: {
    backgroundColor: '#1A73E8',   // brand blue
    width: 48,
    height: 48,
    borderRadius: 5,              // design spec: 5px
    justifyContent: 'center',
    alignItems: 'center',
  },
});
