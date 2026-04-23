import React, { useState, useEffect, useRef } from "react";
import productService from "../../services/product.service";
import "./ProductFilters.css";

const FilterSelect = ({ label, field, value, options, allLabel, loading, onChange }) => (
  <div className="filter-group">
    <label className="filter-label">{label}:</label>
    <select
      className="filter-select"
      value={value}
      onChange={(e) => onChange(field, e.target.value)}
      disabled={loading}
    >
      <option value="all">{allLabel}</option>
      {options.map((opt) => (
        <option key={opt._id} value={opt._id}>
          {opt.name}
        </option>
      ))}
    </select>
  </div>
);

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
  const isMountedRef = useRef(false);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      return;
    }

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

      <FilterSelect
        label="Поставщик"
        field="supplier_id"
        value={localFilters.supplier_id}
        options={suppliers}
        allLabel="Все поставщики"
        loading={loading}
        onChange={handleFilterChange}
      />

      <FilterSelect
        label="Категория"
        field="category_id"
        value={localFilters.category_id}
        options={categories}
        allLabel="Все категории"
        loading={loading}
        onChange={handleFilterChange}
      />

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
