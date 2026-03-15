import React from 'react';
import './ProductSort.css';

const ProductSort = ({ sortBy, sortOrder, onSortChange }) => {
  const sortOptions = [
    { value: 'name', label: 'По названию' },
    { value: 'price', label: 'По цене' },
    { value: 'stock_quantity', label: 'По количеству' },
    { value: 'discount', label: 'По скидке' },
    { value: 'createdAt', label: 'По дате добавления' },
  ];

  const handleSortByChange = e => {
    onSortChange({ sortBy: e.target.value, sortOrder });
  };

  const handleSortOrderChange = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    onSortChange({ sortBy, sortOrder: newOrder });
  };

  return (
    <div className="product-sort">
      <select
        className="sort-select"
        value={sortBy}
        onChange={handleSortByChange}
      >
        {sortOptions.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <button
        className="sort-order-btn"
        onClick={handleSortOrderChange}
        title={sortOrder === 'asc' ? 'По возрастанию' : 'По убыванию'}
      >
        {sortOrder === 'asc' ? '↑' : '↓'}
      </button>
    </div>
  );
};

export default ProductSort;
