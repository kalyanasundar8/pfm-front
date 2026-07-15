// ─── DateTimePickerModal (Custom Notion-Style Calendar & Time Picker) ──────────

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { ChevronLeft, ChevronRight, X, Clock } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '@/constants/theme';

interface DateTimePickerModalProps {
  visible: boolean;
  onClose: () => void;
  value: string; // format "YYYY-MM-DD HH:MM"
  onSelect: (v: string) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DateTimePickerModal({
  visible,
  onClose,
  value,
  onSelect,
}: DateTimePickerModalProps) {
  // Parse initial state from string
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);

  // Month navigation state
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (value) {
      // Parse "YYYY-MM-DD HH:MM"
      const parts = value.trim().split(' ');
      if (parts.length === 2) {
        const dateParts = parts[0].split('-');
        const timeParts = parts[1].split(':');
        if (dateParts.length === 3 && timeParts.length === 2) {
          const y = parseInt(dateParts[0], 10);
          const m = parseInt(dateParts[1], 10) - 1;
          const d = parseInt(dateParts[2], 10);
          const hr = parseInt(timeParts[0], 10);
          const min = parseInt(timeParts[1], 10);

          if (!isNaN(y) && !isNaN(m) && !isNaN(d) && !isNaN(hr) && !isNaN(min)) {
            setSelectedDate(new Date(y, m, d));
            setCurrentMonth(m);
            setCurrentYear(y);
            setHour(hr);
            setMinute(min);
          }
        }
      }
    }
  }, [value, visible]);

  // Calendar Helpers
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    setSelectedDate(new Date(currentYear, currentMonth, day));
  };

  const handleApply = () => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const yStr = selectedDate.getFullYear();
    const mStr = pad(selectedDate.getMonth() + 1);
    const dStr = pad(selectedDate.getDate());
    const hrStr = pad(hour);
    const minStr = pad(minute);

    const formatted = `${yStr}-${mStr}-${dStr} ${hrStr}:${minStr}`;
    onSelect(formatted);
    onClose();
  };

  // Generate Calendar Grid items
  const gridItems: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    gridItems.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    gridItems.push(i);
  }

  // Row divisions
  const rows: (number | null)[][] = [];
  let curRow: (number | null)[] = [];
  gridItems.forEach((item, index) => {
    curRow.push(item);
    if (curRow.length === 7 || index === gridItems.length - 1) {
      // Pad last row
      while (curRow.length < 7) {
        curRow.push(null);
      }
      rows.push(curRow);
      curRow = [];
    }
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Pick Date & Time</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={Colors.dark.text} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
            {/* 1. Calendar Month/Year Navigator */}
            <View style={styles.calendarNav}>
              <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
                <ChevronLeft size={18} color="#4B5563" />
              </TouchableOpacity>
              <Text style={styles.calendarNavLabel}>
                {MONTH_NAMES[currentMonth]} {currentYear}
              </Text>
              <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
                <ChevronRight size={18} color="#4B5563" />
              </TouchableOpacity>
            </View>

            {/* Calendar Days Headers */}
            <View style={styles.weekHeaderRow}>
              {WEEK_DAYS.map((day) => (
                <Text key={day} style={styles.weekDayLabel}>
                  {day}
                </Text>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.gridContainer}>
              {rows.map((row, rIdx) => (
                <View key={rIdx} style={styles.gridRow}>
                  {row.map((day, dIdx) => {
                    if (day === null) {
                      return <View key={dIdx} style={styles.dayCellEmpty} />;
                    }
                    const isSelected =
                      selectedDate.getDate() === day &&
                      selectedDate.getMonth() === currentMonth &&
                      selectedDate.getFullYear() === currentYear;

                    return (
                      <TouchableOpacity
                        key={dIdx}
                        style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                        onPress={() => handleSelectDay(day)}
                      >
                        <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                          {day}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>

            {/* 2. Timer Selector */}
            <View style={styles.timerSection}>
              <View style={styles.timerHeader}>
                <Clock size={16} color="#6B7280" />
                <Text style={styles.timerLabel}>Set Time</Text>
              </View>

              <View style={styles.timerControls}>
                {/* Hour */}
                <View style={styles.timerCol}>
                  <Text style={styles.timerColLabel}>Hour</Text>
                  <View style={styles.spinnerRow}>
                    <TouchableOpacity
                      onPress={() => setHour((h) => (h === 0 ? 23 : h - 1))}
                      style={styles.spinnerBtn}
                    >
                      <Text style={styles.spinnerBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.timeValueText}>{String(hour).padStart(2, '0')}</Text>
                    <TouchableOpacity
                      onPress={() => setHour((h) => (h === 23 ? 0 : h + 1))}
                      style={styles.spinnerBtn}
                    >
                      <Text style={styles.spinnerBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.timerColon}>:</Text>

                {/* Minute */}
                <View style={styles.timerCol}>
                  <Text style={styles.timerColLabel}>Minute</Text>
                  <View style={styles.spinnerRow}>
                    <TouchableOpacity
                      onPress={() => setMinute((m) => (m === 0 ? 59 : m - 1))}
                      style={styles.spinnerBtn}
                    >
                      <Text style={styles.spinnerBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.timeValueText}>{String(minute).padStart(2, '0')}</Text>
                    <TouchableOpacity
                      onPress={() => setMinute((m) => (m === 59 ? 0 : m + 1))}
                      style={styles.spinnerBtn}
                    >
                      <Text style={styles.spinnerBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>

            {/* Bottom Actions */}
            <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyText}>Apply Date & Time</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.three,
  },
  sheet: {
    width: '90%',
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 5,                // design spec: 5px
    maxHeight: '85%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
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
  title: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.text,
  },
  form: {
    padding: Spacing.two,
    gap: Spacing.two,
  },
  calendarNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 5,                // design spec: 5px
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarNavLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.dark.text,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  weekDayLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  gridContainer: {
    gap: 4,
    marginBottom: 16,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayCellEmpty: {
    flex: 1,
    aspectRatio: 1,
  },
  dayCellSelected: {
    backgroundColor: '#1A73E8',     // Brand blue for selection
    borderColor: '#1A73E8',
  },
  dayText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.dark.text,
  },
  dayTextSelected: {
    color: '#FFFFFF',
    fontFamily: Fonts.sansBold,
  },
  timerSection: {
    backgroundColor: Colors.dark.backgroundSelected,
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    gap: 8,
    marginBottom: 16,
  },
  timerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.dark.text,
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  timerCol: {
    alignItems: 'center',
    gap: 4,
  },
  timerColLabel: {
    fontFamily: Fonts.sans,
    fontSize: 9,
    color: Colors.dark.textSecondary,
  },
  spinnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 5,                // design spec: 5px
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  spinnerBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinnerBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  timeValueText: {
    fontFamily: Fonts.numbers,
    fontSize: 14,
    width: 32,
    textAlign: 'center',
    color: Colors.dark.text,
  },
  timerColon: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: Colors.dark.textSecondary,
    marginTop: 12,
  },
  applyBtn: {
    backgroundColor: '#1A73E8',     // Brand blue primary button style
    borderRadius: 5,                // design spec: 5px
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  applyText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
