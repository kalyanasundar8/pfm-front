// ─── FilterModal (Aligned with Application Form Design System) ─────────────────────

import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Filter, X, Calendar, IndianRupee } from 'lucide-react-native';
import { AnimatedModal } from '@/components/ui/animated-modal';
import { Colors, Fonts, Spacing } from '@/constants/theme';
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
            <Filter size={18} color="#111827" />
            <Text style={styles.title}>Filter Transactions</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={onClearAll} style={styles.clearBtn} activeOpacity={0.7}>
              <Text style={styles.clearBtnText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 1. Date Range Filter */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Date Range (YYYY-MM-DD)</Text>
            <View style={styles.row}>
              <View style={styles.inputCol}>
                <TextInput
                  style={styles.input}
                  placeholder="Start Date (YYYY-MM-DD)"
                  placeholderTextColor="#9CA3AF"
                  value={startDate}
                  onChangeText={setStartDate}
                />
              </View>
              <View style={styles.inputCol}>
                <TextInput
                  style={styles.input}
                  placeholder="End Date (YYYY-MM-DD)"
                  placeholderTextColor="#9CA3AF"
                  value={endDate}
                  onChangeText={setEndDate}
                />
              </View>
            </View>
          </View>

          {/* 2. Amount Range Filter */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Amount Range (₹)</Text>
            <View style={styles.row}>
              <View style={styles.inputCol}>
                <TextInput
                  style={styles.input}
                  placeholder="Min Amount (e.g. 500)"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={minAmount}
                  onChangeText={setMinAmount}
                />
              </View>
              <View style={styles.inputCol}>
                <TextInput
                  style={styles.input}
                  placeholder="Max Amount (e.g. 5000)"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={maxAmount}
                  onChangeText={setMaxAmount}
                />
              </View>
            </View>
          </View>

          {/* 3. Category Filter */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.chipsContainer}>
              {categories.map((cat) => {
                const isSelected = selectedFilterCategoryId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => setSelectedFilterCategoryId(isSelected ? '' : cat.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Sticky footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.applyText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    maxHeight: '80%',
    width: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 0,
    shadowOpacity: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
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
    color: '#111827',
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
    fontSize: 13,
    color: '#EA4335',
  },
  closeBtn: {
    padding: 4,
  },
  scroll: {
    flexShrink: 1,
  },
  form: {
    padding: 16,
    gap: 18,
    paddingBottom: 24,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: '#111827',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  inputCol: {
    flex: 1,
  },
  input: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    fontSize: 14,
    fontFamily: Fonts.sans,
    color: '#111827',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: '#F9F9FB',
    padding: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: '#1A73E8',
    backgroundColor: '#EBF3FE',
  },
  chipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: '#4B5563',
  },
  chipTextSelected: {
    color: '#1A73E8',
    fontFamily: Fonts.sansBold,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  applyBtn: {
    height: 48,
    backgroundColor: '#1A73E8',
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
