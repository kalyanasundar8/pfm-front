// ─── Transaction ViewModel ────────────────────────────────────────────────────
// Holds all business logic and derived state for the Transactions screen.
// The View (TransactionsScreen) calls these hooks/actions; it never touches
// the repository or model directly.

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { transactionRepository } from '../model/transaction.repository';
import { accountRepository } from '@/features/accounts/model/account.repository';
import { api } from '@/utils/api';
import {
  groupTransactionsByDate,
  formatCurrency,
  getCategoryIconMap,
  saveCategoryIcon,
  getFallbackIconName,
} from '../model/transaction.model';
import type {
  Account,
  Category,
  Transaction,
  TransactionGroup,
  TransactionType,
} from '../model/transaction.model';

export interface TransactionViewModel {
  // ── Data ──────────────────────────────────────────────────────────────────
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  loading: boolean;

  // ── Filters / UI state ────────────────────────────────────────────────────
  search: string;
  setSearch: (v: string) => void;
  /** The currently selected month/year used to filter transactions (e.g. { month: 6, year: 2026 }) */
  selectedPeriod: { month: number; year: number };
  setSelectedPeriod: (period: { month: number; year: number }) => void;

  // ── Derived values ────────────────────────────────────────────────────────
  totalBalance: number;
  cardIncome: number;
  cardExpense: number;
  cardTransfer: number;
  groupedTransactions: TransactionGroup[];
  /** Label for the month picker button, e.g. "July 2026" */
  periodLabel: string;

  // ── Add-transaction modal ─────────────────────────────────────────────────
  modalVisible: boolean;
  openModal: () => void;
  closeModal: () => void;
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
  transactionDateTime: string;
  setTransactionDateTime: (v: string) => void;

  // ── Transfer Target State ─────────────────────────────────────────────────
  transferTargetType: 'account' | 'person';
  setTransferTargetType: (v: 'account' | 'person') => void;
  transferTargetAccountId: string;
  setTransferTargetAccountId: (v: string) => void;
  transferTargetPerson: string;
  setTransferTargetPerson: (v: string) => void;

  // ── Add Account modal (from Transaction flow) ───────────────────────────
  addAccountModalVisible: boolean;
  setAddAccountModalVisible: (v: boolean) => void;
  newAccountName: string;
  setNewAccountName: (v: string) => void;
  newAccountType: string;
  setNewAccountType: (v: string) => void;
  newBankName: string;
  setNewBankName: (v: string) => void;
  newLast4: string;
  setNewLast4: (v: string) => void;
  newBalance: string;
  setNewBalance: (v: string) => void;
  submittingAccount: boolean;
  handleCreateAccountDirect: () => Promise<boolean>;

  // ── Add Category modal ───────────────────────────────────────────────────
  addCategoryModalVisible: boolean;
  setAddCategoryModalVisible: (v: boolean) => void;
  handleCreateCategory: (name: string, iconKey: string) => Promise<boolean>;
  handleUpdateCategory: (id: string, name: string) => Promise<boolean>;
  handleDeleteCategory: (id: string) => Promise<boolean>;

  // ── Editing transaction states ──────────────────────────────────────────
  editingTransactionId: string | null;
  setEditingTransactionId: (v: string | null) => void;
  openEditModal: (tx: any) => void;

  // ── Advanced global filter states ───────────────────────────────────────
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  minAmount: string;
  setMinAmount: (v: string) => void;
  maxAmount: string;
  setMaxAmount: (v: string) => void;
  selectedFilterCategoryId: string;
  setSelectedFilterCategoryId: (v: string) => void;
  filterModalVisible: boolean;
  setFilterModalVisible: (v: boolean) => void;
  handleClearAllFilters: () => void;

  // ── Actions ───────────────────────────────────────────────────────────────
  isAuthenticated: boolean;
  fetchData: (silent?: boolean) => Promise<void>;
  handleAddTransaction: () => Promise<void>;
  formatCurrency: (paisa: number, maxFractionDigits?: number) => string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const getFormattedNow = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function useTransactionViewModel(): TransactionViewModel {
  const { isAuthenticated } = useAuthStore();

  // ── Data ──────────────────────────────────────────────────────────────────
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Filters ───────────────────────────────────────────────────────────────
  const [search, setSearch] = useState('');
  const now = new Date();
  const [selectedPeriod, setSelectedPeriod] = useState({
    month: now.getMonth(), // 0-indexed
    year: now.getFullYear(),
  });

  // ── Modal state — transaction form is now a full page; keeping stubs for interface compatibility
  const [modalVisible, setModalVisible] = useState(false);
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [transactionDateTime, setTransactionDateTime] = useState(getFormattedNow());

  // ── Transfer Target State ─────────────────────────────────────────────────
  const [transferTargetType, setTransferTargetType] = useState<'account' | 'person'>('account');
  const [transferTargetAccountId, setTransferTargetAccountId] = useState('');
  const [transferTargetPerson, setTransferTargetPerson] = useState('');

  // ── Editing transaction states ──────────────────────────────────────────
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);

  // ── Advanced global filter states ───────────────────────────────────────
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [selectedFilterCategoryId, setSelectedFilterCategoryId] = useState('');
  const filterModalVisible = useUiStore((state) => state.filterModalVisible);
  const setFilterModalVisible = useUiStore((state) => state.setFilterModalVisible);

  const handleClearAllFilters = useCallback(() => {
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
    setSelectedFilterCategoryId('');
  }, []);

  // ── Add Account modal direct flow (now uses router navigation, stubs for interface compat)
  const [addAccountModalVisible, setAddAccountModalVisible] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountType, setNewAccountType] = useState('checking');
  const [newBankName, setNewBankName] = useState('');
  const [newLast4, setNewLast4] = useState('');
  const [newBalance, setNewBalance] = useState('');
  const [submittingAccount, setSubmittingAccount] = useState(false);

  // ── Add Category modal direct flow (now uses router navigation, stubs for interface compat)
  const [addCategoryModalVisible, setAddCategoryModalVisible] = useState(false);

  // ── Actions ───────────────────────────────────────────────────────────────
  // fetchData has a debounce + in-flight guard to prevent simultaneous calls.
  // When silent = true (e.g. on screen focus revalidation), it does not flip setLoading(true)
  // so existing data remains visible without flashing.
  const fetchDataTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFetchingRef = React.useRef(false);

  const fetchData = useCallback(async (silent = false) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    // If already fetching, skip
    if (isFetchingRef.current) return;

    // Debounce: cancel any pending call and wait 150ms
    if (fetchDataTimerRef.current) clearTimeout(fetchDataTimerRef.current);
    await new Promise<void>(resolve => {
      fetchDataTimerRef.current = setTimeout(resolve, 150);
    });
    // After debounce, check again (another call may have set the flag)
    if (isFetchingRef.current) return;

    isFetchingRef.current = true;
    if (!silent) {
      setLoading(true);
    }
    try {
      const [txs, accs, cats, iconMap] = await Promise.all([
        transactionRepository.fetchTransactions(),
        transactionRepository.fetchAccounts(),
        transactionRepository.fetchCategories(),
        getCategoryIconMap(),
      ]);

      const mappedCats = cats.map(cat => ({
        ...cat,
        icon: iconMap[cat.id] || getFallbackIconName(cat.name),
      }));

      const mappedTxs = txs.map(tx => ({
        ...tx,
        category: {
          ...tx.category,
          icon: iconMap[tx.category.id] || getFallbackIconName(tx.category.name),
        },
      }));

      setTransactions(mappedTxs);
      setAccounts(accs);
      setCategories(mappedCats);
    } catch (err) {
      console.error('[TransactionViewModel] fetchData error', err);
    } finally {
      setLoading(false);
      isFetchingRef.current = false; // allow future calls
    }
  }, [isAuthenticated]);

  // Auto-select first account & category when loaded and not yet selected
  useEffect(() => {
    if (accounts.length > 0 && !accountId) {
      setAccountId(accounts[0].id);
    }
  }, [accounts, accountId]);

  useEffect(() => {
    if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const handleCreateCategory = useCallback(async (name: string, iconKey: string) => {
    try {
      const newCat = await transactionRepository.createCategory(name);
      // Save the custom icon selection to local storage
      await saveCategoryIcon(newCat.id, iconKey);
      await fetchData();
      Alert.alert('Success', `Category "${name}" created successfully.`);
      return true;
    } catch (err: any) {
      console.error('[TransactionViewModel] createCategory error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Category Creation Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      return false;
    }
  }, [fetchData]);

  const handleUpdateCategory = useCallback(async (id: string, name: string) => {
    try {
      await transactionRepository.updateCategory(id, name);
      await fetchData();
      return true;
    } catch (err: any) {
      console.error('[TransactionViewModel] updateCategory error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Update Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      return false;
    }
  }, [fetchData]);

  const handleDeleteCategory = useCallback(async (id: string) => {
    try {
      await transactionRepository.deleteCategory(id);
      await fetchData();
      return true;
    } catch (err: any) {
      console.error('[TransactionViewModel] deleteCategory error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Delete Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      return false;
    }
  }, [fetchData]);

  const openModal = useCallback(() => {
    setTransactionDateTime(getFormattedNow());
    setModalVisible(true);
  }, []);
  const closeModal = useCallback(() => {
    setModalVisible(false);
    setAmount('');
    setMerchantName('');
    setNote('');
    setTransferTargetType('account');
    setTransferTargetAccountId('');
    setTransferTargetPerson('');
    setTransactionDateTime(getFormattedNow());
    setEditingTransactionId(null);
  }, []);

  const openEditModal = useCallback((tx: Transaction) => {
    setEditingTransactionId(tx.id);
    setTxType(tx.type);
    setAmount(String(tx.amount));
    
    let cleanMerchant = tx.merchant_name || '';
    if (tx.type === 'transfer') {
      if (cleanMerchant.includes('(to ')) {
        const match = cleanMerchant.match(/\(to (.*?)\)/);
        if (match) {
          const targetName = match[1];
          const targetAcc = accounts.find(a => a.account_name === targetName);
          if (targetAcc) {
            setTransferTargetType('account');
            setTransferTargetAccountId(targetAcc.id);
          } else {
            setTransferTargetType('person');
            setTransferTargetPerson(targetName);
          }
        }
      }
      const idx = cleanMerchant.indexOf(' (to ');
      if (idx !== -1) {
        cleanMerchant = cleanMerchant.substring(0, idx);
      }
      const idxSimple = cleanMerchant.indexOf('to ');
      if (idxSimple !== -1 && idxSimple < 10) {
        cleanMerchant = '';
      }
    }
    setMerchantName(cleanMerchant);
    setAccountId(tx.account.id);
    setCategoryId(tx.category.id);
    setNote(tx.note || '');
    if (tx.transaction_date) {
      const d = new Date(tx.transaction_date);
      const pad = (n: number) => String(n).padStart(2, '0');
      const formatted = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      setTransactionDateTime(formatted);
    }

    setModalVisible(true);
  }, [accounts]);

  const handleAddTransaction = useCallback(async () => {
    // Everything is optional! Client-side validations removed.
    const numericAmount = parseFloat(amount || '0');
    let paisaAmount = isNaN(numericAmount) ? 0 : Math.round(numericAmount * 100);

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
      const cleanStr = transactionDateTime.trim().replace(' ', 'T');
      const testDate = new Date(cleanStr);
      if (!isNaN(testDate.getTime())) {
        parsedDate = testDate;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        account_id: accountId || undefined!,
        category_id: categoryId || undefined!,
        amount: paisaAmount,
        type: txType,
        merchant_name: displayMerchant,
        note: note || undefined,
        transaction_date: parsedDate.toISOString(),
      };

      if (editingTransactionId) {
        await transactionRepository.updateTransaction(editingTransactionId, payload);
      } else {
        await transactionRepository.createTransaction(payload);
      }

      setAmount('');
      setMerchantName('');
      setNote('');
      setTransferTargetType('account');
      setTransferTargetAccountId('');
      setTransferTargetPerson('');
      setEditingTransactionId(null);
      setModalVisible(false);
      await fetchData();
      Alert.alert('Success', editingTransactionId ? 'Transaction updated successfully.' : 'Transaction recorded successfully.');
    } catch (err: any) {
      console.error('[TransactionViewModel] create/update transaction error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Transaction Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setSubmitting(false);
    }
  }, [amount, merchantName, accountId, categoryId, txType, note, fetchData, transferTargetType, transferTargetPerson, transferTargetAccountId, accounts, editingTransactionId, transactionDateTime]);

  const handleCreateAccountDirect = useCallback(async () => {
    if (!newAccountName) {
      Alert.alert('Required Field', 'Please enter an account name.');
      return false;
    }

    setSubmittingAccount(true);
    try {
      const numericBalance = parseFloat(newBalance || '0');
      const paisaBalance = isNaN(numericBalance) ? 0 : Math.round(numericBalance * 100);

      await accountRepository.createAccount({
        account_name: newAccountName,
        account_type: newAccountType,
        bank_name: newBankName || undefined,
        last4: newLast4 || undefined,
        balance: paisaBalance,
      });

      setAddAccountModalVisible(false);
      setNewAccountName('');
      setNewAccountType('checking');
      setNewBankName('');
      setNewLast4('');
      setNewBalance('');

      // Refresh accounts list
      await fetchData();
      Alert.alert('Success', 'Account created successfully.');
      return true;
    } catch (err: any) {
      console.error('[TransactionViewModel] createAccount direct error', err);
      const errMsg = err.response?.data?.message || 'Error occurred while creating account.';
      Alert.alert('Creation Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      return false;
    } finally {
      setSubmittingAccount(false);
    }
  }, [newAccountName, newAccountType, newBankName, newLast4, newBalance, fetchData]);

  // ── Filtered & Grouped Transactions ─────────────────────────────────────
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // 1. Month/Year selection filter (Only if custom dates are NOT set!)
      const hasCustomDateRange = startDate.trim() !== '' || endDate.trim() !== '';
      if (!hasCustomDateRange) {
        const d = new Date(tx.transaction_date);
        const inPeriod =
          d.getMonth() === selectedPeriod.month && d.getFullYear() === selectedPeriod.year;
        if (!inPeriod) return false;
      } else {
        const txTime = new Date(tx.transaction_date).getTime();
        if (startDate.trim() !== '') {
          const startMs = new Date(startDate.trim() + 'T00:00:00').getTime();
          if (!isNaN(startMs) && txTime < startMs) return false;
        }
        if (endDate.trim() !== '') {
          const endMs = new Date(endDate.trim() + 'T23:59:59').getTime();
          if (!isNaN(endMs) && txTime > endMs) return false;
        }
      }

      // 2. Search query matches merchant name or notes (global search)
      if (search.trim() !== '') {
        const query = search.toLowerCase();
        const matchesMerchant = tx.merchant_name.toLowerCase().includes(query);
        const matchesNote = tx.note?.toLowerCase().includes(query) || false;
        if (!matchesMerchant && !matchesNote) return false;
      }

      // 3. Amount range filter (in Rupees)
      if (minAmount.trim() !== '') {
        const minVal = parseFloat(minAmount);
        if (!isNaN(minVal) && tx.amount < minVal) return false;
      }
      if (maxAmount.trim() !== '') {
        const maxVal = parseFloat(maxAmount);
        if (!isNaN(maxVal) && tx.amount > maxVal) return false;
      }

      // 4. Category filter
      if (selectedFilterCategoryId && tx.category.id !== selectedFilterCategoryId) {
        return false;
      }

      return true;
    });
  }, [transactions, search, selectedPeriod, startDate, endDate, minAmount, maxAmount, selectedFilterCategoryId]);

  // ── Derived values (for the selected month/period) ───────────────────────
  const totalBalance = useMemo(
    () => accounts.reduce((acc, curr) => acc + curr.balance, 0),
    [accounts]
  );

  const cardIncome = useMemo(
    () => filteredTransactions.filter(tx => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0),
    [filteredTransactions]
  );
  const cardExpense = useMemo(
    () => filteredTransactions.filter(tx => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0),
    [filteredTransactions]
  );
  const cardTransfer = useMemo(
    () => filteredTransactions.filter(tx => tx.type === 'transfer').reduce((s, tx) => s + tx.amount, 0),
    [filteredTransactions]
  );

  const groupedTransactions = useMemo<TransactionGroup[]>(() => {
    return groupTransactionsByDate(filteredTransactions);
  }, [filteredTransactions]);

  const periodLabel = `${MONTH_NAMES[selectedPeriod.month]} ${selectedPeriod.year}`;

  return {
    transactions,
    accounts,
    categories,
    loading,
    search,
    setSearch,
    selectedPeriod,
    setSelectedPeriod,
    totalBalance,
    cardIncome,
    cardExpense,
    cardTransfer,
    groupedTransactions,
    periodLabel,
    modalVisible,
    openModal,
    closeModal,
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
    // Account creation flow properties
    addAccountModalVisible,
    setAddAccountModalVisible,
    newAccountName,
    setNewAccountName,
    newAccountType,
    setNewAccountType,
    newBankName,
    setNewBankName,
    newLast4,
    setNewLast4,
    newBalance,
    setNewBalance,
    submittingAccount,
    handleCreateAccountDirect,

    // Transfer target flow properties
    transferTargetType,
    setTransferTargetType,
    transferTargetAccountId,
    setTransferTargetAccountId,
    transferTargetPerson,
    setTransferTargetPerson,

    // Category creation flow properties
    addCategoryModalVisible,
    setAddCategoryModalVisible,
    handleCreateCategory,
    handleUpdateCategory,
    handleDeleteCategory,

    // Custom date time properties
    transactionDateTime,
    setTransactionDateTime,

    // Editing transaction properties
    editingTransactionId,
    setEditingTransactionId,
    openEditModal,

    // Advanced global filter properties
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    minAmount,
    setMinAmount,
    maxAmount,
    setMaxAmount,
    selectedFilterCategoryId,
    setSelectedFilterCategoryId,
    filterModalVisible,
    setFilterModalVisible,
    handleClearAllFilters,

    fetchData,
    handleAddTransaction,
    formatCurrency,
    isAuthenticated,
  };
}
