// ─── Add / Edit Transaction Page ─────────────────────────────────────────────
// Full-screen Expo Router page that replaces the AddTransactionModal bottom sheet.

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { CategoryIcon } from '@/features/transactions/view/components/CategoryIcons';
import { CategoryDropdown } from '@/features/transactions/view/components/CategoryDropdown';
import { AccountDropdown } from '@/features/accounts/view/components/AccountDropdown';
import { DateTimePickerModal } from '@/features/transactions/view/components/DateTimePickerModal';
import { AddTransactionSkeleton } from '@/features/transactions/view/components/AddTransactionSkeleton';
import type { Account, Category, TransactionType } from '@/features/transactions/model/transaction.model';
import { transactionRepository } from '@/features/transactions/model/transaction.repository';
import { accountRepository } from '@/features/accounts/model/account.repository';
import {
  getCategoryIconMap,
  getFallbackIconName,
  formatCurrency,
} from '@/features/transactions/model/transaction.model';
import { useAuthStore } from '@/store/auth';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Calendar, Check, Trash2 } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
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

const TYPE_COLORS: Record<TransactionType, string> = {
  expense: Colors.dark.red,
  income: Colors.dark.green,
  transfer: Colors.dark.blue,
};

const getFormattedNow = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function AddTransactionPage() {
  const router = useRouter();
  // Expo Router can return params as string | string[] — always take the first value
  const params = useLocalSearchParams<{ edit?: string | string[] }>();
  const edit = Array.isArray(params.edit) ? params.edit[0] : params.edit;
  const isEdit = !!edit;
  const { isAuthenticated } = useAuthStore();

  // ── Data ─────────────────────────────────────────────────────────────────
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  // Only Edit mode ever shows a loading placeholder while fetching by ID; Add mode is 100% instant!
  const [editLoading, setEditLoading] = useState(isEdit);

  // ── Form State ────────────────────────────────────────────────────────────
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [transactionDateTime, setTransactionDateTime] = useState(getFormattedNow());
  const [submitting, setSubmitting] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  // ── Transfer Target ────────────────────────────────────────────────────
  const [transferTargetType, setTransferTargetType] = useState<'account' | 'person'>('account');
  const [transferTargetAccountId, setTransferTargetAccountId] = useState('');
  const [transferTargetPerson, setTransferTargetPerson] = useState('');

  // ── Fetch Data (silent background fetch for accounts & categories) ──────────
  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [accs, cats, iconMap] = await Promise.all([
        transactionRepository.fetchAccounts(),
        transactionRepository.fetchCategories(),
        getCategoryIconMap(),
      ]);
      const mappedCats = cats.map(cat => ({
        ...cat,
        icon: iconMap[cat.id] || getFallbackIconName(cat.name),
      }));
      setAccounts(accs);
      setCategories(mappedCats);

      // Pre-select first account and category when not editing
      if (!isEdit) {
        if (accs.length > 0) setAccountId(prev => prev || accs[0].id);
        if (mappedCats.length > 0) setCategoryId(prev => prev || mappedCats[0].id);
      }
    } catch (err) {
      console.error('[AddTransactionPage] fetchData error', err);
    }
  }, [isAuthenticated, isEdit]);

  // ── Initial data load ─────────────────────────────────────────────────────
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Pre-fill form when editing OR reset when adding ─────────────────────────
  useEffect(() => {
    if (!isEdit || !edit) {
      // RESET to clean blank form for Add Transaction (Instant, no loader)
      setEditLoading(false);
      setTxType('expense');
      setAmount('');
      setMerchantName('');
      setNote('');
      setTransactionDateTime(getFormattedNow());
      setTransferTargetType('account');
      setTransferTargetAccountId('');
      setTransferTargetPerson('');
      if (accounts.length > 0) setAccountId(accounts[0].id);
      if (categories.length > 0) setCategoryId(categories[0].id);
      return;
    }

    setEditLoading(true);
    // Reset form first before prefilling to avoid stale flashes
    setTxType('expense');
    setAmount('');
    setMerchantName('');
    setNote('');
    setTransactionDateTime(getFormattedNow());
    setTransferTargetType('account');
    setTransferTargetAccountId('');
    setTransferTargetPerson('');

    const prefill = async () => {
      try {
        const tx = await transactionRepository.fetchTransactionById(String(edit));
        if (!tx) {
          console.warn('[AddTransactionPage] Transaction not found for edit ID:', edit);
          return;
        }

        setTxType(tx.type);
        const rupees = Number(tx.amount || 0);
        setAmount(rupees % 1 === 0 ? String(rupees) : rupees.toFixed(2));

        if (tx.category?.id) setCategoryId(tx.category.id);
        if (tx.account?.id) setAccountId(tx.account.id);
        setNote(tx.note || '');

        let cleanMerchant = tx.merchant_name || '';
        if (tx.type === 'transfer') {
          if (cleanMerchant.includes('(to ')) {
            const match = cleanMerchant.match(/\(to (.*?)\)/);
            if (match) {
              setTransferTargetType('person');
              setTransferTargetPerson(match[1]);
            }
          }
          const idx = cleanMerchant.indexOf(' (to ');
          if (idx !== -1) cleanMerchant = cleanMerchant.substring(0, idx);
        }
        setMerchantName(cleanMerchant);

        if (tx.transaction_date) {
          const d = new Date(tx.transaction_date);
          const pad = (n: number) => String(n).padStart(2, '0');
          setTransactionDateTime(
            `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
          );
        }
      } catch (err) {
        console.error('[AddTransactionPage] edit prefill error', err);
      } finally {
        setEditLoading(false);
      }
    };

    prefill();
  }, [edit, isEdit, accounts, categories]);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const numericAmount = parseFloat(amount || '0');
    const paisaAmount = isNaN(numericAmount) ? 0 : Math.round(numericAmount * 100);

    let displayMerchant = merchantName || 'Transfer';
    if (txType === 'transfer') {
      if (transferTargetType === 'person') {
        const pName = transferTargetPerson.trim() || 'Person';
        displayMerchant = merchantName ? `${merchantName} (to ${pName})` : `Transfer to ${pName}`;
      } else {
        const targetAcc = accounts.find(a => a.id === transferTargetAccountId);
        const aName = targetAcc ? targetAcc.account_name : 'Account';
        displayMerchant = merchantName ? `${merchantName} (to ${aName})` : `Transfer to ${aName}`;
      }
    } else {
      displayMerchant = merchantName || 'Unnamed Transaction';
    }

    let parsedDate = new Date();
    if (transactionDateTime) {
      const testDate = new Date(transactionDateTime.trim().replace(' ', 'T'));
      if (!isNaN(testDate.getTime())) parsedDate = testDate;
    }

    const payload = {
      account_id: accountId || undefined!,
      category_id: categoryId || undefined!,
      amount: paisaAmount,
      type: txType,
      merchant_name: displayMerchant,
      note: note || undefined,
      transaction_date: parsedDate.toISOString(),
    };

    setSubmitting(true);
    try {
      if (isEdit && edit) {
        await transactionRepository.updateTransaction(edit, payload);
      } else {
        await transactionRepository.createTransaction(payload);
      }
      Alert.alert(
        'Success',
        isEdit ? 'Transaction updated successfully.' : 'Transaction recorded successfully.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err: any) {
      console.error('[AddTransactionPage] submit error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Transaction Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!edit) return;
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              await transactionRepository.deleteTransaction(edit);
              Alert.alert('Deleted', 'Transaction deleted successfully.', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (err: any) {
              console.error('[AddTransactionPage] delete error', err);
              Alert.alert('Error', 'Failed to delete transaction.');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (editLoading && isEdit) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <ArrowLeft size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Transaction</Text>
          <View style={styles.backBtn} />
        </View>
        <AddTransactionSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <ArrowLeft size={22} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEdit ? 'Edit Transaction' : 'Add Transaction'}</Text>
          {isEdit ? (
            <TouchableOpacity style={styles.backBtn} onPress={handleDelete} activeOpacity={0.8}>
              <Trash2 size={20} color={Colors.dark.red} />
            </TouchableOpacity>
          ) : (
            <View style={styles.backBtn} />
          )}
        </View>

        {/* Scrollable Form */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
        >
          {/* Type selector */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Transaction Type</Text>
            <View style={styles.typeRow}>
              {(['expense', 'income', 'transfer'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, txType === type && { backgroundColor: TYPE_COLORS[type], borderColor: TYPE_COLORS[type] }]}
                  onPress={() => setTxType(type)}
                >
                  <Text style={[styles.typeBtnText, txType === type && { color: '#FFFFFF', fontFamily: Fonts.sansBold }]}>
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Transfer destination */}
          {txType === 'transfer' && (
            <View style={styles.transferSection}>
              <Text style={styles.label}>Transfer Destination</Text>
              <View style={styles.typeRow}>
                <TouchableOpacity
                  style={[styles.typeBtn, transferTargetType === 'account' && styles.transferBtnSelected]}
                  onPress={() => setTransferTargetType('account')}
                >
                  <Text style={[styles.typeBtnText, transferTargetType === 'account' && styles.transferBtnTextSelected]}>
                    To Account
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, transferTargetType === 'person' && styles.transferBtnSelected]}
                  onPress={() => setTransferTargetType('person')}
                >
                  <Text style={[styles.typeBtnText, transferTargetType === 'person' && styles.transferBtnTextSelected]}>
                    To Person
                  </Text>
                </TouchableOpacity>
              </View>

              {transferTargetType === 'account' ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Target Account</Text>
                  <AccountDropdown
                    accounts={accounts}
                    selectedAccountId={transferTargetAccountId}
                    onSelectAccount={setTransferTargetAccountId}
                    onAddAccountPress={() => router.push('/add-account')}
                  />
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
              <TouchableOpacity style={styles.pickerBtn} onPress={() => setPickerVisible(true)} activeOpacity={0.8}>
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
            <View style={styles.labelRow}>
              <Text style={styles.label}>Account</Text>
              <TouchableOpacity onPress={() => router.push('/add-account')}>
                <Text style={styles.linkText}>+ Add Account</Text>
              </TouchableOpacity>
            </View>
            <AccountDropdown
              accounts={accounts}
              selectedAccountId={accountId}
              onSelectAccount={setAccountId}
              onAddAccountPress={() => router.push('/add-account')}
            />
          </View>

        {/* Category */}
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Category</Text>
            <TouchableOpacity onPress={() => router.push('/manage-categories')}>
              <Text style={styles.linkText}>+ Create Category</Text>
            </TouchableOpacity>
          </View>
          <CategoryDropdown
            categories={categories}
            selectedCategoryId={categoryId}
            onSelectCategory={setCategoryId}
            onCreateCategoryPress={() => router.push('/manage-categories')}
          />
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

        {/* Bottom padding to prevent FAB overlap */}
        <View style={{ height: Spacing.five }} />
      </ScrollView>

      {/* Sticky Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting} activeOpacity={0.85}>
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>{isEdit ? 'Update Transaction' : 'Submit Transaction'}</Text>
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
  loader: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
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
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  linkText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: '#1A73E8',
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
  typeBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: Colors.dark.backgroundSelected,
    padding: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  chipSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  chipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.text,
  },
  emptyChip: {
    backgroundColor: Colors.dark.backgroundSelected,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    alignItems: 'center',
  },
  emptyChipText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  transferSection: {
    gap: Spacing.two,
    backgroundColor: '#F9F9FB',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: Spacing.two,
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
    backgroundColor: '#1A73E8',
    width: 48,
    height: 48,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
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
