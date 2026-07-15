// ─── CategoryIcons Registry ───────────────────────────────────────────────────

import React from 'react';
import {
  ShoppingBag,
  Utensils,
  Car,
  Film,
  Heart,
  TrendingUp,
  FileText,
  Tag,
  Home,
  Coffee,
  Gift,
  Phone,
  Plane,
  Briefcase,
  DollarSign,
} from 'lucide-react-native';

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
  salary: DollarSign,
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
  { key: 'salary', label: 'Salary', Icon: DollarSign },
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
