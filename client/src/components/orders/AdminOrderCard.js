import React from 'react';
import { getStatusColor } from '../../utils/formatters';
import './AdminOrderCard.css';

const formatDate = dateString => {
  if (!dateString) return 'Не указана';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Не указана';
    return date.toLocaleDateString('ru-RU');
  } catch {
    return 'Не указана';
  }
};

const getPickupPointAddress = order => {
  if (order.pickup_point?.address) return order.pickup_point.address;
  if (order.pickup_point_id) return `ID: ${order.pickup_point_id}`;
  return 'Не указан';
};

const getClientName = order => {
  if (order.user?.full_name) return order.user.full_name;
  if (order.user_id) return `Клиент ID: ${order.user_id}`;
  return 'Не указан';
};

const AdminOrderCard = ({ order, onEdit, onDelete }) => {
  return (
    <div className="admin-order-card">
      <div className="admin-order-header">
        <div className="order-main-info">
          <span className="order-number">Заказ №{order.order_number}</span>
          <span
            className="order-status"
            style={{ backgroundColor: getStatusColor(order.status) }}
          >
            {order.status}
          </span>
        </div>

        <div className="order-actions">
          <button
            className="btn-edit"
            onClick={() => onEdit(order)}
            title="Редактировать"
          >
            ✎
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete(order)}
            title="Удалить"
          >
            ×
          </button>
        </div>
      </div>

      <div className="admin-order-content">
        <div className="order-info-grid">
          <div className="info-item full-width">
            <span className="info-label">АРТИКУЛ ЗАКАЗА:</span>
            <span className="info-value order-article">
              {order.order_article || 'Не указан'}
            </span>
          </div>

          <div className="info-item full-width">
            <span className="info-label">АДРЕС ПУНКТА ВЫДАЧИ:</span>
            <span className="info-value pickup-address">
              {getPickupPointAddress(order)}
            </span>
          </div>

          <div className="info-item">
            <span className="info-label">КЛИЕНТ:</span>
            <span className="info-value">{getClientName(order)}</span>
          </div>

          <div className="info-item">
            <span className="info-label">СТАТУС ЗАКАЗА:</span>
            <span className="info-value">
              <span
                className="status-badge"
                style={{ backgroundColor: getStatusColor(order.status) }}
              >
                {order.status}
              </span>
            </span>
          </div>

          <div className="info-item">
            <span className="info-label">ДАТА ЗАКАЗА:</span>
            <span className="info-value">{formatDate(order.order_date)}</span>
          </div>

          <div className="info-item">
            <span className="info-label">ДАТА ДОСТАВКИ:</span>
            <span className="info-value">
              {formatDate(order.delivery_date)}
            </span>
          </div>

          <div className="info-item">
            <span className="info-label">КОД ПОЛУЧЕНИЯ:</span>
            <span className="info-value pickup-code">
              {order.pickup_code || '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderCard;
