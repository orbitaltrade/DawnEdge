import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const FMP_BASE_URL = 'https://financialmodelingprep.com/stable';
const API_KEY = import.meta.env.VITE_FMP_API_KEY || '';

const fmpClient = axios.create({
  baseURL: FMP_BASE_URL,
  timeout: 15000,
});

// Get all stock floats
export const useAllFloats = () => {
  return useQuery({
    queryKey: ['floats'],
    queryFn: async () => {
      const allFloats: any[] = [];
      let page = 0;
      
      while (page < 10) { // Limit to 10k stocks
        const response = await fmpClient.get(`/shares-float-all?page=${page}&limit=1000&apikey=${API_KEY}`);
        if (!response.data || response.data.length === 0) break;
        allFloats.push(...response.data);
        page++;
      }
      
      return allFloats.filter((item: any) => item.floatShares > 0);
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    enabled: !!API_KEY,
  });
};

// Get batch quotes for premarket
export const useBatchPremarket = (symbols: string[]) => {
  return useQuery({
    queryKey: ['premarket', symbols],
    queryFn: async () => {
      if (symbols.length === 0) return [];
      
      const chunks = [];
      for (let i = 0; i < symbols.length; i += 80) {
        chunks.push(symbols.slice(i, i + 80));
      }
      
      const allQuotes: any[] = [];
      for (const chunk of chunks) {
        const response = await fmpClient.get(
          `/batch-aftermarket-quote?symbols=${chunk.join(',')}&apikey=${API_KEY}`
        );
        if (Array.isArray(response.data)) {
          allQuotes.push(...response.data);
        }
      }
      
      return allQuotes;
    },
    enabled: symbols.length > 0 && !!API_KEY,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Get batch regular quotes
export const useBatchQuotes = (symbols: string[]) => {
  return useQuery({
    queryKey: ['quotes', symbols],
    queryFn: async () => {
      if (symbols.length === 0) return [];
      
      const chunks = [];
      for (let i = 0; i < symbols.length; i += 80) {
        chunks.push(symbols.slice(i, i + 80));
      }
      
      const allQuotes: any[] = [];
      for (const chunk of chunks) {
        const response = await fmpClient.get(
          `/batch-quote-short?symbols=${chunk.join(',')}&apikey=${API_KEY}`
        );
        if (Array.isArray(response.data)) {
          allQuotes.push(...response.data);
        }
      }
      
      return allQuotes;
    },
    enabled: symbols.length > 0 && !!API_KEY,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

// Get historical prices for divergence detection
export const useHistoricalPrices = (symbol: string, period: number = 30) => {
  return useQuery({
    queryKey: ['history', symbol, period],
    queryFn: async () => {
      const response = await fmpClient.get(
        `/historical-price-eod/full?symbol=${symbol}&apikey=${API_KEY}`
      );
      return response.data?.slice(0, period) || [];
    },
    enabled: !!symbol && !!API_KEY,
    staleTime: 5 * 60 * 1000,
  });
};

// Get technical indicators
export const useTechnicalIndicators = (symbol: string) => {
  return useQuery({
    queryKey: ['indicators', symbol],
    queryFn: async () => {
      const [rsi, macd, sma] = await Promise.all([
        fmpClient.get(`/technical-indicator/rsi?symbol=${symbol}&period=14&apikey=${API_KEY}`),
        fmpClient.get(`/technical-indicator/macd?symbol=${symbol}&apikey=${API_KEY}`),
        fmpClient.get(`/technical-indicator/sma?symbol=${symbol}&period=20&apikey=${API_KEY}`),
      ]);
      
      return {
        rsi: rsi.data,
        macd: macd.data,
        sma: sma.data,
      };
    },
    enabled: !!symbol && !!API_KEY,
    staleTime: 5 * 60 * 1000,
  });
};

// Get market movers
export const useMarketMovers = () => {
  return useQuery({
    queryKey: ['movers'],
    queryFn: async () => {
      const [gainers, losers] = await Promise.all([
        fmpClient.get(`/stock-markets/gainers?apikey=${API_KEY}`),
        fmpClient.get(`/stock-markets/losers?apikey=${API_KEY}`),
      ]);
      
      return {
        gainers: gainers.data?.slice(0, 10) || [],
        losers: losers.data?.slice(0, 10) || [],
      };
    },
    enabled: !!API_KEY,
    staleTime: 2 * 60 * 1000,
  });
};

// Get sector performance
export const useSectorPerformance = () => {
  return useQuery({
    queryKey: ['sectors'],
    queryFn: async () => {
      const response = await fmpClient.get(`/sector-performance?apikey=${API_KEY}`);
      return response.data || [];
    },
    enabled: !!API_KEY,
    staleTime: 10 * 60 * 1000,
  });
};

// Search stocks
export const useSearchStocks = (query: string) => {
  return useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      const response = await fmpClient.get(
        `/search?query=${query}&limit=10&apikey=${API_KEY}`
      );
      return response.data || [];
    },
    enabled: query.length >= 2 && !!API_KEY,
  });
};
