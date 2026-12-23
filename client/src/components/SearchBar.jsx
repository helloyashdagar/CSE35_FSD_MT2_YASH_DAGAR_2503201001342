export default function SearchBar({ value, onChange, onSubmit, onClear }) {
  function handleFormSubmit(e) {
    e.preventDefault();
    onSubmit(value);
  }

  return (
    <form className="search-form" onSubmit={handleFormSubmit} role="search">
      <span className="search-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </span>
      <input
        type="text"
        className="search-input"
        placeholder="Search products (e.g. phone, laptop, perfume)"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search products"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          &times;
        </button>
      )}
      <button type="submit" className="search-submit">
        Search
      </button>
    </form>
  );
}
