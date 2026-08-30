import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAccountViewModel } from '@/features/accounts/viewmodel/useAccountViewModel';
import { useBudgetViewModel } from '@/features/budgets/viewmodel/useBudgetViewModel';
import { useTransactionViewModel } from '@/features/transactions/viewmodel/useTransactionViewModel';
import { useRouter } from 'expo-router';
import { ArrowLeft, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SearchScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const vmTx = useTransactionViewModel();
    const vmAcc = useAccountViewModel();
    const vmBudget = useBudgetViewModel();

    // Fetch data on mount
    React.useEffect(() => {
        vmTx.fetchData();
        vmAcc.fetchAccounts();
        vmBudget.fetchBudgetsData();
    }, []);

    // Search across all entities
    const searchResults = useMemo(() => {
        if (!searchQuery.trim()) {
            return { transactions: [], accounts: [], budgets: [] };
        }

        const query = searchQuery.toLowerCase();

        // Search transactions by merchant name or notes
        const transactions = vmTx.transactions.filter((tx) => {
            const matchesMerchant = tx.merchant_name.toLowerCase().includes(query);
            const matchesNote = tx.note?.toLowerCase().includes(query) || false;
            return matchesMerchant || matchesNote;
        }).slice(0, 5);

        // Search accounts by name
        const accounts = vmAcc.accounts.filter((acc) =>
            acc.account_name.toLowerCase().includes(query)
        ).slice(0, 5);

        // Search budgets by category name
        const budgets = vmBudget.budgets.filter((budget) =>
            budget.category?.name.toLowerCase().includes(query)
        ).slice(0, 5);

        return { transactions, accounts, budgets };
    }, [searchQuery, vmTx.transactions, vmAcc.accounts, vmBudget.budgets]);

    const hasResults =
        searchResults.transactions.length > 0 ||
        searchResults.accounts.length > 0 ||
        searchResults.budgets.length > 0;

    const formatAmount = (paisa: number) =>
        '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(paisa);

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={20} color={Colors.dark.text} />
                </TouchableOpacity>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search transactions, accounts, budgets..."
                    placeholderTextColor={Colors.dark.textSecondary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoFocus
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
                        <X size={18} color={Colors.dark.textSecondary} />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
                {vmTx.loading || vmAcc.loading || vmBudget.loading ? (
                    <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                        {[1, 2, 3, 4].map(key => (
                            <View key={key} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' }}>
                                <Skeleton width={36} height={36} borderRadius={8} style={{ marginRight: 12 }} />
                                <View style={{ flex: 1 }}>
                                    <Skeleton width="60%" height={16} borderRadius={4} style={{ marginBottom: 6 }} />
                                    <Skeleton width="40%" height={12} borderRadius={3} />
                                </View>
                                <Skeleton width={60} height={16} borderRadius={4} />
                            </View>
                        ))}
                    </View>
                ) : !hasResults && searchQuery.trim() ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No results found for "{searchQuery}"</Text>
                    </View>
                ) : searchQuery.trim() === '' ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Start typing to search...</Text>
                    </View>
                ) : (
                    <>
                        {/* Transactions */}
                        {searchResults.transactions.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Transactions</Text>
                                {searchResults.transactions.map((tx) => (
                                    <TouchableOpacity key={tx.id} style={styles.resultItem}>
                                        <View style={styles.resultContent}>
                                            <Text style={styles.resultName}>{tx.merchant_name}</Text>
                                            <Text style={styles.resultMeta}>{tx.category.name}</Text>
                                        </View>
                                        <Text
                                            style={[
                                                styles.resultAmount,
                                                { color: tx.type === 'income' ? Colors.dark.green : Colors.dark.red },
                                            ]}
                                        >
                                            {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Accounts */}
                        {searchResults.accounts.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Accounts</Text>
                                {searchResults.accounts.map((acc) => (
                                    <TouchableOpacity key={acc.id} style={styles.resultItem}>
                                        <View style={styles.resultContent}>
                                            <Text style={styles.resultName}>{acc.account_name}</Text>
                                            <Text style={styles.resultMeta}>{acc.bank_name || acc.account_type}</Text>
                                        </View>
                                        <Text style={styles.resultAmount}>{formatAmount(acc.balance)}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Budgets */}
                        {searchResults.budgets.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Budgets</Text>
                                {searchResults.budgets.map((budget) => (
                                    <TouchableOpacity key={budget.id} style={styles.resultItem}>
                                        <View style={styles.resultContent}>
                                            <Text style={styles.resultName}>{budget.category?.name}</Text>
                                            <Text style={styles.resultMeta}>
                                                {formatAmount(budget.spent_amount)} / {formatAmount(budget.limit_amount)}
                                            </Text>
                                        </View>
                                        <Text
                                            style={[
                                                styles.resultAmount,
                                                {
                                                    color:
                                                        budget.spent_amount > budget.limit_amount
                                                            ? Colors.dark.red
                                                            : Colors.dark.green,
                                                },
                                            ]}
                                        >
                                            {Math.round((budget.spent_amount / budget.limit_amount) * 100)}%
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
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
        paddingHorizontal: Spacing.two,
        paddingVertical: Spacing.one,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        gap: Spacing.one,
    },
    backBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchInput: {
        flex: 1,
        fontFamily: Fonts.sans,
        fontSize: 14,
        color: Colors.dark.text,
        paddingHorizontal: Spacing.one,
        height: 40,
        borderRadius: 5,
        backgroundColor: Colors.dark.backgroundSelected,
    },
    clearBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing.two,
        paddingTop: Spacing.two,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 300,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 300,
    },
    emptyText: {
        fontFamily: Fonts.sans,
        fontSize: 14,
        color: Colors.dark.textSecondary,
    },
    section: {
        marginBottom: Spacing.three,
    },
    sectionTitle: {
        fontFamily: Fonts.sansBold,
        fontSize: 12,
        color: Colors.dark.textSecondary,
        textTransform: 'uppercase',
        marginBottom: Spacing.one,
    },
    resultItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: 5,
        padding: Spacing.two,
        marginBottom: Spacing.one,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    resultContent: {
        flex: 1,
        gap: 4,
    },
    resultName: {
        fontFamily: Fonts.sansMedium,
        fontSize: 14,
        color: Colors.dark.text,
    },
    resultMeta: {
        fontFamily: Fonts.sans,
        fontSize: 12,
        color: Colors.dark.textSecondary,
    },
    resultAmount: {
        fontFamily: Fonts.numbers,
        fontSize: 13,
        color: Colors.dark.text,
        marginLeft: Spacing.one,
    },
});
