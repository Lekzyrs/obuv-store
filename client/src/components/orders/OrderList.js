import React from 'react';
import OrderCard from './OrderCard';
import './OrderList.css';

const OrderList = ({ orders, onOrderClick, loading, error, onRetry }) => {
  if (error) {
    return (
      <div className="order-list-error">
        <p>Ошибка: {error}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn-retry">
            Попробовать снова
          </button>
        )}
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="order-list-empty">
        <p>Заказы не найдены</p>
      </div>
    );
  }

  return (
    <div className="order-list">
      {orders.map(order => (
        <OrderCard key={order._id} order={order} onClick={onOrderClick} />
      ))}
    </div>
  );
};

export default OrderList;
