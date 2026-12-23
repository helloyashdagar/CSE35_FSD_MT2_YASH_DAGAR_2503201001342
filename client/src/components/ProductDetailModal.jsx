import { useEffect, useState } from 'react';

export default function ProductDetailModal({
  product,
  loading,
  error,
  busy,
  onAdd,
  onClose,
}) {
  const [selectedImage, setSelectedImage] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedImage(product.images?.[0] || product.thumbnail);
      setQty(1);
    }
  }, [product]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const maxStock = product?.stock || 1;

  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
    >
      <div className="modal">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          &times;
        </button>

        {loading && <p>Loading product details...</p>}
        {error && <div className="alert-error">{error}</div>}

        {!loading && !error && product && (
          <div className="modal-grid">
            <div>
              <div className="modal-image-box">
                <img
                  src={selectedImage || product.thumbnail}
                  alt={product.title}
                  className="modal-image"
                />
              </div>

              {product.images?.length > 1 && (
                <div className="modal-thumbs">
                  {product.images.map((img) => (
                    <button
                      key={img}
                      type="button"
                      className={`modal-thumb-btn ${
                        selectedImage === img ? 'active' : ''
                      }`}
                      onClick={() => setSelectedImage(img)}
                    >
                      <img src={img} alt={product.title} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-info">
              <div className="product-meta">
                <span>{product.category}</span>
                <span className="rating">
                  &#9733; {Number(product.rating).toFixed(1)}
                </span>
              </div>

              <h2>{product.title}</h2>
              <p className="modal-desc">{product.description}</p>

              <div className="modal-tags">
                {product.brand && <span className="pill">{product.brand}</span>}
                <span className="pill">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
                {product.discountPercentage > 0 && (
                  <span className="pill">
                    {Math.round(product.discountPercentage)}% off
                  </span>
                )}
              </div>

              <div className="modal-price">
                <span className="price">${Number(product.price).toFixed(2)}</span>
                {product.discountPercentage > 0 && (
                  <span className="old-price">
                    $
                    {(
                      product.price /
                      (1 - product.discountPercentage / 100)
                    ).toFixed(2)}
                  </span>
                )}
              </div>

              <div className="modal-buy-row">
                <div className="qty-picker">
                  <button
                    type="button"
                    disabled={qty <= 1}
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    disabled={qty >= maxStock}
                    onClick={() => setQty((prev) => Math.min(maxStock, prev + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary"
                  disabled={busy || product.stock === 0}
                  onClick={async () => {
                    const ok = await onAdd(product.id, qty);
                    if (ok) onClose();
                  }}
                >
                  {busy ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
