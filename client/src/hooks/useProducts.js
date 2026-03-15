import { useState, useCallback, useRef, useEffect } from "react";
import productService from "../services/product.service";

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const updateFilters = useCallback(async (newFilters) => {
    // Отменяем предыдущий запрос
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Создаем новый контроллер
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setLoading(true);
      setError(null);

      console.log("🔍 Запрос товаров с фильтрами:", newFilters);

      const data = await productService.getAllProducts(newFilters, {
        signal: abortController.signal,
      });

      if (isMountedRef.current && !abortController.signal.aborted) {
        console.log("✅ Получены товары:", data);

        // Проверяем структуру данных
        const productsList = data.products || data.data || data || [];

        if (Array.isArray(productsList)) {
          setProducts(productsList);
          setPagination(
            data.pagination || {
              currentPage: 1,
              totalPages: 1,
              totalItems: productsList.length,
            },
          );
          console.log(`📦 Загружено ${productsList.length} товаров`);
        } else {
          console.error(
            "❌ Полученные данные не являются массивом:",
            productsList,
          );
          setProducts([]);
        }
      }
    } catch (err) {
      if (err.name === "AbortError" || err.code === "ERR_CANCELED") {
        console.log("⏹️ Запрос отменен");
        return;
      }
      console.error("❌ Ошибка загрузки товаров:", err);
      if (isMountedRef.current) {
        setError(err.message || "Ошибка при загрузке товаров");
      }
    } finally {
      if (isMountedRef.current && !abortController.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const reload = useCallback(() => {
    console.log("🔄 Перезагрузка товаров");
    updateFilters({});
  }, [updateFilters]);

  return {
    products,
    loading,
    error,
    pagination,
    updateFilters,
    reload,
  };
};
