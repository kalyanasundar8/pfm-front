// ─── AddCategoryModal ─────────────────────────────────────────────────────────

import { AnimatedModal } from '@/components/ui/animated-modal';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CATEGORY_ICONS_LIST } from './CategoryIcons';

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (name: string, iconKey: string) => void;
}

export function AddCategoryModal({
  visible,
  onClose,
  onSubmit,
}: AddCategoryModalProps) {
  const [name, setName] = useState('');
  const [selectedIconKey, setSelectedIconKey] = useState('default');

  const handlePressSubmit = () => {
    if (!name.trim()) return;
    onSubmit(name.trim(), selectedIconKey);
    setName('');
    setSelectedIconKey('default');
  };

  return (
    <AnimatedModal visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Create Category</Text>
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
            <Text style={styles.label}>Select Category Icon</Text>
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
                    activeOpacity={0.8}
                  >
                    <Icon size={20} color={isSelected ? '#1A73E8' : '#4B5563'} />
                    <Text
                      style={[
                        styles.iconCellText,
                        isSelected && styles.iconCellTextSelected,
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handlePressSubmit}
            disabled={!name.trim()}
          >
            <Text style={styles.submitText}>Create Category</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.dark.backgroundElement,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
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
    gap: Spacing.two,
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
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.borderRadiusElement,
    paddingHorizontal: Spacing.two,
    height: 44,
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontSize: 14,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: Colors.dark.backgroundSelected,
    padding: 8,
    borderRadius: Spacing.borderRadiusCard,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconCell: {
    width: '30%',
    aspectRatio: 1.15,
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
    gap: 4,
  },
  iconCellSelected: {
    borderColor: Colors.dark.blue,
    backgroundColor: 'rgba(26,115,232,0.06)',
  },
  iconCellText: {
    fontFamily: Fonts.sans,
    fontSize: 9,
    color: Colors.dark.textSecondary,
  },
  iconCellTextSelected: {
    color: Colors.dark.blue,
    fontFamily: Fonts.sansBold,
  },
  submitBtn: {
    backgroundColor: Colors.dark.text,
    borderRadius: Spacing.borderRadiusElement,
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
