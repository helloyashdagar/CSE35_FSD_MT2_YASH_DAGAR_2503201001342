import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToCart,
  clearCart,
  deleteCartItem,
  getCart,
  getCartSummary,
  getProductById,
  getProducts,
  searchProducts,
  updateCartItem,
} from './api';
import Navbar from './components/Navbar';
import ProductList from './components/ProductList';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [clearingCart, setClearingCart] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const refreshSummary = useCallback(async () => {
    const summary = await getCartSummary();
    setCartSummary(summary);
  }, []);

  const loadProducts = useCallback(async (query = '') => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const trimmed = query.trim();
      const data = trimmed ? await searchProducts(trimmed) : await getProducts();
      setProducts(data.products || []);
      setActiveQuery(trimmed);
      setSelectedCategory('all');
    } catch (err) {
      setProductsError(
        err.message || 'Unable to reach the backend server. Make sure it is running.'
      );
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const loadCart = useCallback(async () => {
    try {
      const data = await getCart();
      setCartItems(data.items || []);
      await refreshSummary();
    } catch (err) {
      console.error('Could not load cart:', err.message);
    }
  }, [refreshSummary]);

  useEffect(() => {
    loadProducts('');
    loadCart();
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [loadProducts, loadCart]);

  // Refetch summary whenever the drawer opens so GET /cart/summary stays fresh
  useEffect(() => {
    if (cartOpen) {
      refreshSummary().catch((err) => {
        showToast(err.message, 'error');
      });
    }
  }, [cartOpen, refreshSummary, showToast]);

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(unique)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    let list =
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.category === selectedCategory);

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating-desc') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, selectedCategory, sortBy]);

  async function handleAddToCart(productId, quantity = 1) {
    setBusyId(productId);
    try {
      const data = await addToCart(productId, quantity);
      setCartItems(data.items || []);
      await refreshSummary();
      showToast('Added to cart');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdateQty(productId, quantity) {
    setBusyId(productId);
    try {
      const data = await updateCartItem(productId, quantity);
      setCartItems(data.items || []);
      await refreshSummary();
      if (quantity === 0) {
        showToast('Item removed from cart');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemoveItem(productId) {
    setBusyId(productId);
    try {
      const data = await deleteCartItem(productId);
      setCartItems(data.items || []);
      await refreshSummary();
      showToast('Item removed from cart');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleClearCart() {
    setClearingCart(true);
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      await refreshSummary();
      showToast('Cart cleared');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setClearingCart(false);
    }
  }

  async function handleCheckout() {
    try {
      const total = cartSummary?.total ?? 0;
      const data = await clearCart();
      setCartItems(data.items || []);
      await refreshSummary();
      setCartOpen(false);
      showToast(`Order placed! Total charged: $${Number(total).toFixed(2)}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleViewProduct(id) {
    setModalOpen(true);
    setModalProduct(null);
    setModalError('');
    setModalLoading(true);
    try {
      const data = await getProductById(id);
      setModalProduct(data);
    } catch (err) {
      setModalError(err.message || 'Could not load product details');
    } finally {
      setModalLoading(false);
    }
  }

  function handleClearSearch() {
    setSearchTerm('');
    loadProducts('');
  }

  function handleResetHome() {
    setSearchTerm('');
    setSortBy('default');
    setSelectedCategory('all');
    loadProducts('');
  }

  return (
    <div>
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={loadProducts}
        onClearSearch={handleClearSearch}
        onResetHome={handleResetHome}
        cartCount={cartSummary?.totalItems || 0}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="container">
        <div className="toolbar">
          <div>
            <h1 className="page-title">
              {activeQuery ? `Results for "${activeQuery}"` : 'All Products'}
            </h1>
            <p className="page-subtitle">
              {loadingProducts
                ? 'Loading catalog...'
                : `${visibleProducts.length} product${
                    visibleProducts.length === 1 ? '' : 's'
                  }`}
            </p>
          </div>

          <div className="toolbar-controls">
            <select
              className="select-input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all'
                    ? 'All categories'
                    : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>

            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="default">Sort: Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: Highest</option>
            </select>
          </div>
        </div>

        {productsError && (
          <div className="alert-error" role="alert">
            <span>{productsError}</span>
            <button
              type="button"
              className="btn-retry"
              onClick={() => loadProducts(activeQuery)}
            >
              Retry
            </button>
          </div>
        )}

        <ProductList
          products={visibleProducts}
          loading={loadingProducts}
          cartItems={cartItems}
          busyId={busyId}
          activeQuery={activeQuery}
          onClearSearch={handleClearSearch}
          onAdd={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onView={handleViewProduct}
        />
      </main>

      <footer className="footer">
        ShopCart &middot; React + Express FSD Practical
      </footer>

      {modalOpen && (
        <ProductDetailModal
          product={modalProduct}
          loading={modalLoading}
          error={modalError}
          busy={modalProduct ? busyId === modalProduct.id : false}
          onAdd={handleAddToCart}
          onClose={() => setModalOpen(false)}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        summary={cartSummary}
        busyId={busyId}
        clearing={clearingCart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      {toast && (
        <div
          className={`toast ${toast.type === 'error' ? 'error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
