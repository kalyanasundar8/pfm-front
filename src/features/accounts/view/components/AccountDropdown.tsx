import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Check, ChevronDown, Landmark, Plus, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface AccountItem {
  id: string;
  account_name: string;
  bank_name?: string;
  account_type?: string;
  last4?: string;
  balance?: number;
}

interface AccountDropdownProps {
  accounts: AccountItem[];
  selectedAccountId: string;
  onSelectAccount: (id: string) => void;
  onAddAccountPress?: () => void;
  disabled?: boolean;
}

export function AccountDropdown({
  accounts,
  selectedAccountId,
  onSelectAccount,
  onAddAccountPress,
  disabled = false,
}: AccountDropdownProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  const handleSelect = (id: string) => {
    onSelectAccount(id);
    setModalVisible(false);
  };

  const handleAddPress = () => {
    setModalVisible(false);
    if (onAddAccountPress) {
      onAddAccountPress();
    }
  };

  return (
    <>
      {/* Trigger Button Field */}
      <TouchableOpacity
        style={[styles.triggerBox, disabled && styles.triggerBoxDisabled]}
        onPress={() => !disabled && setModalVisible(true)}
        activeOpacity={disabled ? 1 : 0.8}
      >
        <View style={styles.triggerLeft}>
          {selectedAccount ? (
            <>
              <View style={styles.iconBadge}>
                <Landmark size={16} color="#1A73E8" />
              </View>
              <View style={styles.accountTextGroup}>
                <Text style={styles.triggerText}>{selectedAccount.account_name}</Text>
                {selectedAccount.bank_name && (
                  <Text style={styles.subText}>{selectedAccount.bank_name}</Text>
                )}
              </View>
            </>
          ) : (
            <Text style={styles.placeholderText}>Select an account...</Text>
          )}
        </View>
        <ChevronDown size={18} color={Colors.dark.textSecondary} />
      </TouchableOpacity>

      {/* Account Selection Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <SafeAreaView style={styles.modalContainer} edges={['bottom']}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Account</Text>
              <View style={styles.headerActions}>
                {onAddAccountPress && (
                  <TouchableOpacity
                    style={styles.createBtn}
                    onPress={handleAddPress}
                    activeOpacity={0.8}
                  >
                    <Plus size={14} color="#1A73E8" />
                    <Text style={styles.createBtnText}>Add Account</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setModalVisible(false)}
                  activeOpacity={0.8}
                >
                  <X size={18} color={Colors.dark.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Account List */}
            <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
              {accounts.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No accounts found.</Text>
                  {onAddAccountPress && (
                    <TouchableOpacity
                      style={styles.emptyAddBtn}
                      onPress={handleAddPress}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.emptyAddBtnText}>+ Create Account</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                accounts.map((acc) => {
                  const isSelected = acc.id === selectedAccountId;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                      onPress={() => handleSelect(acc.id)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.optionLeft}>
                        <View
                          style={[
                            styles.optionIconBadge,
                            isSelected && styles.optionIconBadgeSelected,
                          ]}
                        >
                          <Landmark
                            size={18}
                            color={isSelected ? '#1A73E8' : '#4B5563'}
                          />
                        </View>
                        <View style={styles.metaCol}>
                          <Text
                            style={[
                              styles.optionText,
                              isSelected && styles.optionTextSelected,
                            ]}
                          >
                            {acc.account_name}
                          </Text>
                          {acc.bank_name && (
                            <Text style={styles.optionSubText}>
                              {acc.bank_name} {acc.last4 ? `(•${acc.last4})` : ''}
                            </Text>
                          )}
                        </View>
                      </View>
                      {isSelected && <Check size={18} color="#1A73E8" />}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  triggerBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    paddingHorizontal: Spacing.two,
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  triggerBoxDisabled: {
    backgroundColor: '#F3F4F6',
  },
  triggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(26, 115, 232, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountTextGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  triggerText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.dark.text,
  },
  subText: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  placeholderText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(26, 115, 232, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 5,
  },
  createBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: '#1A73E8',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsList: {
    padding: Spacing.two,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginBottom: 4,
  },
  optionRowSelected: {
    backgroundColor: 'rgba(26, 115, 232, 0.06)',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  optionIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionIconBadgeSelected: {
    backgroundColor: 'rgba(26, 115, 232, 0.12)',
  },
  metaCol: {
    justifyContent: 'center',
  },
  optionText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.dark.text,
  },
  optionTextSelected: {
    fontFamily: Fonts.sansBold,
    color: '#1A73E8',
  },
  optionSubText: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  emptyAddBtn: {
    backgroundColor: '#1A73E8',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 5,
  },
  emptyAddBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
