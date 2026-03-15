import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/common/Header';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import orderService from '../services/order.service';
import './ManagerOrdersPage.css';

const ManagerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  // Используем useCallback для мемоизации функции
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const data = await orderService.getAllOrders(params);
      setOrders(data.orders || []);
    } catch (err) {
      setError('Ошибка при загрузке заказов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]); // loadOrders зависит от statusFilter

  useEffect(() => {
    loadOrders();
  }, [loadOrders]); // Зависимость от loadOrders

  const handleStatusChange = e => {
    setStatusFilter(e.target.value);
  };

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
      maximumFractionDigits: 2,
    }).format(price || 0);
  };

  if (loading && orders.length === 0) {
    return (
      <div className="manager-orders-page">
        <Header />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="manager-orders-page">
      <Header />

      <div className="orders-header">
        <h1>Управление заказами</h1>

        <div className="orders-filter">
          <label htmlFor="statusFilter">Статус:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={handleStatusChange}
          >
            <option value="all">Все заказы</option>
            <option value="Новый">Новые</option>
            <option value="В обработке">В обработке</option>
            <option value="Завершен">Завершенные</option>
            <option value="Отменен">Отмененные</option>
          </select>
        </div>
      </div>

      <div className="orders-content">
        {error && <ErrorMessage message={error} onRetry={loadOrders} />}

        {!error && orders.length === 0 && (
          <div className="no-orders">
            <p>Заказы не найдены</p>
          </div>
        )}

        {orders.length > 0 && (
          <div className="orders-table">
            <div className="orders-table-header">
              <div>№ заказа</div>
              <div>Дата</div>
              <div>Клиент</div>
              <div>Статус</div>
              <div>Сумма</div>
              <div>Код получения</div>
            </div>

            {orders.map(order => (
              <div key={order._id} className="orders-table-row">
                <div>{order.order_number}</div>
                <div>{formatDate(order.order_date)}</div>
                <div>{order.user?.full_name || 'Не указан'}</div>
                <div>
                  <span
                    className="order-status"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status}
                  </span>
                </div>
                <div>{formatPrice(order.total_amount)}</div>
                <div>{order.pickup_code || '—'}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerOrdersPage;
