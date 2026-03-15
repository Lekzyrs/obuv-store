import React from 'react';
import './OrderFilters.css';

const OrderFilters = ({ filters, onFilterChange }) => {
  const orderStatuses = ['Новый', 'В обработке', 'Завершен', 'Отменен'];

  const handleStatusChange = e => {
    onFilterChange({ ...filters, status: e.target.value });
  };

  const handleDateChange = (type, value) => {
    onFilterChange({ ...filters, [type]: value });
  };

  const handleReset = () => {
    onFilterChange({
      status: 'all',
      dateFrom: '',
      dateTo: '',
    });
  };

  return (
    <div className="order-filters">
      <h3 className="filters-title">Фильтры заказов</h3>

      <div className="filter-group">
        <label className="filter-label">Статус:</label>
        <select
          className="filter-select"
          value={filters.status || 'all'}
          onChange={handleStatusChange}
        >
          <option value="all">Все статусы</option>
          {orderStatuses.map(status => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Дата с:</label>
        <input
          type="date"
          className="filter-input"
          value={filters.dateFrom || ''}
          onChange={e => handleDateChange('dateFrom', e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label className="filter-label">Дата по:</label>
        <input
          type="date"
          className="filter-input"
          value={filters.dateTo || ''}
          onChange={e => handleDateChange('dateTo', e.target.value)}
        />
      </div>

      <button className="filter-reset" onClick={handleReset}>
        Сбросить фильтры
      </button>
    </div>
  );
};

export default OrderFilters;
