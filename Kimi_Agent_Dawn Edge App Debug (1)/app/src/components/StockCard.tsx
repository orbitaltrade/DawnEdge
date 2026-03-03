import { useAppStore } from '@/store/appStore';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  TrendingUp,
  TrendingDown,
  Eye,
  EyeOff,
  BarChart3,
  Plus,
  Minus,
} from 'lucide-react';
import type { ScannerResult } from '@/types';
import { cn } from '@/lib/utils';

interface StockCardProps {
  stock: ScannerResult;
  showSignals?: boolean;
  compact?: boolean;
}

export function StockCard({ stock, showSignals = true, compact = false }: StockCardProps) {
  const { watchlist, addToWatchlist, removeFromWatchlist, setSelectedStock, setCurrentView } = useAppStore();
  
  const isWatched = watchlist.some((w) => w.symbol === stock.symbol);
  const isBullish = stock.gapPercent > 0;

  const handleChartClick = () => {
    setSelectedStock(stock.symbol);
    setCurrentView('charts');
  };

  const getProbabilityColor = (prob: number) => {
    if (prob >= 75) return 'text-green-400';
    if (prob >= 60) return 'text-yellow-400';
    return 'text-orange-400';
  };

  const getProbabilityBg = (prob: number) => {
    if (prob >= 75) return 'bg-green-500/10 border-green-500/30';
    if (prob >= 60) return 'bg-yellow-500/10 border-yellow-500/30';
    return 'bg-orange-500/10 border-orange-500/30';
  };

  if (compact) {
    return (
      <Card className="hover:border-orange-500/50 transition-colors cursor-pointer" onClick={handleChartClick}>
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold">{stock.symbol}</p>
              <p className="text-xs text-muted-foreground truncate max-w-[120px]">
                {stock.name}
              </p>
            </div>
            <div className="text-right">
              <p className={cn('font-bold', isBullish ? 'text-green-400' : 'text-red-400')}>
                {isBullish ? '+' : ''}{stock.gapPercent.toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground">${stock.price.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300 border-muted/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold">{stock.symbol}</h3>
              <Badge variant="outline" className="text-xs">
                {stock.strategy}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground truncate max-w-[200px]">
              {stock.name}
            </p>
          </div>
          
          <div className="flex gap-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={handleChartClick}
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Charts</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      isWatched
                        ? removeFromWatchlist(stock.symbol)
                        : addToWatchlist(stock.symbol)
                    }
                  >
                    {isWatched ? (
                      <EyeOff className="h-4 w-4 text-orange-400" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Main Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground mb-1">Gap</p>
            <div className="flex items-center gap-2">
              {isBullish ? (
                <TrendingUp className="h-4 w-4 text-green-400" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-400" />
              )}
              <span className={cn('text-lg font-bold', isBullish ? 'text-green-400' : 'text-red-400')}>
                {isBullish ? '+' : ''}{stock.gapPercent.toFixed(1)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ${stock.price.toFixed(2)}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground mb-1">Float</p>
            <p className="text-lg font-bold">{stock.floatM}M</p>
            <p className="text-xs text-muted-foreground mt-1">
              {stock.floatM < 5 ? 'Very Low' : stock.floatM < 10 ? 'Low' : 'Medium'}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground mb-1">Volume</p>
            <p className="text-lg font-bold">{stock.relVolume.toFixed(1)}x</p>
            <p className="text-xs text-muted-foreground mt-1">
              {(stock.volume / 1000000).toFixed(1)}M shares
            </p>
          </div>

          <div className={cn('p-3 rounded-lg border', getProbabilityBg(stock.probability))}>
            <p className="text-xs text-muted-foreground mb-1">Probability</p>
            <p className={cn('text-lg font-bold', getProbabilityColor(stock.probability))}>
              {stock.probability}%
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Score: {stock.score}
            </p>
          </div>
        </div>

        {/* Signals */}
        {showSignals && stock.signals && stock.signals.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Signals
            </p>
            <div className="flex flex-wrap gap-2">
              {stock.signals.map((signal, idx) => (
                <TooltipProvider key={idx}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge
                        variant="outline"
                        className={cn(
                          'cursor-help',
                          signal.type === 'bullish' && 'border-green-500/30 text-green-400',
                          signal.type === 'bearish' && 'border-red-500/30 text-red-400',
                          signal.type === 'neutral' && 'border-muted-foreground/30'
                        )}
                      >
                        {signal.type === 'bullish' && <TrendingUp className="h-3 w-3 mr-1" />}
                        {signal.type === 'bearish' && <TrendingDown className="h-3 w-3 mr-1" />}
                        {signal.label}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">{signal.description}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={handleChartClick}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Analyze
          </Button>
          <Button
            variant={isWatched ? 'secondary' : 'default'}
            size="sm"
            className="flex-1"
            onClick={() =>
              isWatched
                ? removeFromWatchlist(stock.symbol)
                : addToWatchlist(stock.symbol)
            }
          >
            {isWatched ? (
              <>
                <Minus className="h-4 w-4 mr-2" />
                Remove
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Watch
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
