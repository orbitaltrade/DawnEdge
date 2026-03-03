import { useAppStore } from '@/store/appStore';
import { useBatchQuotes } from '@/hooks/useFMP';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Eye,
  MoreHorizontal,
  BarChart3,
  Trash2,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function Watchlist() {
  const { watchlist, removeFromWatchlist, updateWatchlistNotes, setSelectedStock, setCurrentView } = useAppStore();
  const [editingSymbol, setEditingSymbol] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const symbols = watchlist.map((w) => w.symbol);
  const { data: quotes } = useBatchQuotes(symbols);

  const filteredWatchlist = watchlist.filter((w) =>
    w.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getQuote = (symbol: string) => {
    return quotes?.find((q: any) => q.symbol === symbol);
  };

  const handleViewChart = (symbol: string) => {
    setSelectedStock(symbol);
    setCurrentView('charts');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Eye className="h-8 w-8 text-blue-400" />
            Watchlist
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your favorite stocks and opportunities
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search watchlist..."
              className="pl-10 w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setCurrentView('scanner')}>
            <Plus className="h-4 w-4 mr-2" />
            Add Stocks
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Stocks</p>
            <p className="text-2xl font-bold">{watchlist.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Gaining</p>
            <p className="text-2xl font-bold text-green-400">
              {quotes?.filter((q: any) => q.change > 0).length || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Declining</p>
            <p className="text-2xl font-bold text-red-400">
              {quotes?.filter((q: any) => q.change < 0).length || 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">With Notes</p>
            <p className="text-2xl font-bold">
              {watchlist.filter((w) => w.notes).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Watchlist Table */}
      {filteredWatchlist.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>Volume</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWatchlist.map((item) => {
                  const quote = getQuote(item.symbol);
                  const isEditing = editingSymbol === item.symbol;

                  return (
                    <TableRow key={item.symbol} className="group">
                      <TableCell>
                        <div>
                          <p className="font-bold">{item.symbol}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                            {quote?.name || 'Loading...'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">
                          ${quote?.price?.toFixed(2) || '--'}
                        </p>
                      </TableCell>
                      <TableCell>
                        {quote ? (
                          <div className={cn(
                            'flex items-center gap-1',
                            quote.change >= 0 ? 'text-green-400' : 'text-red-400'
                          )}>
                            {quote.change >= 0 ? (
                              <TrendingUp className="h-4 w-4" />
                            ) : (
                              <TrendingDown className="h-4 w-4" />
                            )}
                            <span>{quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)}</span>
                            <span className="text-xs">
                              ({quote.change >= 0 ? '+' : ''}{quote.changesPercentage?.toFixed(2)}%)
                            </span>
                          </div>
                        ) : (
                          '--'
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">
                          {quote ? (quote.volume / 1000000).toFixed(1) + 'M' : '--'}
                        </p>
                      </TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Textarea
                            defaultValue={item.notes || ''}
                            className="min-h-[60px] text-sm"
                            onBlur={(e) => {
                              updateWatchlistNotes(item.symbol, e.target.value);
                              setEditingSymbol(null);
                            }}
                            autoFocus
                          />
                        ) : (
                          <p
                            className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                            onClick={() => setEditingSymbol(item.symbol)}
                          >
                            {item.notes || (
                              <span className="italic opacity-50">Click to add notes...</span>
                            )}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewChart(item.symbol)}>
                              <BarChart3 className="h-4 w-4 mr-2" />
                              View Chart
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setEditingSymbol(item.symbol)}>
                              Edit Notes
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-400"
                              onClick={() => removeFromWatchlist(item.symbol)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="py-12">
          <CardContent className="text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Eye className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">
              {searchQuery ? 'No matches found' : 'Your watchlist is empty'}
            </h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-4">
              {searchQuery
                ? 'Try a different search term'
                : 'Add stocks from the scanner to track them here'}
            </p>
            {!searchQuery && (
              <Button onClick={() => setCurrentView('scanner')}>
                Go to Scanner
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
