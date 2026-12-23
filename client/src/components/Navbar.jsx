import SearchBar from './SearchBar';

export default function Navbar({
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  onResetHome,
  cartCount,
  onOpenCart,
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button type="button" className="brand" onClick={onResetHome}>
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </span>
          <span>ShopCart</span>
        </button>

        <div className="search-wrap">
          <SearchBar
            value={searchTerm}
            onChange={onSearchChange}
            onSubmit={onSearchSubmit}
            onClear={onClearSearch}
          />
        </div>

        <button
          type="button"
          className="cart-btn"
          onClick={onOpenCart}
          aria-label={`Open cart with ${cartCount} items`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span>Cart</span>
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
