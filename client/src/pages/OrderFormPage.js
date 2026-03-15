import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import LoadingSpinner from '../components/common/LoadingSpinner';
import orderService from '../services/order.service';
import productService from '../services/product.service';
import './OrderFormPage.css';

const OrderFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [pickupPoints, setPickupPoints] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [validationErrors, setValidationErrors] = useState({});

  const [formData, setFormData] = useState({
    order_number: '',
    order_article: '',
    order_date: new Date().toISOString().split('T')[0],
    delivery_date: '',
    pickup_point_id: '',
    user_id: '',
    pickup_code: '',
    status: 'Новый',
    total_amount: 0,
  });

  // Загрузка товаров
  const loadProducts = useCallback(async () => {
    try {
      const data = await productService.getAllProducts({ limit: 100 });
      setProducts(data.products || []);
    } catch (error) {
      console.error('Ошибка загрузки товаров:', error);
    }
  }, []);

  // Загрузка пользователей с реальными ID из базы
  const loadUsers = useCallback(async () => {
    try {
      // Здесь должен быть запрос к API для получения пользователей
      // Пока используем реальные ID из базы данных
      setUsers([
        {
          _id: '67c5a2d1f47a6b8e9c3d4e5f',
          full_name: 'Степанов Михаил Артёмович',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e60',
          full_name: 'Никифорова Весения Николаевна',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e61',
          full_name: 'Сазонов Руслан Германович',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e62',
          full_name: 'Одинцов Серафим Артёмович',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e63',
          full_name: 'Ворсин Петр Евгеньевич',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e64',
          full_name: 'Старикова Елена Павловна',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e65',
          full_name: 'Михайлюк Анна Вячеславовна',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4e66',
          full_name: 'Ситдикова Елена Анатольевна',
        },
      ]);
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error);
    }
  }, []);

  // Загрузка пунктов выдачи с реальными ID из базы
  const loadPickupPoints = useCallback(async () => {
    try {
      setPickupPoints([
        {
          _id: '67c5a2d1f47a6b8e9c3d4f01',
          address: '420151, г. Лесной, ул. Вишневая, 32',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f02',
          address: '125061, г. Лесной, ул. Подгорная, 8',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f03',
          address: '630370, г. Лесной, ул. Шоссейная, 24',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f04',
          address: '400562, г. Лесной, ул. Зеленая, 32',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f05',
          address: '614510, г. Лесной, ул. Маяковского, 47',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f06',
          address: '410542, г. Лесной, ул. Светлая, 46',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f07',
          address: '620839, г. Лесной, ул. Цветочная, 8',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f08',
          address: '443890, г. Лесной, ул. Коммунистическая, 1',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f09',
          address: '603379, г. Лесной, ул. Спортивная, 46',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f10',
          address: '603721, г. Лесной, ул. Гоголя, 41',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f11',
          address: '410172, г. Лесной, ул. Северная, 13',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f12',
          address: '614611, г. Лесной, ул. Молодежная, 50',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f13',
          address: '454311, г.Лесной, ул. Новая, 19',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f14',
          address: '660007, г.Лесной, ул. Октябрьская, 19',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f15',
          address: '603036, г. Лесной, ул. Садовая, 4',
        },
        {
          _id: '67c5a2d1f47a6b8e9c3d4f16',
          address: '394060, г.Лесной, ул. Фрунзе, 43',
        },
      ]);
    } catch (error) {
      console.error('Ошибка загрузки пунктов выдачи:', error);
    }
  }, []);

  // Загрузка заказа для редактирования
  const loadOrder = useCallback(async () => {
    if (!isEditMode) return;

    try {
      setLoading(true);
      const order = await orderService.getOrderById(id);

      setFormData({
        order_number: order.order_number || '',
        order_article: order.order_article || '',
        order_date: order.order_date ? order.order_date.split('T')[0] : '',
        delivery_date: order.delivery_date
          ? order.delivery_date.split('T')[0]
          : '',
        pickup_point_id: order.pickup_point_id || '',
        user_id: order.user_id || '',
        pickup_code: order.pickup_code || '',
        status: order.status || 'Новый',
        total_amount: order.total_amount || 0,
      });

      const items = await orderService.getOrderItems(id);
      const formattedItems = items.map(item => ({
        product_id: item.product_id,
        product_name: item.product?.name || 'Товар',
        article: item.product?.article || '',
        quantity: item.quantity,
        price: item.price_at_order,
        discount: item.discount_at_order,
      }));

      setSelectedItems(formattedItems);
    } catch (error) {
      setError('Ошибка загрузки заказа');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id, isEditMode]);

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([loadProducts(), loadUsers(), loadPickupPoints()]);

      if (isEditMode) {
        await loadOrder();
      }
    };

    loadData();
  }, [isEditMode, loadProducts, loadUsers, loadPickupPoints, loadOrder]);

  const findProductByArticle = article => {
    return products.find(p => p.article === article);
  };

  const handleOrderArticleChange = e => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, order_article: value }));

    const parts = value.split(',').map(p => p.trim());
    const items = [];

    for (let i = 0; i < parts.length; i += 2) {
      const article = parts[i];
      const quantity = parseInt(parts[i + 1]) || 1;

      const product = findProductByArticle(article);
      if (product) {
        items.push({
          product_id: product._id,
          product_name: product.name,
          article: product.article,
          quantity: quantity,
          price: product.price,
          discount: product.discount,
        });
      }
    }

    if (items.length > 0) {
      setSelectedItems(items);
    }
  };

  const handleAddItem = () => {
    setSelectedItems(prev => [
      ...prev,
      {
        product_id: '',
        product_name: '',
        article: '',
        quantity: 1,
        price: 0,
        discount: 0,
      },
    ]);
  };

  const handleRemoveItem = index => {
    setSelectedItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...selectedItems];
    newItems[index][field] = value;

    if (field === 'article') {
      const product = findProductByArticle(value);
      if (product) {
        newItems[index].product_id = product._id;
        newItems[index].product_name = product.name;
        newItems[index].price = product.price;
        newItems[index].discount = product.discount;
      }
    }

    setSelectedItems(newItems);

    const articleString = newItems
      .map(item => `${item.article || item.product_id}, ${item.quantity}`)
      .join(', ');
    setFormData(prev => ({ ...prev, order_article: articleString }));
  };

  const calculateTotal = () => {
    return selectedItems.reduce((sum, item) => {
      const priceWithDiscount = item.price * (1 - (item.discount || 0) / 100);
      return sum + priceWithDiscount * (item.quantity || 1);
    }, 0);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.user_id) {
      errors.user_id = 'Выберите клиента';
    }

    if (!formData.pickup_point_id) {
      errors.pickup_point_id = 'Выберите пункт выдачи';
    }

    if (!formData.order_date) {
      errors.order_date = 'Укажите дату заказа';
    }

    if (selectedItems.length === 0) {
      errors.items = 'Добавьте хотя бы один товар';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const orderArticle = selectedItems
        .map(item => `${item.article || item.product_id}, ${item.quantity}`)
        .join(', ');

      const orderData = {
        order_number:
          parseInt(formData.order_number) || Math.floor(Date.now() / 1000),
        order_article: orderArticle,
        order_date: formData.order_date,
        delivery_date: formData.delivery_date || null,
        pickup_point_id: formData.pickup_point_id,
        user_id: formData.user_id,
        pickup_code: formData.pickup_code || '',
        status: formData.status,
        total_amount: calculateTotal(),
        items: selectedItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount,
        })),
      };

      console.log('Отправка заказа:', orderData);

      if (isEditMode) {
        await orderService.updateOrder(id, orderData);
      } else {
        await orderService.createOrder(orderData);
      }

      navigate('/admin/orders');
    } catch (error) {
      setError(error.message || 'Ошибка при сохранении заказа');
      console.error('Ошибка сохранения:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="order-form-page">
        <Header />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="order-form-page">
      <Header />

      <div className="form-container">
        <div className="form-header">
          <h1>{isEditMode ? 'Редактирование заказа' : 'Создание заказа'}</h1>
          <button
            className="btn-back"
            onClick={() => navigate('/admin/orders')}
          >
            ← Назад
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="order-form">
          <div className="form-section">
            <h2>Основная информация</h2>

            <div className="form-grid">
              <div className="form-group full-width">
                <label>Артикул заказа</label>
                <input
                  type="text"
                  value={formData.order_article}
                  onChange={handleOrderArticleChange}
                  placeholder="Например: А112Т4, 2, F635R4, 2"
                />
              </div>

              <div className="form-group">
                <label>Клиент *</label>
                <select
                  value={formData.user_id}
                  onChange={e =>
                    setFormData({ ...formData, user_id: e.target.value })
                  }
                  className={validationErrors.user_id ? 'error' : ''}
                >
                  <option value="">Выберите клиента</option>
                  {users.map(user => (
                    <option key={user._id} value={user._id}>
                      {user.full_name}
                    </option>
                  ))}
                </select>
                {validationErrors.user_id && (
                  <span className="error-message">
                    {validationErrors.user_id}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>Статус заказа</label>
                <select
                  value={formData.status}
                  onChange={e =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Новый">Новый</option>
                  <option value="В обработке">В обработке</option>
                  <option value="Завершен">Завершен</option>
                  <option value="Отменен">Отменен</option>
                </select>
              </div>

              <div className="form-group">
                <label>Код получения</label>
                <input
                  type="text"
                  value={formData.pickup_code}
                  onChange={e =>
                    setFormData({ ...formData, pickup_code: e.target.value })
                  }
                  placeholder="Например: 901"
                />
              </div>

              <div className="form-group full-width">
                <label>Адрес пункта выдачи *</label>
                <select
                  value={formData.pickup_point_id}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      pickup_point_id: e.target.value,
                    })
                  }
                  className={validationErrors.pickup_point_id ? 'error' : ''}
                >
                  <option value="">Выберите адрес</option>
                  {pickupPoints.map(point => (
                    <option key={point._id} value={point._id}>
                      {point.address}
                    </option>
                  ))}
                </select>
                {validationErrors.pickup_point_id && (
                  <span className="error-message">
                    {validationErrors.pickup_point_id}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>Дата заказа *</label>
                <input
                  type="date"
                  value={formData.order_date}
                  onChange={e =>
                    setFormData({ ...formData, order_date: e.target.value })
                  }
                  className={validationErrors.order_date ? 'error' : ''}
                />
                {validationErrors.order_date && (
                  <span className="error-message">
                    {validationErrors.order_date}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>Дата доставки</label>
                <input
                  type="date"
                  value={formData.delivery_date}
                  onChange={e =>
                    setFormData({ ...formData, delivery_date: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="section-header">
              <h2>Товары в заказе</h2>
              <button
                type="button"
                className="btn-add-item"
                onClick={handleAddItem}
              >
                + Добавить товар
              </button>
            </div>

            {validationErrors.items && (
              <div className="error-message">{validationErrors.items}</div>
            )}

            {selectedItems.length > 0 && (
              <div className="items-table">
                <div className="items-table-header">
                  <div>Артикул</div>
                  <div>Название</div>
                  <div>Кол-во</div>
                  <div>Цена</div>
                  <div>Скидка %</div>
                  <div></div>
                </div>

                {selectedItems.map((item, index) => (
                  <div key={index} className="items-table-row">
                    <input
                      type="text"
                      value={item.article || ''}
                      onChange={e =>
                        handleItemChange(index, 'article', e.target.value)
                      }
                      placeholder="Артикул"
                    />
                    <input
                      type="text"
                      value={item.product_name || ''}
                      placeholder="Название"
                      readOnly
                    />
                    <input
                      type="number"
                      min="1"
                      value={item.quantity || 1}
                      onChange={e =>
                        handleItemChange(
                          index,
                          'quantity',
                          parseInt(e.target.value),
                        )
                      }
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.price || 0}
                      onChange={e =>
                        handleItemChange(
                          index,
                          'price',
                          parseFloat(e.target.value),
                        )
                      }
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discount || 0}
                      onChange={e =>
                        handleItemChange(
                          index,
                          'discount',
                          parseInt(e.target.value),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="btn-remove-item"
                      onClick={() => handleRemoveItem(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="order-total">
              <span>Итого:</span>
              <span className="total-amount">
                {new Intl.NumberFormat('ru-RU').format(calculateTotal())} ₽
              </span>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/admin/orders')}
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

export default OrderFormPage;
