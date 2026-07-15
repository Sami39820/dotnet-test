import { Plus } from 'lucide-react';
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

interface ProductFormProps {
  name: string;
  colour: string;
  price: string;
  loading: boolean;
  onNameChange: (value: string) => void;
  onColourChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
}

export function ProductForm({
  name,
  colour,
  price,
  loading,
  onNameChange,
  onColourChange,
  onPriceChange,
  onSubmit,
}: ProductFormProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Add product</CardTitle>
        <CardDescription>Create a new catalogue entry with name, colour, and price.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="product-name">Name</Label>
            <Input
              id="product-name"
              placeholder="Desk lamp"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-colour">Colour</Label>
            <Input
              id="product-colour"
              placeholder="Blue"
              value={colour}
              onChange={(e) => onColourChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-price">Price (£)</Label>
            <Input
              id="product-price"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="29.99"
              value={price}
              onChange={(e) => onPriceChange(e.target.value)}
              required
            />
          </div>
          <Button type="submit" disabled={loading}>
            <Plus className="size-4" />
            {loading ? 'Saving...' : 'Create product'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
