import React, { useState, useEffect, useRef } from "react";
import productService from "../../services/product.service";
import "./ProductFilters.css";

const ProductFilters = ({ filters, onFilterChange }) => {
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    supplier_id: filters.supplier_id || "all",
    category_id: filters.category_id || "all",
    inStock: filters.inStock || "all",
  });

  const timeoutRef = useRef(null);

  useEffect(() => {
    loadFilters();
  }, []);

  // Debounce для применения фильтров
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      onFilterChange(localFilters);
    }, 300);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [localFilters, onFilterChange]);

  const loadFilters = async () => {
    try {
      setLoading(true);
      const [suppliersData, categoriesData] = await Promise.all([
        productService.getSuppliers(),
        productService.getCategories(),
      ]);
      setSuppliers(suppliersData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Ошибка загрузки фильтров:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleReset = () => {
    setLocalFilters({
      supplier_id: "all",
      category_id: "all",
      inStock: "all",
    });
  };

  return (
    <div className="product-filters">
      <h3 className="filters-title">Фильтры</h3>

      <div className="filter-group">
        <label className="filter-label">Поставщик:</label>
        <select
          className="filter-select"
          value={localFilters.supplier_id}
          onChange={(e) => handleFilterChange("supplier_id", e.target.value)}
          disabled={loading}
        >
          <option value="all">Все поставщики</option>
          {suppliers.map((supplier) => (
            <option key={supplier._id} value={supplier._id}>
              {supplier.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Категория:</label>
        <select
          className="filter-select"
          value={localFilters.category_id}
          onChange={(e) => handleFilterChange("category_id", e.target.value)}
          disabled={loading}
        >
          <option value="all">Все категории</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Наличие:</label>
        <select
          className="filter-select"
          value={localFilters.inStock}
          onChange={(e) => handleFilterChange("inStock", e.target.value)}
        >
          <option value="all">Все товары</option>
          <option value="true">В наличии</option>
          <option value="false">Нет в наличии</option>
        </select>
      </div>

      <button className="filter-reset" onClick={handleReset}>
        Сбросить фильтры
      </button>
    </div>
  );
};

export default ProductFilters;
