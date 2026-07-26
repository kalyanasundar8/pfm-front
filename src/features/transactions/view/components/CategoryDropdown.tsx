import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Category } from '@/features/transactions/model/transaction.model';
import { CategoryIcon } from './CategoryIcons';
import { Check, ChevronDown, Plus, X } from 'lucide-react-native';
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

interface CategoryDropdownProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  onCreateCategoryPress?: () => void;
  disabled?: boolean;
}

export function CategoryDropdown({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onCreateCategoryPress,
  disabled = false,
}: CategoryDropdownProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  const handleSelect = (id: string) => {
    onSelectCategory(id);
    setModalVisible(false);
  };

  const handleCreatePress = () => {
    setModalVisible(false);
    if (onCreateCategoryPress) {
      onCreateCategoryPress();
    }
  };

  return (
    <>
      {/* Dropdown Trigger Field */}
      <TouchableOpacity
        style={[styles.triggerBox, disabled && styles.triggerBoxDisabled]}
        onPress={() => !disabled && setModalVisible(true)}
        activeOpacity={disabled ? 1 : 0.8}
      >
        <View style={styles.triggerLeft}>
          {selectedCategory ? (
            <>
              <View style={styles.iconBadge}>
                <CategoryIcon name={selectedCategory.icon} size={16} color="#1A73E8" />
              </View>
              <Text style={styles.triggerText}>{selectedCategory.name}</Text>
            </>
          ) : (
            <Text style={styles.placeholderText}>Select a category...</Text>
          )}
        </View>
        <ChevronDown size={18} color={Colors.dark.textSecondary} />
      </TouchableOpacity>

      {/* Dropdown Selection Modal */}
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
              <Text style={styles.modalTitle}>Select Category</Text>
              <View style={styles.headerActions}>
                {onCreateCategoryPress && (
                  <TouchableOpacity
                    style={styles.createBtn}
                    onPress={handleCreatePress}
                    activeOpacity={0.8}
                  >
                    <Plus size={14} color="#1A73E8" />
                    <Text style={styles.createBtnText}>New Category</Text>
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

            {/* Category Options List */}
            <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
              {categories.map((cat) => {
                const isSelected = cat.id === selectedCategoryId;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                    onPress={() => handleSelect(cat.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.optionLeft}>
                      <View
                        style={[
                          styles.optionIconBadge,
                          isSelected && styles.optionIconBadgeSelected,
                        ]}
                      >
                        <CategoryIcon
                          name={cat.icon}
                          size={18}
                          color={isSelected ? '#1A73E8' : '#4B5563'}
                        />
                      </View>
                      <Text
                        style={[
                          styles.optionText,
                          isSelected && styles.optionTextSelected,
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </View>
                    {isSelected && <Check size={18} color="#1A73E8" />}
                  </TouchableOpacity>
                );
              })}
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
  triggerText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.dark.text,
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
  optionText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.dark.text,
  },
  optionTextSelected: {
    fontFamily: Fonts.sansBold,
    color: '#1A73E8',
  },
});
