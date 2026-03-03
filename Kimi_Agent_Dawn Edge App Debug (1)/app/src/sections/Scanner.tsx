import { useState, useMemo } from 'react';
import { useAppStore } from '@/store/appStore';
import { useAllFloats, useBatchPremarket, useBatchQuotes } from '@/hooks/useFMP';
import { StockCard } from '@/components/StockCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Zap,
  Settings2,
  TrendingUp,
  Activity,
  Target,
  Info,
  Play,
  RotateCcw,
  Filter,
  BookOpen,
} from 'lucide-react';
import type { ScannerResult, Signal, ScannerType } from '@/types';

interface ScannerConfig {
  id: ScannerType;
  name: string;
  description: string;
  icon: React.ElementType;
  educationalTip: string;
}

const scanners: ScannerConfig[] = [
  {
    id: 'gappers',
    name: 'Morning Gappers',
    description: 'Stocks gapping up/down premarket with high volume',
    icon: Zap,
    educationalTip: 'Gaps of 5%+ with relative volume > 2x often lead to continuation moves.',
  },
  {
    id: 'volume-price',
    name: 'Volume + Price',
    description: 'Rising price with increasing volume confirmation',
    icon: TrendingUp,
    educationalTip: 'Volume confirms price movement. High volume + rising price = strong trend.',
  },
  {
    id: 'breakout',
    name: 'Breakout Plays',
    description: 'Stocks breaking above resistance levels',
    icon: Target,
    educationalTip: 'Breakouts above key resistance with volume often lead to explosive moves.',
  },
  {
    id: 'divergence',
    name: 'Divergence Finder',
    description: 'Price/indicator divergences for reversal signals',
    icon: Activity,
    educationalTip: 'Bullish divergence: Price makes lower low, RSI makes higher low.',
  },
];

export function Scanner() {
  const { activeScanner, setActiveScanner, scannerFilters, setScannerFilter } = useAppStore();
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<ScannerResult[]>([]);
  const [showEducation, setShowEducation] = useState(true);

  // Fetch data
  const { data: floats, isLoading: floatsLoading } = useAllFloats();
  const lowFloatSymbols = useMemo(() => {
    if (!floats) return [];
    return floats
      .filter((f: any) => f.floatShares > 0 && f.floatShares < scannerFilters.maxFloat * 1000000)
      .map((f: any) => f.symbol);
  }, [floats, scannerFilters.maxFloat]);

  const { data: premarketData } = useBatchPremarket(lowFloatSymbols);
  const { data: regularData } = useBatchQuotes(lowFloatSymbols);

  const runScan = async () => {
    setIsScanning(true);
    
    // Simulate processing time for UX
    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (!floats || !premarketData || !regularData) {
      setIsScanning(false);
      return;
    }

    // Merge data
    const mergedData: ScannerResult[] = [];
    
    for (const float of floats) {
      const premarket = premarketData.find((p: any) => p.symbol === float.symbol);
      const regular = regularData.find((r: any) => r.symbol === float.symbol);
      
      if (!premarket || !regular) continue;

      const price = premarket.price || regular.price;
      const previousClose = regular.previousClose;
      if (!previousClose) continue;
      
      const gapPercent = ((price - previousClose) / previousClose) * 100;
      const volume = premarket.volume || 0;
      const avgVolume = regular.avgVolume || 100000;
      const relVolume = volume / avgVolume;
      const floatM = float.floatShares / 1000000;

      // Apply filters
      if (price < scannerFilters.minPrice || price > scannerFilters.maxPrice) continue;
      if (Math.abs(gapPercent) < scannerFilters.minGap) continue;
      if (volume < scannerFilters.minVolume) continue;
      if (relVolume < scannerFilters.minRelVolume) continue;

      const signals: Signal[] = [];
      let score = 0;

      // Base score components
      score += Math.abs(gapPercent) * 1.8;
      score += relVolume * 13;
      score += (20 - Math.min(floatM, 20)) * 1.5;

      // Add signals based on scanner type
      if (activeScanner === 'gappers') {
        if (gapPercent >= 10) {
          signals.push({
            type: 'bullish',
            label: 'Strong Gap',
            description: 'Gap of 10%+ indicates high momentum',
            strength: 8,
          });
        }
        if (relVolume >= 5) {
          signals.push({
            type: 'bullish',
            label: 'Volume Spike',
            description: '5x average volume confirms interest',
            strength: 9,
          });
        }
        if (floatM < 5) {
          signals.push({
            type: 'bullish',
            label: 'Low Float',
            description: 'Float under 5M can lead to explosive moves',
            strength: 7,
          });
        }
      }

      if (activeScanner === 'volume-price') {
        if (relVolume >= 3 && gapPercent > 0) {
          signals.push({
            type: 'bullish',
            label: 'Volume Confirms Price',
            description: 'Rising price with high volume is bullish',
            strength: 8,
          });
        }
      }

      if (activeScanner === 'breakout') {
        if (gapPercent >= 5 && relVolume >= 2) {
          signals.push({
            type: 'bullish',
            label: 'Gap Breakout',
            description: 'Gapping above resistance with volume',
            strength: 8,
          });
        }
      }

      if (activeScanner === 'divergence') {
        if (gapPercent < -5 && relVolume > 2) {
          signals.push({
            type: 'neutral',
            label: 'Potential Reversal',
            description: 'Large gap down with volume - watch for bounce',
            strength: 6,
          });
        }
      }

      // Calculate probability (48-88 range)
      const probability = Math.min(Math.max(Math.round(score), 48), 88);

      mergedData.push({
        symbol: float.symbol,
        name: regular.name || float.symbol,
        price,
        previousClose,
        change: price - previousClose,
        changePercent: gapPercent,
        volume,
        avgVolume,
        floatShares: float.floatShares,
        marketCap: regular.marketCap || 0,
        gapPercent,
        floatM,
        relVolume,
        score: Math.round(score),
        probability,
        strategy: activeScanner,
        signals,
      });
    }

    // Sort by score and take top results
    mergedData.sort((a, b) => b.score - a.score);
    setResults(mergedData.slice(0, 12));
    setIsScanning(false);
  };

  const currentScanner = scanners.find((s) => s.id === activeScanner);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Zap className="h-8 w-8 text-orange-400" />
            Stock Scanner
          </h1>
          <p className="text-muted-foreground mt-1">
            Find high-probability trading opportunities
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowEducation(!showEducation)}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            {showEducation ? 'Hide Tips' : 'Show Tips'}
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings2 className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Scanner Filters</DialogTitle>
                <DialogDescription>
                  Customize your scan criteria
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Price Range: ${scannerFilters.minPrice} - ${scannerFilters.maxPrice}</Label>
                  <Slider
                    value={[scannerFilters.minPrice, scannerFilters.maxPrice]}
                    onValueChange= {([min, max]) => {
                      setScannerFilter('minPrice', min);
                      setScannerFilter('maxPrice', max);
                    }}
                    min={1}
                    max={100}
                    step={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Min Gap: {scannerFilters.minGap}%</Label>
                  <Slider
                    value={[scannerFilters.minGap]}
                    onValueChange={([val]) => setScannerFilter('minGap', val)}
                    min={1}
                    max={20}
                    step={0.5}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Float: {scannerFilters.maxFloat}M</Label>
                  <Slider
                    value={[scannerFilters.maxFloat]}
                    onValueChange={([val]) => setScannerFilter('maxFloat', val)}
                    min={5}
                    max={100}
                    step={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Min Relative Volume: {scannerFilters.minRelVolume}x</Label>
                  <Slider
                    value={[scannerFilters.minRelVolume]}
                    onValueChange={([val]) => setScannerFilter('minRelVolume', val)}
                    min={1}
                    max={10}
                    step={0.5}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Educational Tip */}
      {showEducation && currentScanner && (
        <Card className="bg-gradient-to-r from-orange-500/10 to-yellow-500/10 border-orange-500/20">
          <CardContent className="p-4 flex items-start gap-3">
            <Info className="h-5 w-5 text-orange-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-sm">Pro Tip: {currentScanner.name}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {currentScanner.educationalTip}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Scanner Selection */}
      <Tabs value={activeScanner} onValueChange={(v) => setActiveScanner(v as ScannerType)}>
        <TabsList className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {scanners.map((scanner) => (
            <TabsTrigger
              key={scanner.id}
              value={scanner.id}
              className="flex items-center gap-2"
            >
              <scanner.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{scanner.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {scanners.map((scanner) => (
          <TabsContent key={scanner.id} value={scanner.id} className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                    <scanner.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{scanner.name}</h3>
                    <p className="text-muted-foreground">{scanner.description}</p>
                  </div>
                  <Button
                    size="lg"
                    onClick={runScan}
                    disabled={isScanning || floatsLoading}
                    className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                  >
                    {isScanning ? (
                      <>
                        <RotateCcw className="h-4 w-4 mr-2 animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Run Scan
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Results ({results.length} found)
            </h2>
            <div className="flex gap-2">
              <Badge variant="outline">
                <Filter className="h-3 w-3 mr-1" />
                Filtered
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setResults([])}
              >
                Clear
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {results.map((stock) => (
              <StockCard key={stock.symbol} stock={stock} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {results.length === 0 && !isScanning && (
        <Card className="py-12">
          <CardContent className="text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Zap className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">Ready to Scan</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-4">
              Select a scanner type and click "Run Scan" to find high-probability trading opportunities.
            </p>
            <div className="flex justify-center gap-2">
              <Badge variant="outline">Low Float</Badge>
              <Badge variant="outline">High Volume</Badge>
              <Badge variant="outline">Gappers</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
