import React from 'react';
import { getStatusColor, formatDate, formatPrice } from '../../utils/formatters';
import './OrderCard.css';

const OrderCard = ({ order, onClick }) => {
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
