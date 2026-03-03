import { useAppStore } from '@/store/appStore';
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Grid2X2,
  LayoutGrid,
  Maximize2,
  Plus,
  X,
  Settings2,
  Activity,
} from 'lucide-react';

// TradingView Widget Component
function TradingViewWidget({
  symbol,
  interval = '5',
  studies = [],
  height = '400',
}: {
  symbol: string;
  interval?: string;
  studies?: string[];
  height?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if (typeof window.TradingView !== 'undefined' && containerRef.current) {
        new window.TradingView.widget({
          autosize: true,
          symbol: symbol,
          interval: interval,
          timezone: 'America/New_York',
          theme: 'dark',
          style: '1',
          locale: 'en',
          toolbar_bg: '#f1f3f6',
          enable_publishing: false,
          allow_symbol_change: true,
          container_id: containerRef.current.id,
          studies: studies,
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: false,
          backgroundColor: '#0E1117',
          gridColor: '#1E1E1E',
        });
      }
    };

    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [symbol, interval, studies]);

  return (
    <div
      ref={containerRef}
      id={`tv-widget-${symbol}-${Math.random().toString(36).substr(2, 9)}`}
      style={{ height: `${height}px`, width: '100%' }}
    />
  );
}

interface ChartWidget {
  id: string;
  symbol: string;
  interval: string;
  studies: string[];
}

const intervals = [
  { value: '1', label: '1m' },
  { value: '5', label: '5m' },
  { value: '15', label: '15m' },
  { value: '30', label: '30m' },
  { value: '60', label: '1h' },
  { value: '240', label: '4h' },
  { value: 'D', label: '1D' },
];

const studyOptions = [
  { value: 'RSI@tv-basicstudies', label: 'RSI' },
  { value: 'MACD@tv-basicstudies', label: 'MACD' },
  { value: 'MASimple@tv-basicstudies', label: 'SMA' },
  { value: 'VWAP@tv-basicstudies', label: 'VWAP' },
  { value: 'Volume@tv-basicstudies', label: 'Volume' },
  { value: 'BB@tv-basicstudies', label: 'Bollinger Bands' },
];

export function Charts() {
  const { selectedStock } = useAppStore();
  const [widgets, setWidgets] = useState<ChartWidget[]>([
    { id: '1', symbol: selectedStock || 'AAPL', interval: '5', studies: ['Volume@tv-basicstudies'] },
  ]);
  const [layout, setLayout] = useState<'1x1' | '2x1' | '2x2'>('1x1');
  const [newSymbol, setNewSymbol] = useState('');

  const addWidget = () => {
    if (!newSymbol) return;
    const newWidget: ChartWidget = {
      id: Math.random().toString(36).substr(2, 9),
      symbol: newSymbol.toUpperCase(),
      interval: '5',
      studies: ['Volume@tv-basicstudies'],
    };
    setWidgets([...widgets, newWidget]);
    setNewSymbol('');
  };

  const removeWidget = (id: string) => {
    setWidgets(widgets.filter((w) => w.id !== id));
  };

  const updateWidget = (id: string, updates: Partial<ChartWidget>) => {
    setWidgets(widgets.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  };

  const getGridClass = () => {
    switch (layout) {
      case '2x1':
        return 'grid-cols-1 lg:grid-cols-2';
      case '2x2':
        return 'grid-cols-1 lg:grid-cols-2';
      default:
        return 'grid-cols-1';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8 text-purple-400" />
            Charts
          </h1>
          <p className="text-muted-foreground mt-1">
            Advanced charting with TradingView integration
          </p>
        </div>
        <div className="flex gap-2">
          {/* Layout Toggle */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={layout === '1x1' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setLayout('1x1')}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button
              variant={layout === '2x1' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setLayout('2x1')}
            >
              <Grid2X2 className="h-4 w-4" />
            </Button>
            <Button
              variant={layout === '2x2' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={() => setLayout('2x2')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>

          {/* Add Chart Dialog */}
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Chart
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Chart</DialogTitle>
                <DialogDescription>
                  Enter a stock symbol to add a new chart widget
                </DialogDescription>
              </DialogHeader>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., TSLA, NVDA, AMD"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addWidget()}
                />
                <Button onClick={addWidget}>Add</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Chart Grid */}
      <div className={`grid ${getGridClass()} gap-4`}>
        {widgets.map((widget) => (
          <Card key={widget.id} className="overflow-hidden">
            <CardHeader className="py-3 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">
                    {widget.symbol}
                  </Badge>
                  <Select
                    value={widget.interval}
                    onValueChange={(val) => updateWidget(widget.id, { interval: val })}
                  >
                    <SelectTrigger className="w-20 h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {intervals.map((i) => (
                        <SelectItem key={i.value} value={i.value}>
                          {i.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-1">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Settings2 className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Chart Settings</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Studies</label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {studyOptions.map((study) => (
                              <Badge
                                key={study.value}
                                variant={widget.studies.includes(study.value) ? 'default' : 'outline'}
                                className="cursor-pointer"
                                onClick={() => {
                                  const newStudies = widget.studies.includes(study.value)
                                    ? widget.studies.filter((s) => s !== study.value)
                                    : [...widget.studies, study.value];
                                  updateWidget(widget.id, { studies: newStudies });
                                }}
                              >
                                {study.label}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => removeWidget(widget.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <TradingViewWidget
                symbol={widget.symbol}
                interval={widget.interval}
                studies={widget.studies}
                height={layout === '2x2' ? '300' : '400'}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Educational Section */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Activity className="h-5 w-5 text-purple-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Chart Analysis Tips</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium">5-Minute Entry</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Use 5m charts for precise entry timing on gap plays
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium">Volume Confirmation</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Always wait for volume spike before entering
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium">Multiple Timeframes</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Check 1m, 5m, and 15m for confluence
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
