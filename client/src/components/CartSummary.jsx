export default function CartSummary({ summary }) {
  if (!summary) return null;

  return (
    <div className="summary-box">
      <div className="summary-title">Order Summary</div>

      <div className="summary-row">
        <span>
          Items ({summary.totalItems} total, {summary.uniqueItems} unique)
        </span>
        <span>${Number(summary.subtotal).toFixed(2)}</span>
      </div>

      {summary.discount > 0 && (
        <div className="summary-row discount">
          <span>Discount (10% off $100+)</span>
          <span>-${Number(summary.discount).toFixed(2)}</span>
        </div>
      )}

      <div className="summary-row">
        <span>Tax (5%)</span>
        <span>${Number(summary.tax).toFixed(2)}</span>
      </div>

      <div className="summary-row">
        <span>Shipping</span>
        <span>
          {summary.shipping === 0
            ? 'Free'
            : `$${Number(summary.shipping).toFixed(2)}`}
        </span>
      </div>

      <div className="summary-row total">
        <span>Total</span>
        <span>${Number(summary.total).toFixed(2)}</span>
      </div>

      {summary.subtotal > 0 && summary.subtotal < 100 && (
        <p className="summary-note">
          Add ${(100 - summary.subtotal).toFixed(2)} more for 10% off.
        </p>
      )}
    </div>
  );
}
