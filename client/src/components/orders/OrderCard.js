import React from 'react';
import './OrderCard.css';

const OrderCard = ({ order, onClick }) => {
  const getStatusColor = status => {
    switch (status) {
      case 'Новый':
        return '#2196f3';
      case 'В обработке':
        return '#ff9800';
      case 'Завершен':
        return '#4caf50';
      case 'Отменен':
        return '#f44336';
      default:
        return '#999';
    }
  };

  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const formatPrice = price => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(price || 0);
  };

  return (
    <div className="order-card" onClick={() => onClick(order)}>
      <div className="order-header">
        <span className="order-number">Заказ №{order.order_number}</span>
        <span
          className="order-status"
          style={{ backgroundColor: getStatusColor(order.status) }}
        >
          {order.status}
        </span>
      </div>

      <div className="order-info">
        <div className="order-info-row">
          <span className="info-label">Дата:</span>
          <span>{formatDate(order.order_date)}</span>
        </div>

        <div className="order-info-row">
          <span className="info-label">Клиент:</span>
          <span>{order.user?.full_name || 'Не указан'}</span>
        </div>

        <div className="order-info-row">
          <span className="info-label">Сумма:</span>
          <span className="order-amount">
            {formatPrice(order.total_amount)}
          </span>
        </div>

        <div className="order-info-row">
          <span className="info-label">Код:</span>
          <span className="pickup-code">{order.pickup_code || '—'}</span>
        </div>
      </div>

      {order.delivery_date && (
        <div className="order-footer">
          Доставка: {formatDate(order.delivery_date)}
        </div>
      )}
    </div>
  );
};

export default OrderCard;
