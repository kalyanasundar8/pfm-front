// ─── FilterModal (Notion-Styled Advanced Search Filters) ─────────────────────

import { AnimatedModal } from '@/components/ui/animated-modal';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Filter, X } from 'lucide-react-native';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Category } from '../../model/transaction.model';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  categories: Category[];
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
  onClearAll: () => void;
}

export function FilterModal({
  visible,
  onClose,
  categories,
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
  onClearAll,
}: FilterModalProps) {
  return (
    <AnimatedModal visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <Filter size={18} color={Colors.dark.text} />
            <Text style={styles.title}>Filter Transactions</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={onClearAll} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={Colors.dark.text} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.form} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {/* 1. Date Range Filter */}
          <Text style={styles.sectionLabel}>Date Range (YYYY-MM-DD)</Text>
          <View style={styles.row}>
            <View style={styles.inputCol}>
              <Text style={styles.inputLabel}>Start Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.dark.textSecondary}
                value={startDate}
                onChangeText={setStartDate}
              />
            </View>
            <View style={styles.inputCol}>
              <Text style={styles.inputLabel}>End Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.dark.textSecondary}
                value={endDate}
                onChangeText={setEndDate}
              />
            </View>
          </View>

          {/* 2. Amount Range Filter */}
          <Text style={styles.sectionLabel}>Amount Range (INR)</Text>
          <View style={styles.row}>
            <View style={styles.inputCol}>
              <Text style={styles.inputLabel}>Min Amount</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 500"
                placeholderTextColor={Colors.dark.textSecondary}
                keyboardType="numeric"
                value={minAmount}
                onChangeText={setMinAmount}
              />
            </View>
            <View style={styles.inputCol}>
              <Text style={styles.inputLabel}>Max Amount</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 1000"
                placeholderTextColor={Colors.dark.textSecondary}
                keyboardType="numeric"
                value={maxAmount}
                onChangeText={setMaxAmount}
              />
            </View>
          </View>

          {/* 3. Category Filter */}
          <Text style={styles.sectionLabel}>Category</Text>
          <View style={styles.categoryGrid}>
            {categories.map((cat) => {
              const isSelected = selectedFilterCategoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
                  onPress={() => setSelectedFilterCategoryId(isSelected ? '' : cat.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Sticky footer — always visible per Android guidelines */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyBtn} onPress={onClose}>
            <Text style={styles.applyText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: Colors.dark.backgroundElement,
    borderTopLeftRadius: 16,        // Material Design bottom sheet
    borderTopRightRadius: 16,
    maxHeight: '75%',
    width: '100%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clearBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: '#EA4335',
  },
  closeBtn: {
    padding: 2,
  },
  form: {
    padding: Spacing.two,
    gap: Spacing.two,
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
  sectionLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: Colors.dark.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  inputCol: {
    flex: 1,
    gap: 4,
  },
  inputLabel: {
    fontFamily: Fonts.sans,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 5,                // design spec: 5px
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: Colors.dark.text,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  categoryChipSelected: {
    borderColor: '#1A73E8',
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  categoryChipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  categoryChipTextSelected: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  applyBtn: {
    backgroundColor: '#1A73E8',     // Brand blue primary style
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
