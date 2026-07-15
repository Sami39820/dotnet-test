import { Filter, PackageSearch, RefreshCw } from 'lucide-react';
import type { Product } from '@/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface ProductListProps {
  products: Product[];
  colourFilter: string;
  loading: boolean;
  onColourFilterChange: (value: string) => void;
  onApplyFilter: (event: React.FormEvent) => void;
  onClearFilter: () => void;
  onRefresh: () => void;
}

const colourStyles: Record<string, string> = {
  red: 'bg-red-500/15 text-red-700 dark:text-red-300',
  blue: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  green: 'bg-green-500/15 text-green-700 dark:text-green-300',
  white: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300',
  black: 'bg-zinc-800/15 text-zinc-900 dark:text-zinc-200',
  yellow: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300',
};

function ColourBadge({ colour }: { colour: string }) {
  const key = colour.toLowerCase();
  const style = colourStyles[key] ?? 'bg-secondary text-secondary-foreground';

  return (
    <Badge variant="outline" className={style}>
      {colour}
    </Badge>
  );
}

export function ProductList({
  products,
  colourFilter,
  loading,
  onColourFilterChange,
  onApplyFilter,
  onClearFilter,
  onRefresh,
}: ProductListProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle>Product inventory</CardTitle>
          <CardDescription>
            {products.length} {products.length === 1 ? 'item' : 'items'} in catalogue
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={onApplyFilter}>
          <div className="grid flex-1 gap-2">
            <Label htmlFor="colour-filter">Filter by colour</Label>
            <Input
              id="colour-filter"
              placeholder="e.g. Red"
              value={colourFilter}
              onChange={(e) => onColourFilterChange(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="secondary" disabled={loading}>
              <Filter className="size-4" />
              Apply
            </Button>
            <Button type="button" variant="ghost" onClick={onClearFilter} disabled={loading}>
              Clear
            </Button>
          </div>
        </form>

        {loading && products.length === 0 ? (
          <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-center">
            <PackageSearch className="size-8 text-muted-foreground" />
            <p className="text-sm font-medium">No products found</p>
            <p className="text-sm text-muted-foreground">
              Create your first product or adjust the colour filter.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Colour</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Created (UTC)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <ColourBadge colour={product.colour} />
                  </TableCell>
                  <TableCell>£{product.price.toFixed(2)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(product.createdAtUtc).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
