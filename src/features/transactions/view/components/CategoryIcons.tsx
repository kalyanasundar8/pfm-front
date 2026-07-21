// ─── CategoryIcons Registry ───────────────────────────────────────────────────

import {
  Briefcase,
  Car,
  Coffee,
  FileText,
  Film,
  Gift,
  Heart,
  Home,
  IndianRupee,
  Phone,
  Plane,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
} from 'lucide-react-native';
import React from 'react';

export const CATEGORY_ICONS_MAP: Record<string, React.ComponentType<any>> = {
  shopping: ShoppingBag,
  food: Utensils,
  transport: Car,
  entertainment: Film,
  health: Heart,
  income: TrendingUp,
  bills: FileText,
  home: Home,
  coffee: Coffee,
  gift: Gift,
  phone: Phone,
  plane: Plane,
  work: Briefcase,
  salary: IndianRupee,
  default: Tag,
};

export const CATEGORY_ICONS_LIST = [
  { key: 'shopping', label: 'Shopping', Icon: ShoppingBag },
  { key: 'food', label: 'Food', Icon: Utensils },
  { key: 'transport', label: 'Transport', Icon: Car },
  { key: 'entertainment', label: 'Entertainment', Icon: Film },
  { key: 'health', label: 'Health', Icon: Heart },
  { key: 'income', label: 'Income', Icon: TrendingUp },
  { key: 'bills', label: 'Bills', Icon: FileText },
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'coffee', label: 'Coffee', Icon: Coffee },
  { key: 'gift', label: 'Gift', Icon: Gift },
  { key: 'phone', label: 'Recharge/Phone', Icon: Phone },
  { key: 'plane', label: 'Travel', Icon: Plane },
  { key: 'work', label: 'Work', Icon: Briefcase },
  { key: 'salary', label: 'Salary', Icon: IndianRupee },
  { key: 'default', label: 'Other', Icon: Tag },
];

interface CategoryIconProps {
  name?: string;
  size?: number;
  color?: string;
}

export function CategoryIcon({ name, size = 14, color = '#6B7280' }: CategoryIconProps) {
  const IconComponent = CATEGORY_ICONS_MAP[name || 'default'] || Tag;
  return <IconComponent size={size} color={color} />;
}
