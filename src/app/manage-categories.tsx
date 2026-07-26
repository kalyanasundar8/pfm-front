// ─── Manage Categories Page ───────────────────────────────────────────────────
// Full-screen Expo Router page replacing the AddCategoryModal bottom sheet.
// Allows creating new categories and editing/deleting existing custom ones.

import { Colors, Fonts, Spacing } from '@/constants/theme';
import {
  getCategoryIconMap,
  getFallbackIconName,
  saveCategoryIcon,
} from '@/features/transactions/model/transaction.model';
import { transactionRepository } from '@/features/transactions/model/transaction.repository';
import {
  CATEGORY_ICONS_LIST,
  CategoryIcon,
} from '@/features/transactions/view/components/CategoryIcons';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Edit2, Trash2, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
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

interface CategoryItem {
  id: string;
  name: string;
  icon: string;
  is_default?: boolean;
}

export default function ManageCategoriesPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [name, setName] = useState('');
  const [selectedIconKey, setSelectedIconKey] = useState('default');
  const [submitting, setSubmitting] = useState(false);

  // Inline editing
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const fetchCategories = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [cats, iconMap] = await Promise.all([
        transactionRepository.fetchCategories(),
        getCategoryIconMap(),
      ]);
      const mapped = cats.map(cat => ({
        ...cat,
        icon: iconMap[cat.id] || getFallbackIconName(cat.name),
      }));
      setCategories(mapped);
    } catch (err) {
      console.error('[ManageCategoriesPage] fetchCategories error', err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const newCat = await transactionRepository.createCategory(name.trim());
      await saveCategoryIcon(newCat.id, selectedIconKey);
      await fetchCategories();
      setName('');
      setSelectedIconKey('default');
      Alert.alert('Success', `Category "${name.trim()}" created successfully.`);
    } catch (err: any) {
      console.error('[ManageCategoriesPage] createCategory error', err);
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Creation Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    } finally {
      setSubmitting(false);
    }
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
    try {
      await transactionRepository.updateCategory(id, editingName.trim());
      await fetchCategories();
      setEditingCategoryId(null);
      setEditingName('');
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Error occurred';
      Alert.alert('Update Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
    }
  };

  const confirmDelete = (id: string, catName: string) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${catName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await transactionRepository.deleteCategory(id);
              await fetchCategories();
            } catch (err: any) {
              const errMsg = err.response?.data?.message || 'Error occurred';
              Alert.alert('Delete Failed', typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
            }
          },
        },
      ]
    );
  };

  const selectedIconItem = CATEGORY_ICONS_LIST.find(i => i.key === selectedIconKey);
  const customCategories = categories.filter(c => !c.is_default);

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
          <Text style={styles.headerTitle}>Manage Categories</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
        >
        {/* Category Name Input */}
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
            <Text style={styles.label}>Select Icon</Text>
            <Text style={styles.selectedIconText}>
              Active: <Text style={styles.activeIconName}>{selectedIconItem?.label ?? 'None'}</Text>
            </Text>
          </View>
          <View style={styles.iconGrid}>
            {CATEGORY_ICONS_LIST.map((item) => {
              const isSelected = selectedIconKey === item.key;
              const Icon = item.Icon;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.iconCell, isSelected && styles.iconCellSelected]}
                  onPress={() => setSelectedIconKey(item.key)}
                  activeOpacity={0.7}
                >
                  <Icon size={22} color={isSelected ? '#1A73E8' : '#4B5563'} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={[styles.createBtn, !name.trim() && styles.createBtnDisabled]}
          onPress={handleCreate}
          disabled={!name.trim() || submitting}
          activeOpacity={0.85}
        >
          <Text style={styles.createBtnText}>
            {submitting ? 'Creating...' : 'Create Category'}
          </Text>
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
                    {/* Icon */}
                    <View style={styles.itemIconWrapper}>
                      <CategoryIcon name={item.icon} size={18} color="#1A73E8" />
                    </View>

                    {/* Name or Edit Input */}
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

                    {/* Action Buttons */}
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

        <View style={{ height: Spacing.five }} />
      </ScrollView>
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
    paddingBottom: Spacing.four,
  },
  fieldGroup: {
    gap: Spacing.one,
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
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  iconCell: {
    width: '20%',
    height: 52,
    backgroundColor: 'transparent',
    borderWidth: 0.5,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCellSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.15)',
  },
  createBtn: {
    backgroundColor: '#1A73E8',
    borderRadius: 5,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  createBtnDisabled: {
    backgroundColor: '#93C5FD',
  },
  createBtnText: {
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
    borderRadius: 5,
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
    borderRadius: 5,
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
    gap: 10,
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
