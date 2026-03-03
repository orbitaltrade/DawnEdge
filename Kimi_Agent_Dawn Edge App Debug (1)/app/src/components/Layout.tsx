import { useAppStore } from '@/store/appStore';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Dashboard } from '@/sections/Dashboard';
import { Scanner } from '@/sections/Scanner';
import { Watchlist } from '@/sections/Watchlist';
import { Charts } from '@/sections/Charts';
import { Learn } from '@/sections/Learn';
import { Portfolio } from '@/sections/Portfolio';
import { ApiKeyModal } from './ApiKeyModal';

export function Layout() {
  const { currentView, sidebarOpen, apiKey } = useAppStore();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'scanner':
        return <Scanner />;
      case 'watchlist':
        return <Watchlist />;
      case 'charts':
        return <Charts />;
      case 'learn':
        return <Learn />;
      case 'portfolio':
        return <Portfolio />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!apiKey && <ApiKeyModal />}
      
      <Header />
      
      <div className="flex pt-14">
        <Sidebar />
        
        <main
          className={`flex-1 transition-all duration-300 ${
            sidebarOpen ? 'ml-64' : 'ml-16'
          }`}
        >
          <div className="p-6">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}
