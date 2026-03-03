import { useAppStore } from '@/store/appStore';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  LayoutDashboard,
  ScanLine,
  Eye,
  BarChart3,
  GraduationCap,
  Wallet,
  TrendingUp,
  BookOpen,
  Target,
  Lightbulb,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  view: 'dashboard' | 'scanner' | 'watchlist' | 'charts' | 'learn' | 'portfolio';
  badge?: string;
  description?: string;
}

const mainNav: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, view: 'dashboard', description: 'Market overview & movers' },
  { id: 'scanner', label: 'Scanner', icon: ScanLine, view: 'scanner', badge: 'LIVE', description: 'Find trading opportunities' },
  { id: 'watchlist', label: 'Watchlist', icon: Eye, view: 'watchlist', description: 'Track your stocks' },
  { id: 'charts', label: 'Charts', icon: BarChart3, view: 'charts', description: 'Advanced charting' },
];

const tradingNav: NavItem[] = [
  { id: 'portfolio', label: 'Portfolio', icon: Wallet, view: 'portfolio', description: 'Paper trading & P&L' },
];

const learnNav: NavItem[] = [
  { id: 'learn', label: 'Academy', icon: GraduationCap, view: 'learn', badge: 'NEW', description: 'Learn to trade' },
];

const quickTips = [
  { icon: TrendingUp, label: 'Gap Trading', tip: 'Look for 5%+ gaps with high volume' },
  { icon: BookOpen, label: 'Float Size', tip: 'Low float = higher volatility' },
  { icon: Target, label: 'Entry Rules', tip: 'Wait for 5min confirmation candle' },
  { icon: Lightbulb, label: 'Risk Management', tip: 'Never risk more than 2% per trade' },
];

export function Sidebar() {
  const { sidebarOpen, currentView, setCurrentView } = useAppStore();

  const NavButton = ({ item }: { item: NavItem }) => {
    const isActive = currentView === item.view;
    const Icon = item.icon;

    const button = (
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className={cn(
          'w-full justify-start gap-3 relative',
          isActive && 'bg-secondary/80',
          !sidebarOpen && 'justify-center px-2'
        )}
        onClick={() => setCurrentView(item.view)}
      >
        <Icon className={cn('h-4 w-4 shrink-0', isActive && 'text-orange-400')} />
        {sidebarOpen && (
          <>
            <span className={cn('flex-1 text-left', isActive && 'font-medium')}>
              {item.label}
            </span>
            {item.badge && (
              <Badge variant="outline" className="text-[10px] h-5 px-1.5 bg-orange-500/10 text-orange-400 border-orange-500/30">
                {item.badge}
              </Badge>
            )}
          </>
        )}
      </Button>
    );

    if (!sidebarOpen) {
      return (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs">
              <p className="font-medium">{item.label}</p>
              {item.description && (
                <p className="text-xs text-muted-foreground">{item.description}</p>
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return button;
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-14 bottom-0 z-40 border-r bg-card/50 backdrop-blur-sm transition-all duration-300',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      <ScrollArea className="h-full">
        <div className="p-3 space-y-6">
          {/* Main Navigation */}
          <div className="space-y-1">
            {sidebarOpen && (
              <p className="text-xs font-medium text-muted-foreground px-3 mb-2 uppercase tracking-wider">
                Main
              </p>
            )}
            {mainNav.map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>

          <Separator />

          {/* Trading */}
          <div className="space-y-1">
            {sidebarOpen && (
              <p className="text-xs font-medium text-muted-foreground px-3 mb-2 uppercase tracking-wider">
                Trading
              </p>
            )}
            {tradingNav.map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>

          <Separator />

          {/* Learn */}
          <div className="space-y-1">
            {sidebarOpen && (
              <p className="text-xs font-medium text-muted-foreground px-3 mb-2 uppercase tracking-wider">
                Education
              </p>
            )}
            {learnNav.map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>

          {/* Quick Tips - Only when expanded */}
          {sidebarOpen && (
            <>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground px-3 uppercase tracking-wider">
                  Quick Tips
                </p>
                <div className="space-y-1">
                  {quickTips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="group flex items-start gap-2 p-2 rounded-md hover:bg-muted/50 cursor-help transition-colors"
                    >
                      <tip.icon className="h-3.5 w-3.5 text-orange-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium">{tip.label}</p>
                        <p className="text-[10px] text-muted-foreground line-clamp-2 group-hover:line-clamp-none transition-all">
                          {tip.tip}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Pro CTA */}
          {sidebarOpen && (
            <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20">
              <p className="text-xs font-medium text-orange-400">Pro Features</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Unlock advanced scanners & alerts
              </p>
              <Button size="sm" variant="outline" className="w-full mt-2 text-xs h-7">
                Upgrade
                <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
