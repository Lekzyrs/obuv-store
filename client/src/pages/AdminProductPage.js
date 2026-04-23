import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import AdminProductCard from '../components/products/AdminProductCard';
import ProductToolbar from '../components/products/ProductToolbar';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { useProductSearch } from '../hooks/useProductSearch';
import productService from '../services/product.service';
import './AdminProductPage.css';

const AdminProductPage = () => {
  const navigate = useNavigate();
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, product: null });

  const {
    products,
    suppliers,
    loading,
    error,
    searchTerm, setSearchTerm,
    supplierId, setSupplierId,
    sortBy, setSortBy,
    sortOrder, toggleSortOrder,
    reload,
  } = useProductSearch();

  const handleDeleteClick = product => setDeleteDialog({ isOpen: true, product });
  const handleDeleteCancel = () => setDeleteDialog({ isOpen: false, product: null });

  const handleDeleteConfirm = async () => {
    try {
      await productService.deleteProduct(deleteDialog.product._id);
      setDeleteDialog({ isOpen: false, product: null });
      reload();
    } catch (err) {
      alert(err.message || 'Ошибка при удалении товара');
    }
  };

  if (loading) {
    return (
      <div className="admin-products-page">
        <Header />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="admin-products-page">
      <Header />

      <div className="admin-products-header">
        <h1>Управление товарами</h1>
        <button className="btn-add" onClick={() => navigate('/admin/products/new')}>
          + Добавить товар
        </button>
      </div>

      <ProductToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        supplierId={supplierId}
        suppliers={suppliers}
        onSupplierChange={setSupplierId}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortByChange={setSortBy}
        onSortOrderToggle={toggleSortOrder}
      />

      <div className="admin-products-content-area">
        {error && <ErrorMessage message={error} onRetry={reload} />}

        {!error && products.length === 0 && (
          <div className="no-products">
            <p>Товары не найдены</p>
            <button onClick={() => navigate('/admin/products/new')} className="btn-add">
              Добавить первый товар
            </button>
          </div>
        )}

        {!error && products.length > 0 && (
          <div className="products-list">
            {products.map(product => (
              <AdminProductCard
                key={product._id}
                product={product}
                onEdit={p => navigate(`/admin/products/edit/${p._id}`)}
                onDelete={handleDeleteClick}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Удаление товара"
        message={`Вы уверены, что хотите удалить товар "${deleteDialog.product?.name}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
};

export default AdminProductPage;
