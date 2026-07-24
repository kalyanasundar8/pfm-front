import { AnimatedModal } from '@/components/ui/animated-modal';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { X, Edit2, Trash2, Check } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { CATEGORY_ICONS_LIST, CategoryIcon } from './CategoryIcons';

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (name: string, iconKey: string) => void;
  categories: any[];
  onUpdateCategory: (id: string, name: string) => Promise<boolean>;
  onDeleteCategory: (id: string) => Promise<boolean>;
}

export function AddCategoryModal({
  visible,
  onClose,
  onSubmit,
  categories,
  onUpdateCategory,
  onDeleteCategory,
}: AddCategoryModalProps) {
  const [name, setName] = useState('');
  const [selectedIconKey, setSelectedIconKey] = useState('default');

  // Inline editing states for the list
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handlePressSubmit = () => {
    if (!name.trim()) return;
    onSubmit(name.trim(), selectedIconKey);
    setName('');
    setSelectedIconKey('default');
  };

  const startEditing = (id: string, currentName: string) => {
    setEditingCategoryId(id);
    setEditingName(currentName);
  };

  const cancelEditing = () => {
    setEditingCategoryId(null);
    setEditingName('');
  };

  const saveEdit = async (id: string) => {
    if (!editingName.trim()) return;
    const success = await onUpdateCategory(id, editingName.trim());
    if (success) {
      setEditingCategoryId(null);
      setEditingName('');
    }
  };

  const confirmDelete = (id: string, catName: string) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete the category "${catName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteCategory(id),
        },
      ]
    );
  };

  const selectedIconItem = CATEGORY_ICONS_LIST.find(i => i.key === selectedIconKey);
  const selectedIconLabel = selectedIconItem ? selectedIconItem.label : 'None';

  // Filter list to only show custom user-created categories for management
  const customCategories = categories.filter(c => !c.is_default);

  return (
    <AnimatedModal visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Manage Categories</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={18} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          {/* Category Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Category Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Groceries"
              placeholderTextColor={Colors.dark.textSecondary}
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Icon Picker Grid */}
          <View style={styles.fieldGroup}>
            <View style={styles.iconHeaderRow}>
              <Text style={styles.label}>Select Category Icon</Text>
              <Text style={styles.selectedIconText}>
                Active: <Text style={styles.activeIconName}>{selectedIconLabel}</Text>
              </Text>
            </View>

            <View style={styles.iconGrid}>
              {CATEGORY_ICONS_LIST.map((item) => {
                const isSelected = selectedIconKey === item.key;
                const Icon = item.Icon;
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.iconCell,
                      isSelected && styles.iconCellSelected,
                    ]}
                    onPress={() => setSelectedIconKey(item.key)}
                    activeOpacity={0.7}
                  >
                    <Icon size={22} color={isSelected ? '#1A73E8' : '#4B5563'} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, !name.trim() && styles.submitBtnDisabled]}
            onPress={handlePressSubmit}
            disabled={!name.trim()}
          >
            <Text style={styles.submitText}>Create Category</Text>
          </TouchableOpacity>

          {/* Custom Categories List */}
          {customCategories.length > 0 && (
            <View style={styles.listSection}>
              <Text style={styles.sectionHeader}>Your Categories</Text>
              <View style={styles.listContainer}>
                {customCategories.map((item) => {
                  const isEditing = editingCategoryId === item.id;
                  return (
                    <View key={item.id} style={styles.listItem}>
                      {/* Left side: Icon */}
                      <View style={styles.itemIconWrapper}>
                        <CategoryIcon name={item.icon} size={18} color="#1A73E8" />
                      </View>

                      {/* Middle: Title or Input */}
                      {isEditing ? (
                        <TextInput
                          style={styles.editInput}
                          value={editingName}
                          onChangeText={setEditingName}
                          autoFocus
                        />
                      ) : (
                        <Text style={styles.itemText}>{item.name}</Text>
                      )}

                      {/* Right side: Action Buttons */}
                      {isEditing ? (
                        <View style={styles.actionRow}>
                          <TouchableOpacity onPress={() => saveEdit(item.id)} style={styles.saveBtn}>
                            <Check size={16} color="#10B981" />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={cancelEditing} style={styles.cancelBtn}>
                            <X size={16} color="#EF4444" />
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <View style={styles.actionRow}>
                          <TouchableOpacity onPress={() => startEditing(item.id, item.name)} style={styles.actionBtn}>
                            <Edit2 size={15} color={Colors.dark.textSecondary} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => confirmDelete(item.id, item.name)} style={styles.actionBtn}>
                            <Trash2 size={15} color="#EF4444" />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: Colors.dark.backgroundElement,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: Colors.dark.text,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    padding: Spacing.two,
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  scroll: {
    flexShrink: 1,
  },
  fieldGroup: {
    gap: Spacing.one,
  },
  label: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  iconHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedIconText: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  activeIconName: {
    fontFamily: Fonts.sansBold,
    color: '#1A73E8',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusElement,
    paddingHorizontal: Spacing.two,
    height: 48,
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  iconCell: {
    width: '20%', // 5 columns per row perfectly filling 100% width
    aspectRatio: 1,
    backgroundColor: 'transparent',
    borderWidth: 0.5,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCellSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26, 115, 232, 0.15)', // Transparent blue bg
  },
  submitBtn: {
    backgroundColor: '#1A73E8', // Brand blue primary button style
    borderRadius: Spacing.borderRadiusElement,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  submitBtnDisabled: {
    backgroundColor: '#93C5FD', // Lighter brand blue when disabled
  },
  submitText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  listSection: {
    marginTop: Spacing.two,
    gap: Spacing.one,
  },
  sectionHeader: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.dark.text,
  },
  listContainer: {
    backgroundColor: Colors.dark.backgroundSelected,
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  itemIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemText: {
    flex: 1,
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.dark.text,
  },
  editInput: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderColor: '#1A73E8',
    borderRadius: Spacing.borderRadiusElement,
    paddingHorizontal: 8,
    fontSize: 14,
    fontFamily: Fonts.sans,
    color: Colors.dark.text,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.backgroundSelected,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
