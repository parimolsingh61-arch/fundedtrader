import { create } from "zustand";

interface UIStore {
  sidebarOpen: boolean;
  orderModalOpen: boolean;
  activeTab: string;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setOrderModalOpen: (open: boolean) => void;
  setActiveTab: (tab: string) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: false,
  orderModalOpen: false,
  activeTab: "positions",
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setOrderModalOpen: (open) => set({ orderModalOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
