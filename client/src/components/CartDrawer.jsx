import { useEffect } from 'react';
import CartItem from './CartItem';
import CartSummary from './CartSummary';

export default function CartDrawer({
  open,
  items,
  summary,
  busyId,
  clearing,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="drawer-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside className="drawer">
        <div className="drawer-header">
          <h2>Your Cart ({summary?.totalItems || 0})</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            &times;
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <h3>Your cart is empty</h3>
              <p>Add a few products to see them here.</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={onClose}
              >
                Continue shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                busy={busyId === item.id || clearing}
                onUpdateQty={onUpdateQty}
                onRemove={onRemove}
              />
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <CartSummary summary={summary} />
            <div className="drawer-actions">
              <button
                type="button"
                className="btn-danger-outline"
                disabled={clearing}
                onClick={onClearCart}
              >
                {clearing ? 'Clearing...' : 'Clear Cart'}
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={clearing}
                onClick={onCheckout}
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
