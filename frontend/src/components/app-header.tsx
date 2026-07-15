import { Activity, Package2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface AppHeaderProps {
  healthStatus: string;
  isAuthenticated: boolean;
  onSignOut: () => void;
}

export function AppHeader({ healthStatus, isAuthenticated, onSignOut }: AppHeaderProps) {
  const isHealthy = healthStatus.toLowerCase() === 'ok';

  return (
    <header className="border-b bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Package2 className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight">Products Catalogue</p>
            <p className="text-xs text-muted-foreground">Inventory management portal</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={isHealthy ? 'secondary' : 'destructive'} className="gap-1.5">
            <Activity className="size-3.5" />
            API {healthStatus}
          </Badge>
          {isAuthenticated && (
            <>
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <Button variant="outline" size="sm" onClick={onSignOut}>
                Sign out
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
