import React from 'react';
import './ProductToolbar.css';

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Дата добавления' },
  { value: 'name', label: 'Название' },
  { value: 'stock_quantity', label: 'Кол-во на складе' },
  { value: 'price', label: 'Цена' },
];

const ProductToolbar = ({
  searchTerm,
  onSearchChange,
  supplierId,
  suppliers,
  onSupplierChange,
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderToggle,
}) => (
  <div className="product-toolbar">
    <input
      className="toolbar-search-input"
      type="text"
      placeholder="Поиск по названию, артикулу, описанию, поставщику..."
      value={searchTerm}
      onChange={e => onSearchChange(e.target.value)}
    />

    <select
      className="toolbar-supplier-select"
      value={supplierId}
      onChange={e => onSupplierChange(e.target.value)}
    >
      <option value="all">Все поставщики</option>
      {suppliers.map(s => (
        <option key={s._id} value={s._id}>
          {s.name}
        </option>
      ))}
    </select>

    <select
      className="toolbar-sort-select"
      value={sortBy}
      onChange={e => onSortByChange(e.target.value)}
    >
      {SORT_OPTIONS.map(o => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>

    <button
      className="toolbar-sort-order-btn"
      onClick={onSortOrderToggle}
      title={sortOrder === 'asc' ? 'По возрастанию' : 'По убыванию'}
    >
      {sortOrder === 'asc' ? '↑ Возр.' : '↓ Убыв.'}
    </button>
  </div>
);

export default ProductToolbar;
