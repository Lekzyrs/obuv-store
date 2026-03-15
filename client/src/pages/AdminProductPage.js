import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import ProductSearch from '../components/products/ProductSearch';
import ProductFilters from '../components/products/ProductFilters';
import ProductSort from '../components/products/ProductSort';
import AdminProductCard from '../components/products/AdminProductCard';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { useProducts } from '../hooks/useProducts';
import productService from '../services/product.service';
import './AdminProductPage.css'; // Исправлено имя файла

const AdminProductPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    supplier_id: 'all',
    category_id: 'all',
    inStock: 'all',
  });
  const [sort, setSort] = useState({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    product: null,
  });

  const { products, loading, error, updateFilters, reload } = useProducts({
    search: searchTerm,
    ...filters,
    ...sort,
  });

  useEffect(() => {
    updateFilters({
      search: searchTerm,
      ...filters,
      ...sort,
    });
  }, [searchTerm, filters, sort, updateFilters]);

  const handleSearch = term => {
    setSearchTerm(term);
  };

  const handleFilterChange = newFilters => {
    setFilters(newFilters);
  };

  const handleSortChange = newSort => {
    setSort(newSort);
  };

  const handleEdit = product => {
    navigate(`/admin/products/edit/${product._id}`);
  };

  const handleDeleteClick = product => {
    setDeleteDialog({
      isOpen: true,
      product,
    });
  };

  const handleDeleteConfirm = async () => {
    try {
      await productService.deleteProduct(deleteDialog.product._id);
      setDeleteDialog({ isOpen: false, product: null });
      reload();
    } catch (error) {
      alert(error.message || 'Ошибка при удалении товара');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ isOpen: false, product: null });
  };

  const handleAddProduct = () => {
    navigate('/admin/products/new');
  };

  if (loading && products.length === 0) {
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
        <button className="btn-add" onClick={handleAddProduct}>
          + Добавить товар
        </button>
      </div>

      <div className="admin-products-toolbar">
        <div className="toolbar-search">
          <ProductSearch onSearch={handleSearch} />
        </div>
        <div className="toolbar-sort">
          <ProductSort
            sortBy={sort.sortBy}
            sortOrder={sort.sortOrder}
            onSortChange={handleSortChange}
          />
        </div>
      </div>

      <div className="admin-products-layout">
        <aside className="admin-products-sidebar">
          <ProductFilters
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </aside>

        <main className="admin-products-content">
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!error && products.length === 0 && (
            <div className="no-products">
              <p>Товары не найдены</p>
              <button onClick={handleAddProduct} className="btn-add">
                Добавить первый товар
              </button>
            </div>
          )}

          <div className="products-list">
            {products.map(product => (
              <AdminProductCard
                key={product._id}
                product={product}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
              />
            ))}
          </div>
        </main>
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
