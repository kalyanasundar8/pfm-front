// ─── SearchBar ────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onFilterPress?: () => void;
}

export function SearchBar({ value, onChangeText, onFilterPress }: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.row}>
      <View style={[styles.inputWrapper, focused && { borderColor: '#1A73E8' }]}>
        <Search size={15} color={Colors.dark.textSecondary} style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Search Transactions"
          placeholderTextColor={Colors.dark.textSecondary}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
      <TouchableOpacity style={styles.filterBtn} onPress={onFilterPress} activeOpacity={0.8}>
        <SlidersHorizontal size={17} color={Colors.dark.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,                     // search and filter gap should be 8px
    paddingTop: 24,             // top should be 24px
    paddingBottom: 32,          // bottom should be 32px
    paddingHorizontal: 16,      // align with the BalanceCard padding
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 5,            // design spec
    paddingHorizontal: 16,      // 2×8
    height: 40,                 // 5×8
  },
  icon: {
    marginRight: 8,             // 1×8
  },
  input: {
    flex: 1,
    color: Colors.dark.text,
    fontFamily: Fonts.sans,
    fontSize: 10,               // placeholder text should be 10px
  },
  filterBtn: {
    width: 40,                  // 5×8
    height: 40,                 // 5×8
    backgroundColor: '#FFFFFF',
    borderRadius: 5,            // design spec
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
});
