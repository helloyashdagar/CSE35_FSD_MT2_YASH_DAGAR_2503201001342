import ProductCard from './ProductCard';

export default function ProductList({
  products,
  loading,
  cartItems,
  busyId,
  activeQuery,
  onClearSearch,
  onAdd,
  onUpdateQty,
  onView,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-busy="true">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton-img" />
            <div className="skeleton-lines">
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <h3>No products found</h3>
        <p>
          {activeQuery
            ? `Nothing matched "${activeQuery}". Try a different keyword.`
            : 'No products are available right now.'}
        </p>
        {activeQuery && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onClearSearch}
          >
            Show all products
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => {
        const cartMatch = cartItems.find((item) => item.id === product.id);
        return (
          <ProductCard
            key={product.id}
            product={product}
            quantityInCart={cartMatch ? cartMatch.quantity : 0}
            busy={busyId === product.id}
            onAdd={onAdd}
            onUpdateQty={onUpdateQty}
            onView={onView}
          />
        );
      })}
    </div>
  );
}
