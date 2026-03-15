import React from 'react';
import './AdminOrderCard.css';

const AdminOrderCard = ({ order, onEdit, onDelete }) => {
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
    if (!dateString) return 'Не указана';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Не указана';
      return date.toLocaleDateString('ru-RU');
    } catch {
      return 'Не указана';
    }
  };

  // Получаем адрес пункта выдачи
  const getPickupPointAddress = () => {
    if (order.pickup_point?.address) {
      return order.pickup_point.address;
    }
    if (order.pickup_point_id) {
      return `ID: ${order.pickup_point_id}`;
    }
    return 'Не указан';
  };

  // Получаем имя клиента
  const getClientName = () => {
    if (order.user?.full_name) {
      return order.user.full_name;
    }
    if (order.user_id) {
      return `Клиент ID: ${order.user_id}`;
    }
    return 'Не указан';
  };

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
          {/* Артикул заказа */}
          <div className="info-item full-width">
            <span className="info-label">АРТИКУЛ ЗАКАЗА:</span>
            <span className="info-value order-article">
              {order.order_article || 'Не указан'}
            </span>
          </div>

          {/* Адрес пункта выдачи */}
          <div className="info-item full-width">
            <span className="info-label">АДРЕС ПУНКТА ВЫДАЧИ:</span>
            <span className="info-value pickup-address">
              {getPickupPointAddress()}
            </span>
          </div>

          {/* Клиент */}
          <div className="info-item">
            <span className="info-label">КЛИЕНТ:</span>
            <span className="info-value">{getClientName()}</span>
          </div>

          {/* Статус заказа */}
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

          {/* Дата заказа */}
          <div className="info-item">
            <span className="info-label">ДАТА ЗАКАЗА:</span>
            <span className="info-value">{formatDate(order.order_date)}</span>
          </div>

          {/* Дата доставки */}
          <div className="info-item">
            <span className="info-label">ДАТА ДОСТАВКИ:</span>
            <span className="info-value">
              {formatDate(order.delivery_date)}
            </span>
          </div>

          {/* Код получения */}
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
