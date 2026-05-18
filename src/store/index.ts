import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Coordinates, Business, Lead, SearchFilters } from "@/types";

interface SearchState {
  // Location
  coordinates: Coordinates | null;
  address: string;
  radius: number;

  // Categories
  selectedCategories: string[];
  customCategory: string;

  // Filters
  filters: SearchFilters;

  // Results
  results: Business[];
  isSearching: boolean;
  searchError: string | null;
  hasSearched: boolean;

  // View
  viewMode: "map" | "list" | "table";

  // Selected business (for detail view)
  selectedBusiness: Business | null;

  // Actions
  setCoordinates: (coords: Coordinates | null) => void;
  setAddress: (address: string) => void;
  setRadius: (radius: number) => void;
  setSelectedCategories: (categories: string[]) => void;
  toggleCategory: (categoryId: string) => void;
  setCustomCategory: (category: string) => void;
  setFilters: (filters: Partial<SearchFilters>) => void;
  setResults: (results: Business[]) => void;
  setIsSearching: (isSearching: boolean) => void;
  setSearchError: (error: string | null) => void;
  setHasSearched: (hasSearched: boolean) => void;
  setViewMode: (mode: "map" | "list" | "table") => void;
  setSelectedBusiness: (business: Business | null) => void;
  resetSearch: () => void;
}

interface LeadsState {
  // Leads data
  leads: Lead[];
  isLoading: boolean;
  error: string | null;

  // Selected lead for detail view
  selectedLead: Lead | null;

  // Filters
  statusFilter: string | null;
  priorityFilter: string | null;
  searchQuery: string;

  // Actions
  setLeads: (leads: Lead[]) => void;
  addLead: (lead: Lead) => void;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  removeLead: (id: string) => void;
  setSelectedLead: (lead: Lead | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setStatusFilter: (status: string | null) => void;
  setPriorityFilter: (priority: string | null) => void;
  setSearchQuery: (query: string) => void;
}

interface UIState {
  // Sidebar
  sidebarCollapsed: boolean;

  // Theme
  darkMode: boolean;

  // Notifications
  notifications: {
    id: string;
    type: "success" | "error" | "info" | "warning";
    message: string;
    timestamp: Date;
  }[];

  // Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleDarkMode: () => void;
  setDarkMode: (darkMode: boolean) => void;
  addNotification: (notification: Omit<UIState["notifications"][0], "id" | "timestamp">) => void;
  removeNotification: (id: string) => void;
}

export const useSearchStore = create<SearchState>()((set) => ({
  coordinates: null,
  address: "",
  radius: 5000,
  selectedCategories: [],
  customCategory: "",
  filters: {
    sortBy: "distance",
  },
  results: [],
  isSearching: false,
  searchError: null,
  hasSearched: false,
  viewMode: "map",
  selectedBusiness: null,

  setCoordinates: (coordinates) => set({ coordinates }),
  setAddress: (address) => set({ address }),
  setRadius: (radius) => set({ radius }),
  setSelectedCategories: (selectedCategories) => set({ selectedCategories }),
  toggleCategory: (categoryId) =>
    set((state) => ({
      selectedCategories: state.selectedCategories.includes(categoryId)
        ? state.selectedCategories.filter((c) => c !== categoryId)
        : [...state.selectedCategories, categoryId],
    })),
  setCustomCategory: (customCategory) => set({ customCategory }),
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),
  setResults: (results) => set({ results }),
  setIsSearching: (isSearching) => set({ isSearching }),
  setSearchError: (searchError) => set({ searchError }),
  setHasSearched: (hasSearched) => set({ hasSearched }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedBusiness: (selectedBusiness) => set({ selectedBusiness }),
  resetSearch: () =>
    set({
      results: [],
      isSearching: false,
      searchError: null,
      hasSearched: false,
      selectedBusiness: null,
    }),
}));

export const useLeadsStore = create<LeadsState>()((set) => ({
  leads: [],
  isLoading: false,
  error: null,
  selectedLead: null,
  statusFilter: null,
  priorityFilter: null,
  searchQuery: "",

  setLeads: (leads) => set({ leads }),
  addLead: (lead) => set((state) => ({ leads: [lead, ...state.leads] })),
  updateLead: (id, updates) =>
    set((state) => ({
      leads: state.leads.map((lead) => (lead.id === id ? { ...lead, ...updates } : lead)),
      selectedLead:
        state.selectedLead?.id === id ? { ...state.selectedLead, ...updates } : state.selectedLead,
    })),
  removeLead: (id) =>
    set((state) => ({
      leads: state.leads.filter((lead) => lead.id !== id),
      selectedLead: state.selectedLead?.id === id ? null : state.selectedLead,
    })),
  setSelectedLead: (selectedLead) => set({ selectedLead }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      darkMode: false,
      notifications: [],

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setDarkMode: (darkMode) => set({ darkMode }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            ...state.notifications,
            {
              ...notification,
              id: Math.random().toString(36).substr(2, 9),
              timestamp: new Date(),
            },
          ],
        })),
      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),
    }),
    {
      name: "localleads-ui",
      partialize: (state) => ({ darkMode: state.darkMode, sidebarCollapsed: state.sidebarCollapsed }),
    }
  )
);
