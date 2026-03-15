import React, { useState, useEffect, useCallback, useMemo } from "react";
import Header from "../components/common/Header";
import ProductSearch from "../components/products/ProductSearch";
import ProductFilters from "../components/products/ProductFilters";
import ProductSort from "../components/products/ProductSort";
import ProductList from "../components/products/ProductList";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import { useProducts } from "../hooks/useProducts";
import "./ManagerProductsPage.css";

const ManagerProductsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    supplier_id: "all",
    category_id: "all",
    inStock: "all",
  });
  const [sort, setSort] = useState({
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const { products, loading, error, updateFilters, reload } = useProducts();

  // Формируем параметры запроса
  const queryParams = useMemo(
    () => ({
      search: searchTerm || undefined,
      ...filters,
      ...sort,
    }),
    [searchTerm, filters, sort],
  );

  // Загружаем товары при монтировании
  useEffect(() => {
    console.log("Первоначальная загрузка товаров");
    updateFilters(queryParams);
  }, [queryParams, updateFilters]); // Пустой массив зависимостей - только при монтировании

  // Обновляем товары при изменении параметров
  useEffect(() => {
    console.log("Обновление товаров с параметрами:", queryParams);
    updateFilters(queryParams);
  }, [queryParams, updateFilters]);

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const handleSortChange = useCallback((newSort) => {
    setSort(newSort);
  }, []);

  if (loading && products.length === 0) {
    return (
      <div className="manager-products-page">
        <Header />
        <div className="loading-container">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="manager-products-page">
      <Header />

      <div className="manager-products-header">
        <h1>Управление товарами (Менеджер)</h1>
      </div>

      <div className="manager-products-toolbar">
        <div className="toolbar-search">
          <ProductSearch searchTerm={searchTerm} onSearch={handleSearch} />
        </div>
        <div className="toolbar-sort">
          <ProductSort
            sortBy={sort.sortBy}
            sortOrder={sort.sortOrder}
            onSortChange={handleSortChange}
          />
        </div>
      </div>

      <div className="manager-products-layout">
        <aside className="manager-products-sidebar">
          <ProductFilters
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </aside>

        <main className="manager-products-content">
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!error && products.length === 0 && !loading && (
            <div className="no-products">
              <p>Товары не найдены</p>
              <button className="btn-reload" onClick={reload}>
                Обновить
              </button>
            </div>
          )}

          <ProductList
            products={products}
            loading={false}
            error={error}
            onRetry={reload}
          />
        </main>
      </div>
    </div>
  );
};

export default ManagerProductsPage;
