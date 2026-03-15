import React, { useCallback } from "react";
import "./ProductSearch.css";

const ProductSearch = ({
  searchTerm,
  onSearch,
  placeholder = "Поиск товаров...",
}) => {
  const handleChange = useCallback(
    (e) => {
      const value = e.target.value;
      onSearch(value);
    },
    [onSearch],
  );

  const handleClear = useCallback(() => {
    onSearch("");
  }, [onSearch]);

  return (
    <div className="product-search">
      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleChange}
        />
        {searchTerm && (
          <button className="search-clear" onClick={handleClear}>
            ×
          </button>
        )}
        <span className="search-icon">🔍</span>
      </div>
      <div className="search-hint">Поиск по названию, описанию и артикулу</div>
    </div>
  );
};

export default ProductSearch;
