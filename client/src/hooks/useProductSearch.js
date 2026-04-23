import { useState, useEffect, useMemo, useCallback } from 'react';
import productService from '../services/product.service';

const TEXT_FIELDS = ['name', 'article', 'description', 'unit'];
const RELATION_FIELDS = ['supplier', 'category', 'manufacturer'];

const matchesSearch = (product, term) => {
  const t = term.toLowerCase();
  for (const field of TEXT_FIELDS) {
    if (product[field]?.toLowerCase().includes(t)) return true;
  }
  for (const rel of RELATION_FIELDS) {
    if (product[rel]?.name?.toLowerCase().includes(t)) return true;
  }
  return false;
};

const compareProducts = (a, b, sortBy, sortOrder) => {
  let aVal, bVal;
  if (sortBy === 'stock_quantity') { aVal = a.stock_quantity ?? 0; bVal = b.stock_quantity ?? 0; }
  else if (sortBy === 'price') { aVal = a.price ?? 0; bVal = b.price ?? 0; }
  else if (sortBy === 'name') { aVal = a.name ?? ''; bVal = b.name ?? ''; }
  else { aVal = new Date(a.createdAt ?? 0); bVal = new Date(b.createdAt ?? 0); }

  const dir = sortOrder === 'asc' ? 1 : -1;
  if (typeof aVal === 'string') return dir * aVal.localeCompare(bVal, 'ru');
  return dir * (aVal - bVal);
};

export const useProductSearch = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [supplierId, setSupplierId] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, suppliersData] = await Promise.all([
        productService.getAllProducts({ limit: 10000 }),
        productService.getSuppliers(),
      ]);
      setAllProducts(data.products ?? []);
      setSuppliers(suppliersData ?? []);
    } catch (err) {
      setError(err.message ?? 'Ошибка при загрузке товаров');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const products = useMemo(() => {
    let result = allProducts;

    if (supplierId !== 'all') {
      result = result.filter(p => {
        const id = p.supplier_id?._id ?? p.supplier_id;
        return String(id) === String(supplierId);
      });
    }

    const term = searchTerm.trim();
    if (term) {
      result = result.filter(p => matchesSearch(p, term));
    }

    return [...result].sort((a, b) => compareProducts(a, b, sortBy, sortOrder));
  }, [allProducts, supplierId, searchTerm, sortBy, sortOrder]);

  const toggleSortOrder = useCallback(() => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
  }, []);

  return {
    products,
    suppliers,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    supplierId,
    setSupplierId,
    sortBy,
    setSortBy,
    sortOrder,
    toggleSortOrder,
    reload: fetchAll,
  };
};
