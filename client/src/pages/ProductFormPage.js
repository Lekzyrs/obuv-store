import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import LoadingSpinner from '../components/common/LoadingSpinner';
import productService from '../services/product.service';
import { DEFAULT_IMAGE } from '../utils/constants';
import './ProductFormPage.css';

const SelectField = ({ id, label, value, options, error, onChange, required }) => (
  <div className="form-group">
    <label htmlFor={id}>{label}{required ? ' *' : ''}</label>
    <select
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      className={error ? 'error' : ''}
    >
      <option value="">Выберите {label.toLowerCase()}</option>
      {options.map(opt => (
        <option key={opt._id} value={opt._id}>{opt.name}</option>
      ))}
    </select>
    {error && <span className="error-message">{error}</span>}
  </div>
);

const NumberField = ({ id, label, value, error, onChange, required, step, min, max }) => (
  <div className="form-group">
    <label htmlFor={id}>{label}{required ? ' *' : ''}</label>
    <input
      type="number"
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      className={error ? 'error' : ''}
      step={step}
      min={min}
      max={max}
    />
    {error && <span className="error-message">{error}</span>}
  </div>
);

const ProductFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    article: '',
    name: '',
    category_id: '',
    manufacturer_id: '',
    supplier_id: '',
    price: '',
    unit: 'шт.',
    stock_quantity: '',
    discount: '0',
    description: '',
    image_url: 'picture.png',
  });

  const [errors, setErrors] = useState({});

  // Загрузка товара - мемоизируем функцию
  const loadProduct = useCallback(async () => {
    if (!isEditMode) return;

    try {
      setLoading(true);
      const product = await productService.getProductById(id);
      setFormData({
        article: product.article || '',
        name: product.name || '',
        category_id: product.category_id || '',
        manufacturer_id: product.manufacturer_id || '',
        supplier_id: product.supplier_id || '',
        price: product.price || '',
        unit: product.unit || 'шт.',
        stock_quantity: product.stock_quantity || '',
        discount: product.discount || '0',
        description: product.description || '',
        image_url: product.image_url || 'picture.png',
      });
      if (product.image_url && product.image_url !== 'picture.png') {
        setImagePreview(
          `http://localhost:5001/uploads/products/${product.image_url}`,
        );
      }
    } catch (error) {
      setError('Ошибка загрузки товара');
    } finally {
      setLoading(false);
    }
  }, [id, isEditMode]);

  // Загрузка справочников
  const loadReferences = useCallback(async () => {
    try {
      setLoading(true);
      const [categoriesData, suppliersData, manufacturersData] =
        await Promise.all([
          productService.getCategories(),
          productService.getSuppliers(),
          productService.getManufacturers(),
        ]);
      setCategories(categoriesData);
      setSuppliers(suppliersData);
      setManufacturers(manufacturersData);
    } catch (error) {
      setError('Ошибка загрузки справочников');
    } finally {
      setLoading(false);
    }
  }, []);

  // useEffect с правильными зависимостями
  useEffect(() => {
    loadReferences();
    if (isEditMode) {
      loadProduct();
    }
  }, [id, isEditMode, loadReferences, loadProduct]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.article.trim()) {
      newErrors.article = 'Артикул обязателен';
    } else if (!/^[A-Z0-9]+$/.test(formData.article)) {
      newErrors.article =
        'Артикул должен содержать только заглавные буквы и цифры';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Наименование обязательно';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'Выберите категорию';
    }

    if (!formData.manufacturer_id) {
      newErrors.manufacturer_id = 'Выберите производителя';
    }

    if (!formData.supplier_id) {
      newErrors.supplier_id = 'Выберите поставщика';
    }

    if (!formData.price) {
      newErrors.price = 'Цена обязательна';
    } else if (parseFloat(formData.price) < 0) {
      newErrors.price = 'Цена не может быть отрицательной';
    }

    if (!formData.stock_quantity && formData.stock_quantity !== 0) {
      newErrors.stock_quantity = 'Количество обязательно';
    } else if (parseInt(formData.stock_quantity) < 0) {
      newErrors.stock_quantity = 'Количество не может быть отрицательным';
    }

    if (
      formData.discount &&
      (parseInt(formData.discount) < 0 || parseInt(formData.discount) > 100)
    ) {
      newErrors.discount = 'Скидка должна быть от 0 до 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Очищаем ошибку для поля
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleImageChange = e => {
    const file = e.target.files[0];
    if (file) {
      // Проверка типа файла
      if (!file.type.match('image.*')) {
        alert('Пожалуйста, выберите изображение');
        return;
      }

      // Проверка размера файла (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Размер файла не должен превышать 5MB');
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError(null);

      // Подготовка данных с правильными типами
      const productData = {
        article: formData.article,
        name: formData.name,
        category_id: formData.category_id,
        manufacturer_id: formData.manufacturer_id,
        supplier_id: formData.supplier_id,
        price: Number(formData.price), // Явное преобразование в число
        unit: formData.unit || 'шт.',
        stock_quantity: Number(formData.stock_quantity), // Явное преобразование в число
        discount: Number(formData.discount) || 0, // Явное преобразование в число
        description: formData.description || '',
        image_url: formData.image_url || 'picture.png',
      };

      console.log('Отправляемые данные:', productData);

      let savedProduct;
      if (isEditMode) {
        savedProduct = await productService.updateProduct(id, productData);
      } else {
        savedProduct = await productService.createProduct(productData);
      }

      if (imageFile) {
        await productService.uploadProductImage(
          savedProduct.product._id,
          imageFile,
        );
      }

      navigate('/admin/products');
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      setError(error.message || 'Ошибка при сохранении товара');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="product-form-page">
        <Header />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="product-form-page">
      <Header />

      <div className="form-container">
        <div className="form-header">
          <h1>{isEditMode ? 'Редактирование товара' : 'Добавление товара'}</h1>
          <button
            className="btn-back"
            onClick={() => navigate('/admin/products')}
          >
            ← Назад
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-layout">
            <div className="form-main">
              <div className="form-group">
                <label htmlFor="article">Артикул *</label>
                <input
                  type="text"
                  id="article"
                  name="article"
                  value={formData.article}
                  onChange={handleInputChange}
                  className={errors.article ? 'error' : ''}
                  disabled={isEditMode}
                />
                {errors.article && (
                  <span className="error-message">{errors.article}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="name">Наименование *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={errors.name ? 'error' : ''}
                />
                {errors.name && (
                  <span className="error-message">{errors.name}</span>
                )}
              </div>

              <div className="form-row">
                <SelectField
                  id="category_id"
                  label="Категория"
                  value={formData.category_id}
                  options={categories}
                  error={errors.category_id}
                  onChange={handleInputChange}
                  required
                />

                <SelectField
                  id="manufacturer_id"
                  label="Производитель"
                  value={formData.manufacturer_id}
                  options={manufacturers}
                  error={errors.manufacturer_id}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-row">
                <SelectField
                  id="supplier_id"
                  label="Поставщик"
                  value={formData.supplier_id}
                  options={suppliers}
                  error={errors.supplier_id}
                  onChange={handleInputChange}
                  required
                />

                <div className="form-group">
                  <label htmlFor="unit">Единица измерения</label>
                  <input
                    type="text"
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <NumberField
                  id="price"
                  label="Цена"
                  value={formData.price}
                  error={errors.price}
                  onChange={handleInputChange}
                  required
                  step="0.01"
                  min="0"
                />
                <NumberField
                  id="stock_quantity"
                  label="Количество"
                  value={formData.stock_quantity}
                  error={errors.stock_quantity}
                  onChange={handleInputChange}
                  required
                  step="1"
                  min="0"
                />
                <NumberField
                  id="discount"
                  label="Скидка %"
                  value={formData.discount}
                  error={errors.discount}
                  onChange={handleInputChange}
                  step="1"
                  min="0"
                  max="100"
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Описание</label>
                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  value={formData.description}
                  onChange={handleInputChange}
                ></textarea>
              </div>
            </div>

            <div className="form-sidebar">
              <div className="image-upload-section">
                <h3>Изображение товара</h3>
                <div className="image-preview">
                  <img
                    src={
                      imagePreview ||
                      (formData.image_url !== 'picture.png'
                        ? `http://localhost:5001/uploads/products/${formData.image_url}`
                        : DEFAULT_IMAGE)
                    }
                    alt="Превью"
                  />
                </div>
                <input
                  type="file"
                  id="image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="image-input"
                />
                <p className="image-hint">
                  Рекомендуемый размер: 300x200 пикселей
                </p>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/admin/products')}
            >
              Отмена
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Сохранение...' : isEditMode ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormPage;
