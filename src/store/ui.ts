// ─── UI Store ──────────────────────────────────────────────────────────────────
// Manages global UI elements like the left hamburger sidebar drawer.

import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchVisible: boolean;
  setSearchVisible: (open: boolean) => void;
  // Filter modal stays as bottom sheet (filter overlay, not a creation form)
  filterModalVisible: boolean;
  setFilterModalVisible: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  searchVisible: false,
  setSearchVisible: (open) => set({ searchVisible: open }),
  filterModalVisible: false,
  setFilterModalVisible: (open) => set({ filterModalVisible: open }),
}));
