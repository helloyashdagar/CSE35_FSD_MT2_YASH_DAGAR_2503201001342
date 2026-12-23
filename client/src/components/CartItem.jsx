export default function CartItem({ item, busy, onUpdateQty, onRemove }) {
  const lineTotal = (item.price * item.quantity).toFixed(2);

  return (
    <div className="cart-item">
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-info">
        <div className="cart-item-top">
          <div className="cart-item-title">{item.title}</div>
          <button
            type="button"
            className="remove-btn"
            disabled={busy}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title}`}
            title="Remove item"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>

        <div className="cart-item-unit">${Number(item.price).toFixed(2)} each</div>

        <div className="cart-item-bottom">
          <div className="cart-qty">
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateQty(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              &minus;
            </button>
            <span>{item.quantity}</span>
            <button
              type="button"
              disabled={busy || (item.stock > 0 && item.quantity >= item.stock)}
              onClick={() => onUpdateQty(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <span className="cart-item-total">${lineTotal}</span>
        </div>
      </div>
    </div>
  );
}
