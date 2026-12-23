export default function ProductCard({
  product,
  quantityInCart,
  busy,
  onAdd,
  onUpdateQty,
  onView,
}) {
  const originalPrice =
    product.discountPercentage > 0
      ? product.price / (1 - product.discountPercentage / 100)
      : null;

  const isLowStock = product.stock > 0 && product.stock <= 10;

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-thumb-btn"
        onClick={() => onView(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-thumb"
          loading="lazy"
        />
        {product.discountPercentage >= 5 && (
          <span className="discount-tag">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
      </button>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span className="rating">&#9733; {Number(product.rating).toFixed(1)}</span>
        </div>

        <button
          type="button"
          className="product-title"
          onClick={() => onView(product.id)}
        >
          {product.title}
        </button>

        <div className="product-price-row">
          <div>
            <span className="price">${Number(product.price).toFixed(2)}</span>
            {originalPrice && (
              <span className="old-price">${originalPrice.toFixed(2)}</span>
            )}
          </div>
          <span className={`stock-text ${isLowStock ? 'low' : ''}`}>
            {product.stock === 0
              ? 'Out of stock'
              : isLowStock
              ? `Only ${product.stock} left`
              : 'In stock'}
          </span>
        </div>

        <div className="card-actions">
          {quantityInCart > 0 ? (
            <div className="inline-qty">
              <button
                type="button"
                disabled={busy}
                onClick={() => onUpdateQty(product.id, quantityInCart - 1)}
                aria-label={`Decrease quantity of ${product.title}`}
              >
                &minus;
              </button>
              <span>{quantityInCart} in cart</span>
              <button
                type="button"
                disabled={busy || quantityInCart >= product.stock}
                onClick={() => onUpdateQty(product.id, quantityInCart + 1)}
                aria-label={`Increase quantity of ${product.title}`}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-primary"
              disabled={busy || product.stock === 0}
              onClick={() => onAdd(product.id, 1)}
            >
              Add to Cart
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onView(product.id)}
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
}
