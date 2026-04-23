import React from 'react';
import Header from '../components/common/Header';
import ProductList from '../components/products/ProductList';
import ProductToolbar from '../components/products/ProductToolbar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { useProductSearch } from '../hooks/useProductSearch';
import './ManagerProductsPage.css';

const ManagerProductsPage = () => {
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

  if (loading) {
    return (
      <div className="manager-products-page">
        <Header />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="manager-products-page">
      <Header />

      <div className="manager-products-header">
        <h1>Управление товарами (Менеджер)</h1>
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

      <div className="manager-products-content-area">
        {error && <ErrorMessage message={error} onRetry={reload} />}

        {!error && (
          <ProductList
            products={products}
            loading={false}
            error={null}
            onRetry={reload}
          />
        )}
      </div>
    </div>
  );
};

export default ManagerProductsPage;
