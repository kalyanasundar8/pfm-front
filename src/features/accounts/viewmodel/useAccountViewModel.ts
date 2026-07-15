import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/auth';
import { accountRepository } from '../model/account.repository';
import { formatCurrency } from '../model/account.model';
import type { Account } from '../model/account.model';
import { useUiStore } from '@/store/ui';

export interface AccountViewModel {
  accounts: Account[];
  loading: boolean;
  totalAssetBalance: number;
  totalLiabilityBalance: number;
  netWorth: number;
  isAuthenticated: boolean;
  fetchAccounts: () => Promise<void>;
  formatCurrency: (paisa: number, maxFractionDigits?: number) => string;

  // Add Account Modal State
  modalVisible: boolean;
  openModal: () => void;
  closeModal: () => void;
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
  handleCreateAccount: () => Promise<boolean>;
}

export function useAccountViewModel(): AccountViewModel {
  const { isAuthenticated } = useAuthStore();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const modalVisible = useUiStore((state) => state.addAccountModalVisible);
  const setModalVisible = useUiStore((state) => state.setAddAccountModalVisible);
  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState('checking'); // Default account type
  const [bankName, setBankName] = useState('');
  const [last4, setLast4] = useState('');
  const [balance, setBalance] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openModal = useCallback(() => setModalVisible(true), []);
  const closeModal = useCallback(() => {
    setModalVisible(false);
    setAccountName('');
    setAccountType('checking');
    setBankName('');
    setLast4('');
    setBalance('');
  }, []);

  const fetchAccounts = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await accountRepository.fetchAccounts();
      setAccounts(data);
    } catch (err) {
      console.error('[AccountViewModel] fetchAccounts error', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleCreateAccount = useCallback(async () => {
    if (!accountName) {
      Alert.alert('Required Field', 'Please enter an account name.');
      return false;
    }

    setSubmitting(true);
    try {
      const numericBalance = parseFloat(balance || '0');
      const paisaBalance = isNaN(numericBalance) ? 0 : Math.round(numericBalance * 100);

      await accountRepository.createAccount({
        account_name: accountName,
        account_type: accountType,
        bank_name: bankName || undefined,
        last4: last4 || undefined,
        balance: paisaBalance,
      });

      closeModal();
      await fetchAccounts();
      Alert.alert('Success', 'Account created successfully.');
      return true;
    } catch (err: any) {
      console.error('[AccountViewModel] createAccount error', err);
      const errMsg = err.response?.data?.message || 'Error occurred while creating account.';
      Alert.alert('Creation Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [accountName, accountType, bankName, last4, balance, fetchAccounts, closeModal]);

  // Derived values
  const totalAssetBalance = useMemo(() => {
    return accounts
      .filter((acc) => acc.account_type !== 'credit_card')
      .reduce((sum, acc) => sum + acc.balance, 0);
  }, [accounts]);

  const totalLiabilityBalance = useMemo(() => {
    return accounts
      .filter((acc) => acc.account_type === 'credit_card')
      .reduce((sum, acc) => sum + acc.balance, 0);
  }, [accounts]);

  const netWorth = useMemo(() => {
    return totalAssetBalance - totalLiabilityBalance;
  }, [totalAssetBalance, totalLiabilityBalance]);

  return {
    accounts,
    loading,
    totalAssetBalance,
    totalLiabilityBalance,
    netWorth,
    isAuthenticated,
    fetchAccounts,
    formatCurrency,

    // Modal properties
    modalVisible,
    openModal,
    closeModal,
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
    handleCreateAccount,
  };
}
