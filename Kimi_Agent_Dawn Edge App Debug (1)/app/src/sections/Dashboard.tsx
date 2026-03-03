import { useAppStore } from '@/store/appStore';
import { useMarketMovers, useSectorPerformance } from '@/hooks/useFMP';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  Activity,
  BarChart3,
  Zap,
  Target,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface MarketOverview {
  sp500: { value: number; change: number };
  nasdaq: { value: number; change: number };
  dow: { value: number; change: number };
  vix: { value: number; change: number };
}

export function Dashboard() {
  const { setCurrentView, trades, watchlist } = useAppStore();
  const { data: movers } = useMarketMovers();
  const { data: sectors } = useSectorPerformance();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate portfolio stats
  const closedTrades = trades.filter((t) => t.status === 'closed');
  const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const winRate = closedTrades.length > 0
    ? (closedTrades.filter((t) => (t.pnl || 0) > 0).length / closedTrades.length) * 100
    : 0;

  const marketOverview: MarketOverview = {
    sp500: { value: 4783.35, change: 0.85 },
    nasdaq: { value: 15095.14, change: 1.25 },
    dow: { value: 37468.61, change: 0.42 },
    vix: { value: 13.21, change: -2.15 },
  };

  const isMarketOpen = () => {
    const hour = currentTime.getHours();
    const day = currentTime.getDay();
    return day >= 1 && day <= 5 && hour >= 9 && hour < 16;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Good Morning, Trader</h1>
          <p className="text-muted-foreground mt-1">
            Market is {isMarketOpen() ? (
              <span className="text-green-400 flex items-center gap-1 inline-flex">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Open
              </span>
            ) : (
              <span className="text-muted-foreground">Closed</span>
            )}
            {' • '}
            {currentTime.toLocaleTimeString()}
          </p>
        </div>
        <Button
          onClick={() => setCurrentView('scanner')}
          className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
        >
          <Zap className="h-4 w-4 mr-2" />
          Run Scanner
        </Button>
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'S&P 500', ...marketOverview.sp500, icon: BarChart3 },
          { label: 'NASDAQ', ...marketOverview.nasdaq, icon: Activity },
          { label: 'DOW', ...marketOverview.dow, icon: TrendingUp },
          { label: 'VIX', ...marketOverview.vix, icon: Flame },
        ].map((index) => (
          <Card key={index.label} className="hover:border-orange-500/30 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <index.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{index.label}</span>
                </div>
                <Badge
                  variant={index.change >= 0 ? 'default' : 'destructive'}
                  className="text-xs"
                >
                  {index.change >= 0 ? '+' : ''}{index.change}%
                </Badge>
              </div>
              <p className="text-2xl font-bold mt-2">
                {index.value.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Stats & Portfolio */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5 text-orange-400" />
                Your Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Total P&L</p>
                  <p className={cn('text-xl font-bold', totalPnL >= 0 ? 'text-green-400' : 'text-red-400')}>
                    {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Win Rate</p>
                  <p className="text-xl font-bold">{winRate.toFixed(1)}%</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Trades</p>
                  <p className="text-xl font-bold">{trades.length}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Watchlist</p>
                  <p className="text-xl font-bold">{watchlist.length}</p>
                </div>
              </div>
              
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setCurrentView('portfolio')}
              >
                View Portfolio
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Learning Progress */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-400" />
                Learning Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Gap Trading Basics', progress: 80 },
                { label: 'Volume Analysis', progress: 45 },
                { label: 'Risk Management', progress: 30 },
                { label: 'Technical Patterns', progress: 15 },
              ].map((lesson) => (
                <div key={lesson.label} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>{lesson.label}</span>
                    <span className="text-muted-foreground">{lesson.progress}%</span>
                  </div>
                  <Progress value={lesson.progress} className="h-2" />
                </div>
              ))}
              
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setCurrentView('learn')}
              >
                Continue Learning
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column - Market Movers */}
        <div className="space-y-6">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Flame className="h-5 w-5 text-orange-400" />
                  Market Movers
                </CardTitle>
                <Badge variant="outline">Live</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {/* Top Gainers */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                      Top Gainers
                    </p>
                    <div className="space-y-2">
                      {movers?.gainers?.slice(0, 5).map((stock: any) => (
                        <div
                          key={stock.symbol}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => {
                            useAppStore.getState().setSelectedStock(stock.symbol);
                            setCurrentView('charts');
                          }}
                        >
                          <div>
                            <p className="font-medium">{stock.symbol}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[120px]">
                              {stock.name}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-green-400 font-medium">
                              +{stock.changesPercentage?.toFixed(2)}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              ${stock.price?.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Losers */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                      Top Losers
                    </p>
                    <div className="space-y-2">
                      {movers?.losers?.slice(0, 5).map((stock: any) => (
                        <div
                          key={stock.symbol}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => {
                            useAppStore.getState().setSelectedStock(stock.symbol);
                            setCurrentView('charts');
                          }}
                        >
                          <div>
                            <p className="font-medium">{stock.symbol}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[120px]">
                              {stock.name}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-red-400 font-medium">
                              {stock.changesPercentage?.toFixed(2)}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              ${stock.price?.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Sector Performance */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-400" />
                Sector Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sectors?.slice(0, 8).map((sector: any) => (
                  <div key={sector.sector} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="truncate max-w-[150px]">{sector.sector}</span>
                      <span
                        className={cn(
                          'font-medium',
                          sector.changesPercentage >= 0 ? 'text-green-400' : 'text-red-400'
                        )}
                      >
                        {sector.changesPercentage >= 0 ? '+' : ''}
                        {sector.changesPercentage?.toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          sector.changesPercentage >= 0 ? 'bg-green-500' : 'bg-red-500'
                        )}
                        style={{
                          width: `${Math.min(Math.abs(sector.changesPercentage) * 5, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setCurrentView('scanner')}
              >
                <Zap className="h-4 w-4 mr-2 text-orange-400" />
                Run Morning Scan
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setCurrentView('watchlist')}
              >
                <Activity className="h-4 w-4 mr-2 text-blue-400" />
                Check Watchlist
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setCurrentView('learn')}
              >
                <Target className="h-4 w-4 mr-2 text-green-400" />
                Learn a Strategy
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
