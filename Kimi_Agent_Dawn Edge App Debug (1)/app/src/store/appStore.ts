import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WatchlistItem, Trade, ScannerType, ChartLayout } from '@/types';

interface AppState {
  // API Key
  apiKey: string;
  setApiKey: (key: string) => void;
  
  // Navigation
  currentView: 'dashboard' | 'scanner' | 'watchlist' | 'charts' | 'learn' | 'portfolio';
  setCurrentView: (view: AppState['currentView']) => void;
  
  // Scanner
  activeScanner: ScannerType;
  setActiveScanner: (scanner: ScannerType) => void;
  scannerFilters: Record<string, any>;
  setScannerFilter: (key: string, value: any) => void;
  
  // Watchlist
  watchlist: WatchlistItem[];
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  updateWatchlistNotes: (symbol: string, notes: string) => void;
  
  // Portfolio / Paper Trading
  trades: Trade[];
  addTrade: (trade: Omit<Trade, 'id'>) => void;
  closeTrade: (id: string, exitPrice: number) => void;
  deleteTrade: (id: string) => void;
  
  // Charts
  chartLayouts: ChartLayout[];
  activeLayout: string;
  setActiveLayout: (id: string) => void;
  addChartWidget: (layoutId: string, widget: any) => void;
  removeChartWidget: (layoutId: string, widgetId: string) => void;
  
  // Learning
  learningProgress: Record<string, boolean>;
  markLessonComplete: (moduleId: string) => void;
  
  // UI State
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  
  // Selected Stock
  selectedStock: string | null;
  setSelectedStock: (symbol: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // API Key
      apiKey: '',
      setApiKey: (key) => set({ apiKey: key }),
      
      // Navigation
      currentView: 'dashboard',
      setCurrentView: (view) => set({ currentView: view }),
      
      // Scanner
      activeScanner: 'gappers',
      setActiveScanner: (scanner) => set({ activeScanner: scanner }),
      scannerFilters: {
        minPrice: 2,
        maxPrice: 50,
        minGap: 5,
        maxFloat: 20,
        minVolume: 100000,
        minRelVolume: 2,
      },
      setScannerFilter: (key, value) => 
        set((state) => ({ 
          scannerFilters: { ...state.scannerFilters, [key]: value } 
        })),
      
      // Watchlist
      watchlist: [],
      addToWatchlist: (symbol) => {
        const exists = get().watchlist.find((w) => w.symbol === symbol);
        if (!exists) {
          set((state) => ({
            watchlist: [
              ...state.watchlist,
              { symbol, addedAt: new Date().toISOString() },
            ],
          }));
        }
      },
      removeFromWatchlist: (symbol) =>
        set((state) => ({
          watchlist: state.watchlist.filter((w) => w.symbol !== symbol),
        })),
      updateWatchlistNotes: (symbol, notes) =>
        set((state) => ({
          watchlist: state.watchlist.map((w) =>
            w.symbol === symbol ? { ...w, notes } : w
          ),
        })),
      
      // Portfolio
      trades: [],
      addTrade: (trade) =>
        set((state) => ({
          trades: [
            ...state.trades,
            { ...trade, id: crypto.randomUUID() },
          ],
        })),
      closeTrade: (id, exitPrice) =>
        set((state) => ({
          trades: state.trades.map((t) => {
            if (t.id === id) {
              const pnl = (exitPrice - t.entryPrice) * t.shares;
              const pnlPercent = ((exitPrice - t.entryPrice) / t.entryPrice) * 100;
              return {
                ...t,
                exitPrice,
                exitDate: new Date().toISOString(),
                status: 'closed' as const,
                pnl,
                pnlPercent,
              };
            }
            return t;
          }),
        })),
      deleteTrade: (id) =>
        set((state) => ({
          trades: state.trades.filter((t) => t.id !== id),
        })),
      
      // Charts
      chartLayouts: [
        {
          id: 'default',
          name: 'Default 2x2',
          widgets: [],
        },
      ],
      activeLayout: 'default',
      setActiveLayout: (id) => set({ activeLayout: id }),
      addChartWidget: (layoutId, widget) =>
        set((state) => ({
          chartLayouts: state.chartLayouts.map((l) =>
            l.id === layoutId
              ? { ...l, widgets: [...l.widgets, widget] }
              : l
          ),
        })),
      removeChartWidget: (layoutId, widgetId) =>
        set((state) => ({
          chartLayouts: state.chartLayouts.map((l) =>
            l.id === layoutId
              ? { ...l, widgets: l.widgets.filter((w) => w.id !== widgetId) }
              : l
          ),
        })),
      
      // Learning
      learningProgress: {},
      markLessonComplete: (moduleId) =>
        set((state) => ({
          learningProgress: { ...state.learningProgress, [moduleId]: true },
        })),
      
      // UI
      sidebarOpen: true,
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      theme: 'dark',
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      
      // Selected Stock
      selectedStock: null,
      setSelectedStock: (symbol) => set({ selectedStock: symbol }),
    }),
    {
      name: 'dawn-edge-storage',
      partialize: (state) => ({
        apiKey: state.apiKey,
        watchlist: state.watchlist,
        trades: state.trades,
        learningProgress: state.learningProgress,
        chartLayouts: state.chartLayouts,
        theme: state.theme,
      }),
    }
  )
);
