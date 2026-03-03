import { useAppStore } from '@/store/appStore';
import { useBatchQuotes } from '@/hooks/useFMP';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Wallet,
  Plus,
  Minus,
  Target,
  Calendar,
  Trash2,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function Portfolio() {
  const { trades, addTrade, closeTrade, deleteTrade, setSelectedStock, setCurrentView } = useAppStore();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTrade, setNewTrade] = useState({
    symbol: '',
    entryPrice: '',
    shares: '',
    strategy: 'gappers',
    notes: '',
  });

  const openTrades = trades.filter((t) => t.status === 'open');
  const closedTrades = trades.filter((t) => t.status === 'closed');

  // Get current prices for open trades
  const openSymbols = openTrades.map((t) => t.symbol);
  const { data: quotes } = useBatchQuotes(openSymbols);

  // Calculate stats
  const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const winningTrades = closedTrades.filter((t) => (t.pnl || 0) > 0);
  const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
  const avgWin = winningTrades.length > 0
    ? winningTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / winningTrades.length
    : 0;
  const avgLoss = closedTrades.filter((t) => (t.pnl || 0) <= 0).length > 0
    ? closedTrades.filter((t) => (t.pnl || 0) <= 0).reduce((sum, t) => sum + (t.pnl || 0), 0) / closedTrades.filter((t) => (t.pnl || 0) <= 0).length
    : 0;

  const getCurrentPrice = (symbol: string) => {
    return quotes?.find((q: any) => q.symbol === symbol)?.price;
  };

  const handleAddTrade = () => {
    if (!newTrade.symbol || !newTrade.entryPrice || !newTrade.shares) return;

    addTrade({
      symbol: newTrade.symbol.toUpperCase(),
      entryPrice: parseFloat(newTrade.entryPrice),
      shares: parseInt(newTrade.shares),
      entryDate: new Date().toISOString(),
      strategy: newTrade.strategy,
      notes: newTrade.notes,
      status: 'open',
    });

    setNewTrade({ symbol: '', entryPrice: '', shares: '', strategy: 'gappers', notes: '' });
    setShowAddDialog(false);
  };

  const handleCloseTrade = (tradeId: string, symbol: string) => {
    const currentPrice = getCurrentPrice(symbol);
    if (currentPrice) {
      closeTrade(tradeId, currentPrice);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Wallet className="h-8 w-8 text-green-400" />
            Paper Portfolio
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your trades and analyze performance
          </p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Trade
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Trade</DialogTitle>
              <DialogDescription>
                Record a new paper trade to track your performance
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Symbol</Label>
                  <Input
                    placeholder="e.g., AAPL"
                    value={newTrade.symbol}
                    onChange={(e) => setNewTrade({ ...newTrade, symbol: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Strategy</Label>
                  <select
                    className="w-full h-10 px-3 rounded-md border bg-background"
                    value={newTrade.strategy}
                    onChange={(e) => setNewTrade({ ...newTrade, strategy: e.target.value })}
                  >
                    <option value="gappers">Morning Gappers</option>
                    <option value="volume-price">Volume + Price</option>
                    <option value="breakout">Breakout</option>
                    <option value="divergence">Divergence</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Entry Price</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={newTrade.entryPrice}
                    onChange={(e) => setNewTrade({ ...newTrade, entryPrice: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Shares</Label>
                  <Input
                    type="number"
                    placeholder="100"
                    value={newTrade.shares}
                    onChange={(e) => setNewTrade({ ...newTrade, shares: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Why did you take this trade?"
                  value={newTrade.notes}
                  onChange={(e) => setNewTrade({ ...newTrade, notes: e.target.value })}
                />
              </div>
              <Button onClick={handleAddTrade} className="w-full">
                Add Trade
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total P&L</p>
            <p className={cn('text-2xl font-bold', totalPnL >= 0 ? 'text-green-400' : 'text-red-400')}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Win Rate</p>
            <p className="text-2xl font-bold">{winRate.toFixed(1)}%</p>
            <p className="text-xs text-muted-foreground">
              {winningTrades.length}/{closedTrades.length} wins
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Avg Win</p>
            <p className="text-2xl font-bold text-green-400">
              +${avgWin.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Avg Loss</p>
            <p className="text-2xl font-bold text-red-400">
              ${avgLoss.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Open Positions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-400" />
            Open Positions ({openTrades.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {openTrades.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Entry</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>P&L</TableHead>
                  <TableHead>Strategy</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {openTrades.map((trade) => {
                  const currentPrice = getCurrentPrice(trade.symbol);
                  const unrealizedPnL = currentPrice
                    ? (currentPrice - trade.entryPrice) * trade.shares
                    : 0;
                  const unrealizedPnLPercent = currentPrice
                    ? ((currentPrice - trade.entryPrice) / trade.entryPrice) * 100
                    : 0;

                  return (
                    <TableRow key={trade.id}>
                      <TableCell>
                        <div>
                          <p className="font-bold">{trade.symbol}</p>
                          <p className="text-xs text-muted-foreground">
                            {trade.shares} shares
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p>${trade.entryPrice.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(trade.entryDate).toLocaleDateString()}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p>{currentPrice ? `$${currentPrice.toFixed(2)}` : '--'}</p>
                      </TableCell>
                      <TableCell>
                        {currentPrice ? (
                          <div className={cn(unrealizedPnL >= 0 ? 'text-green-400' : 'text-red-400')}>
                            <p className="font-medium">
                              {unrealizedPnL >= 0 ? '+' : ''}${unrealizedPnL.toFixed(2)}
                            </p>
                            <p className="text-xs">
                              {unrealizedPnLPercent >= 0 ? '+' : ''}{unrealizedPnLPercent.toFixed(2)}%
                            </p>
                          </div>
                        ) : (
                          '--'
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{trade.strategy}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedStock(trade.symbol);
                              setCurrentView('charts');
                            }}
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCloseTrade(trade.id, trade.symbol)}
                            disabled={!currentPrice}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <Target className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No open positions</p>
              <p className="text-sm text-muted-foreground">
                Add trades from the scanner to track them here
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trade History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-400" />
            Trade History ({closedTrades.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {closedTrades.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Entry → Exit</TableHead>
                  <TableHead>P&L</TableHead>
                  <TableHead>Strategy</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {closedTrades.slice().reverse().map((trade) => (
                  <TableRow key={trade.id}>
                    <TableCell>
                      <p className="font-bold">{trade.symbol}</p>
                      <p className="text-xs text-muted-foreground">
                        {trade.shares} shares
                      </p>
                    </TableCell>
                    <TableCell>
                      <p>
                        ${trade.entryPrice.toFixed(2)} → ${trade.exitPrice?.toFixed(2)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className={cn((trade.pnl || 0) >= 0 ? 'text-green-400' : 'text-red-400')}>
                        <p className="font-medium">
                          {(trade.pnl || 0) >= 0 ? '+' : ''}${(trade.pnl || 0).toFixed(2)}
                        </p>
                        <p className="text-xs">
                          {(trade.pnlPercent || 0) >= 0 ? '+' : ''}{(trade.pnlPercent || 0).toFixed(2)}%
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{trade.strategy}</Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">
                        {trade.exitDate ? new Date(trade.exitDate).toLocaleDateString() : '--'}
                      </p>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTrade(trade.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No closed trades yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
