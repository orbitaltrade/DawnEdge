import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Key, ExternalLink, Shield, Zap } from 'lucide-react';

export function ApiKeyModal() {
  const { setApiKey } = useAppStore();
  const [key, setKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;

    setIsValidating(true);
    // In a real app, you'd validate the key here
    await new Promise((resolve) => setTimeout(resolve, 500));
    setApiKey(key.trim());
    setIsValidating(false);
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <Zap className="h-8 w-8 text-white" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl">
            Welcome to Dawn Edge
          </DialogTitle>
          <DialogDescription className="text-center">
            Enter your Financial Modeling Prep API key to get started
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              FMP API Key
            </Label>
            <Input
              id="api-key"
              type="password"
              placeholder="Paste your API key here..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="font-mono"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
            disabled={!key.trim() || isValidating}
          >
            {isValidating ? 'Validating...' : 'Start Trading'}
          </Button>
        </form>

        <div className="space-y-3 pt-4 border-t">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <Shield className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium">Your key is secure</p>
              <p className="text-xs text-muted-foreground">
                Stored locally in your browser. Never shared with our servers.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Don't have an API key?
            </p>
            <Button variant="link" size="sm" className="h-auto p-0 text-xs">
              <a
                href="https://financialmodelingprep.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1"
              >
                Get one free
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
