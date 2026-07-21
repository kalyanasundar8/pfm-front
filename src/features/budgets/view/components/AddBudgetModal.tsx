// ─── AddBudgetModal ───────────────────────────────────────────────────────────

import { AnimatedModal } from '@/components/ui/animated-modal';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import type { Category } from '@/features/transactions/model/transaction.model';
import { CategoryIcon } from '@/features/transactions/view/components/CategoryIcons';
import { Check, X } from 'lucide-react-native';
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface AddBudgetModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: () => void;
  categories: Category[];
  selectedCategoryId: string;
  setSelectedCategoryId: (v: string) => void;
  limitAmount: string;
  setLimitAmount: (v: string) => void;
  submitting: boolean;
  isEdit?: boolean;
  lockCategory?: boolean;
}

export function AddBudgetModal({
  visible,
  onClose,
  onSubmit,
  categories,
  selectedCategoryId,
  setSelectedCategoryId,
  limitAmount,
  setLimitAmount,
  submitting,
  isEdit = false,
  lockCategory = false,
}: AddBudgetModalProps) {
  return (
    <AnimatedModal visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{isEdit ? 'Edit Budget Limit' : 'Set Budget Limit'}</Text>
          <TouchableOpacity onPress={onClose}>
            <X size={20} color={Colors.dark.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Category selection */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Select Category</Text>
            <View style={styles.chips}>
              {categories.map((cat) => {
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => !lockCategory && setSelectedCategoryId(cat.id)}
                    disabled={lockCategory}
                    activeOpacity={lockCategory ? 1 : 0.8}
                  >
                    <CategoryIcon name={cat.icon} size={14} color={isSelected ? '#1A73E8' : '#6B7280'} />
                    <Text style={styles.chipText}>{cat.name}</Text>
                    {isSelected && <Check size={14} color="#1A73E8" />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Limit input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Budget Limit (INR)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 5000"
              placeholderTextColor={Colors.dark.textSecondary}
              keyboardType="numeric"
              value={limitAmount}
              onChangeText={setLimitAmount}
            />
          </View>
        </ScrollView>

        {/* Sticky footer — always visible per Android guidelines */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={onSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>{isEdit ? 'Update Budget Limit' : 'Save Budget Limit'}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: Colors.dark.backgroundElement,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
    width: '100%',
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
    paddingBottom: Spacing.two,
  },
  scroll: {
    flexShrink: 1,
  },
  footer: {
    padding: Spacing.two,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: Colors.dark.backgroundElement,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 5,              // design spec: 5px
    paddingHorizontal: Spacing.two, // 16
    height: 48,
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,           // dropdown dropdown height spec
    paddingHorizontal: 10,        // dropdown dropdown height spec
    borderRadius: 5,              // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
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
    borderRadius: 5,              // design spec: 5px
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  submitText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
