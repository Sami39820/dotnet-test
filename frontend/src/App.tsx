import { useEffect, useState } from 'react';
import {
  checkHealth,
  createProduct,
  getProducts,
  login,
  type Product,
} from './api';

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
      loadProducts(token, colourFilter);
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
    <div className="app">
      <header>
        <h1>Products Catalogue</h1>
        <p className="health">API health: <strong>{healthStatus}</strong></p>
      </header>

      {error && <div className="error">{error}</div>}

      {!token ? (
        <section className="card">
          <h2>Sign in</h2>
          <form onSubmit={handleLogin}>
            <label>
              Username
              <input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="hint">Demo users: admin / Admin123! or demo / Demo123!</p>
        </section>
      ) : (
        <>
          <div className="toolbar">
            <button type="button" onClick={handleLogout}>Sign out</button>
          </div>

          <section className="card">
            <h2>Create product</h2>
            <form onSubmit={handleCreateProduct}>
              <label>
                Name
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label>
                Colour
                <input value={colour} onChange={(e) => setColour(e.target.value)} required />
              </label>
              <label>
                Price
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </label>
              <button type="submit" disabled={loading}>Create</button>
            </form>
          </section>

          <section className="card">
            <h2>Products</h2>
            <form className="filter" onSubmit={handleFilter}>
              <label>
                Filter by colour
                <input
                  value={colourFilter}
                  onChange={(e) => setColourFilter(e.target.value)}
                  placeholder="e.g. Red"
                />
              </label>
              <button type="submit" disabled={loading}>Apply filter</button>
              <button
                type="button"
                onClick={() => {
                  setColourFilter('');
                  if (token) loadProducts(token, '');
                }}
              >
                Clear
              </button>
            </form>

            {loading && <p>Loading...</p>}
            {!loading && products.length === 0 && <p>No products found.</p>}
            {!loading && products.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Colour</th>
                    <th>Price</th>
                    <th>Created (UTC)</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.colour}</td>
                      <td>£{product.price.toFixed(2)}</td>
                      <td>{new Date(product.createdAtUtc).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </div>
  );
}
