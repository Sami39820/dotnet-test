import { useEffect, useState } from 'react';
import {
  checkHealth,
  createProduct,
  getProducts,
  login,
  type Product,
} from '@/api';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AppHeader } from '@/components/app-header';
import { LoginForm } from '@/components/login-form';
import { ProductForm } from '@/components/product-form';
import { ProductList } from '@/components/product-list';

const TOKEN_KEY = 'products_api_token';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin123!');
  const [products, setProducts] = useState<Product[]>([]);
  const [colourFilter, setColourFilter] = useState('');
  const [name, setName] = useState('');
  const [colour, setColour] = useState('');
  const [price, setPrice] = useState('');
  const [healthStatus, setHealthStatus] = useState('Checking...');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkHealth()
      .then((result) => setHealthStatus(result.status))
      .catch(() => setHealthStatus('Unavailable'));
  }, []);

  useEffect(() => {
    if (token) {
      void loadProducts(token, colourFilter);
    }
  }, [token]);

  async function loadProducts(authToken: string, filter: string) {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts(authToken, filter || undefined);
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await login(username, password);
      localStorage.setItem(TOKEN_KEY, response.token);
      setToken(response.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setProducts([]);
    setError(null);
  }

  async function handleCreateProduct(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      await createProduct(token, {
        name,
        colour,
        price: Number(price),
      });
      setName('');
      setColour('');
      setPrice('');
      await loadProducts(token, colourFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleFilter(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;
    await loadProducts(token, colourFilter);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,oklch(0.97_0.02_264),var(--background))]">
      <AppHeader
        healthStatus={healthStatus}
        isAuthenticated={!!token}
        onSignOut={handleLogout}
      />

      {!token ? (
        <LoginForm
          username={username}
          password={password}
          loading={loading}
          error={error}
          onUsernameChange={setUsername}
          onPasswordChange={setPassword}
          onSubmit={handleLogin}
        />
      ) : (
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            <ProductForm
              name={name}
              colour={colour}
              price={price}
              loading={loading}
              onNameChange={setName}
              onColourChange={setColour}
              onPriceChange={setPrice}
              onSubmit={handleCreateProduct}
            />
            <ProductList
              products={products}
              colourFilter={colourFilter}
              loading={loading}
              onColourFilterChange={setColourFilter}
              onApplyFilter={handleFilter}
              onClearFilter={() => {
                setColourFilter('');
                if (token) void loadProducts(token, '');
              }}
              onRefresh={() => token && void loadProducts(token, colourFilter)}
            />
          </div>
        </main>
      )}
    </div>
  );
}
