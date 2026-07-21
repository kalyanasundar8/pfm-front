// ─── UI Store ──────────────────────────────────────────────────────────────────
// Manages global UI elements like the left hamburger sidebar drawer.

import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchVisible: boolean;
  setSearchVisible: (open: boolean) => void;
  addTransactionModalVisible: boolean;
  setAddTransactionModalVisible: (open: boolean) => void;
  addAccountModalVisible: boolean;
  setAddAccountModalVisible: (open: boolean) => void;
  addCategoryModalVisible: boolean;
  setAddCategoryModalVisible: (open: boolean) => void;
  filterModalVisible: boolean;
  setFilterModalVisible: (open: boolean) => void;
  addBudgetModalVisible: boolean;
  setAddBudgetModalVisible: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  searchVisible: false,
  setSearchVisible: (open) => set({ searchVisible: open }),
  addTransactionModalVisible: false,
  setAddTransactionModalVisible: (open) =>
    set({ addTransactionModalVisible: open }),
  addAccountModalVisible: false,
  setAddAccountModalVisible: (open) => set({ addAccountModalVisible: open }),
  addCategoryModalVisible: false,
  setAddCategoryModalVisible: (open) => set({ addCategoryModalVisible: open }),
  filterModalVisible: false,
  setFilterModalVisible: (open) => set({ filterModalVisible: open }),
  addBudgetModalVisible: false,
  setAddBudgetModalVisible: (open) => set({ addBudgetModalVisible: open }),
}));
