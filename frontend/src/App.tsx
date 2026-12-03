import { Header } from './components/Header';
import { ProductList } from './components/ProductList';
import { CartPanel } from './components/CartPanel';
import { LoadProbePanel } from './components/LoadProbePanel';
import { useProducts } from './hooks/useProducts';
import { useCart } from './hooks/useCart';

/** Page layout; catalog and cart state are shared by several panels, so they are read here once. */
export function App() {
  const catalog = useProducts();
  const cart = useCart();
  return (
    <div className="app">
      <Header />
      <main>
        <div className="app__main">
          <ProductList
            items={catalog.items}
            loading={catalog.loading}
            error={catalog.error}
            onReload={catalog.reload}
            onAdd={(productId) => void cart.addItem(productId)}
            addDisabled={cart.loading}
          />
          <CartPanel cart={cart} />
        </div>
        <div className="app__probe">
          <LoadProbePanel products={catalog.products} />
        </div>
      </main>
    </div>
  );
}
