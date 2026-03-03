// Stock Data Types
export interface Stock {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  avgVolume: number;
  floatShares: number;
  marketCap: number;
  sector?: string;
  industry?: string;
}

export interface ScannerResult extends Stock {
  gapPercent: number;
  floatM: number;
  relVolume: number;
  score: number;
  probability: number;
  strategy: string;
  signals: Signal[];
}

export interface Signal {
  type: 'bullish' | 'bearish' | 'neutral';
  label: string;
  description: string;
  strength: number; // 1-10
}

export interface DivergenceData {
  symbol: string;
  type: 'bullish' | 'bearish';
  indicator: 'rsi' | 'macd' | 'volume';
  strength: number;
  priceChange: number;
  indicatorChange: number;
  timestamp: string;
}

export interface VolumePriceData {
  symbol: string;
  priceChange: number;
  volumeSpike: number;
  breakoutLevel: number;
  confirmation: boolean;
}

export interface WatchlistItem {
  symbol: string;
  addedAt: string;
  notes?: string;
  alerts?: PriceAlert[];
}

export interface PriceAlert {
  id: string;
  type: 'above' | 'below';
  price: number;
  triggered: boolean;
}

export interface Trade {
  id: string;
  symbol: string;
  entryPrice: number;
  exitPrice?: number;
  shares: number;
  entryDate: string;
  exitDate?: string;
  strategy: string;
  notes?: string;
  status: 'open' | 'closed';
  pnl?: number;
  pnlPercent?: number;
}

export interface LearningModule {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutes
  completed: boolean;
  content: LessonContent[];
}

export interface LessonContent {
  type: 'text' | 'video' | 'interactive' | 'quiz';
  title: string;
  content: string;
  mediaUrl?: string;
}

export interface ScannerConfig {
  name: string;
  description: string;
  filters: FilterConfig[];
  sortBy: string;
  limit: number;
}

export interface FilterConfig {
  key: string;
  label: string;
  type: 'range' | 'select' | 'boolean';
  min?: number;
  max?: number;
  options?: string[];
  defaultValue: any;
}

export type ScannerType = 'gappers' | 'divergence' | 'volume-price' | 'breakout' | 'custom';

export interface ChartLayout {
  id: string;
  name: string;
  widgets: ChartWidget[];
}

export interface ChartWidget {
  id: string;
  type: 'tradingview' | 'indicator' | 'data';
  symbol: string;
  interval: string;
  indicators: string[];
  position: { x: number; y: number; w: number; h: number };
}
