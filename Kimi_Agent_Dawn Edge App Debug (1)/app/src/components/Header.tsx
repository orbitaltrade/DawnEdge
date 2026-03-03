import { useAppStore } from '@/store/appStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  Menu,
  Search,
  Bell,
  Settings,
  Moon,
  Sun,
  User,
  Zap,
} from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const { toggleSidebar, theme, toggleTheme, watchlist, trades } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');

  const openTrades = trades.filter((t) => t.status === 'open').length;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b bg-card/80 backdrop-blur-md">
      <div className="flex items-center justify-between h-full px-4">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-red-600">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
              Dawn Edge
            </span>
            <Badge variant="secondary" className="text-xs">PRO</Badge>
          </div>
        </div>

        {/* Center - Search */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search stocks (e.g., AAPL, TSLA)..."
              className="pl-10 bg-muted/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Market Status */}
          <Badge variant="outline" className="hidden sm:flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            Market Open
          </Badge>

          {/* Watchlist Count */}
          <Button variant="ghost" size="sm" className="hidden sm:flex gap-2">
            <span className="text-muted-foreground">Watchlist:</span>
            <span className="font-medium">{watchlist.length}</span>
          </Button>

          {/* Open Trades */}
          {openTrades > 0 && (
            <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
              {openTrades} Active
            </Badge>
          )}

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="hidden sm:flex"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] flex items-center justify-center">
                  3
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="p-3">
                <p className="text-sm font-medium">Notifications</p>
                <p className="text-xs text-muted-foreground mt-1">
                  New gapper alert: NVDA +8.5%
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Volume spike detected on TSLA
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your target hit on AAPL
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Settings */}
          <Button variant="ghost" size="icon">
            <Settings className="h-4 w-4" />
          </Button>

          {/* Profile */}
          <Button variant="ghost" size="icon" className="hidden sm:flex">
            <User className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
