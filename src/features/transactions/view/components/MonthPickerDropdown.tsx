// ─── MonthPickerDropdown ──────────────────────────────────────────────────────
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const MONTHS = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December',
];

interface MonthPickerDropdownProps {
  selectedPeriod: { month: number; year: number };
  onSelect: (period: { month: number; year: number }) => void;
  label: string;
}

export function MonthPickerDropdown({
  selectedPeriod,
  onSelect,
  label,
}: MonthPickerDropdownProps) {
  const [visible, setVisible] = useState(false);
  const [tempYear, setTempYear] = useState(selectedPeriod.year);

  const handleOpen = () => {
    setTempYear(selectedPeriod.year);
    setVisible(true);
  };

  const handleSelectMonth = (monthIndex: number) => {
    onSelect({ month: monthIndex, year: tempYear });
    setVisible(false);
  };

  return (
    <>
      <TouchableOpacity style={styles.pill} onPress={handleOpen} activeOpacity={0.75}>
        {/* <Text style={styles.pillText}>{label}</Text>
        <ChevronDown size={14} color={Colors.dark.text} /> */}
        <Calendar size={16} color={Colors.dark.text} />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setVisible(false)}
        >
          <View style={styles.pickerCard} onStartShouldSetResponder={() => true}>
            {/* Year row */}
            <View style={styles.yearRow}>
              <TouchableOpacity
                onPress={() => setTempYear(y => y - 1)}
                style={styles.yearBtn}
              >
                <ChevronLeft size={18} color={Colors.dark.text} />
              </TouchableOpacity>
              <Text style={styles.yearText}>{tempYear}</Text>
              <TouchableOpacity
                onPress={() => setTempYear(y => y + 1)}
                style={styles.yearBtn}
              >
                <ChevronRight size={18} color={Colors.dark.text} />
              </TouchableOpacity>
            </View>

            {/* Month grid */}
            <View style={styles.monthGrid}>
              {MONTHS.map((month, index) => {
                const isSelected =
                  index === selectedPeriod.month && tempYear === selectedPeriod.year;
                return (
                  <TouchableOpacity
                    key={month}
                    style={[styles.monthCell, isSelected && styles.monthCellSelected]}
                    onPress={() => handleSelectMonth(index)}
                  >
                    <Text
                      style={[
                        styles.monthText,
                        isSelected && styles.monthTextSelected,
                      ]}
                    >
                      {month.slice(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    // flexDirection: 'row',
    // alignItems: 'center',
    // gap: 4,                          // tight gap to keep pill compact
    // paddingHorizontal: 10,           // user spec: 10px left/right
    // paddingVertical: 6,              // user spec: 6px top/bottom
    // borderRadius: 5,
    // borderWidth: 1,
    // borderColor: '#D1D5DB',
    // backgroundColor: '#FFFFFF',
  },
  pillText: {
    textTransform: 'uppercase',
    fontFamily: Fonts.sansSemiBold,
    fontSize: 10,                    // user spec: 10px
    color: Colors.dark.text,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 80,
    padding: Spacing.two,     // 16
  },
  pickerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,               // design spec
    padding: Spacing.two,          // 16
    width: "100%",                    // 33×8
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 0,
  },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,     // 8
  },
  yearBtn: {
    padding: 8,                    // 1×8
  },
  yearText: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,                        // 1×8
  },
  monthCell: {
    width: '30%',
    paddingVertical: 8,            // 1×8
    borderRadius: 5,               // design spec
    alignItems: 'center',
    marginBottom: 0,
  },
  monthCellSelected: {
    backgroundColor: Colors.dark.green,
  },
  monthText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.dark.text,
  },
  monthTextSelected: {
    color: '#FFFFFF',
    fontFamily: Fonts.sansBold,
  },
});
