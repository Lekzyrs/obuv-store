import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import OrderFilters from '../components/orders/OrderFilters';
import AdminOrderCard from '../components/orders/AdminOrderCard';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import orderService from '../services/order.service';
import './AdminOrdersPage.css';

const AdminOrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    dateFrom: '',
    dateTo: '',
  });
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    order: null,
  });

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.dateFrom) params.startDate = filters.dateFrom;
      if (filters.dateTo) params.endDate = filters.dateTo;

      const data = await orderService.getAllOrders(params);
      setOrders(data.orders || []);
    } catch (err) {
      setError('Ошибка при загрузке заказов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleFilterChange = newFilters => {
    setFilters(newFilters);
  };

  const handleAddOrder = () => {
    navigate('/admin/orders/new');
  };

  const handleEditOrder = order => {
    navigate(`/admin/orders/edit/${order._id}`);
  };

  const handleDeleteClick = order => {
    setDeleteDialog({
      isOpen: true,
      order,
    });
  };

  const handleDeleteConfirm = async () => {
    try {
      await orderService.deleteOrder(deleteDialog.order._id);
      setDeleteDialog({ isOpen: false, order: null });
      loadOrders();
    } catch (error) {
      alert(error.message || 'Ошибка при удалении заказа');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ isOpen: false, order: null });
  };

  if (loading && orders.length === 0) {
    return (
      <div className="admin-orders-page">
        <Header />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="admin-orders-page">
      <Header />

      <div className="admin-orders-header">
        <h1>Управление заказами</h1>
        <button className="btn-add" onClick={handleAddOrder}>
          + Добавить заказ
        </button>
      </div>

      <div className="admin-orders-layout">
        <aside className="admin-orders-sidebar">
          <OrderFilters filters={filters} onFilterChange={handleFilterChange} />
        </aside>

        <main className="admin-orders-content">
          {error && <ErrorMessage message={error} onRetry={loadOrders} />}

          {!error && orders.length === 0 && (
            <div className="no-orders">
              <p>Заказы не найдены</p>
              <button onClick={handleAddOrder} className="btn-add">
                Добавить первый заказ
              </button>
            </div>
          )}

          <div className="orders-list">
            {orders.map(order => (
              <AdminOrderCard
                key={order._id}
                order={order}
                onEdit={handleEditOrder}
                onDelete={handleDeleteClick}
              />
            ))}
          </div>
        </main>
      </div>

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Удаление заказа"
        message={`Вы уверены, что хотите удалить заказ №${deleteDialog.order?.order_number}?`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
};

export default AdminOrdersPage;
