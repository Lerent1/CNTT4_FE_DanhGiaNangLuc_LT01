import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });

  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  // Tải danh mục cho dropdown category
  useEffect(() => {
    let isMounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (isMounted && res.data) {
          setCategories(res.data);
        }
      })
      .catch((err) => {
        console.error('Lỗi tải danh mục:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Nếu là chế độ Sửa, tải thông tin sản phẩm
  useEffect(() => {
    if (!isEdit) return;

    let isMounted = true;
    setLoading(true);
    setNotFound(false);

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (isMounted && res.data) {
          const p = res.data;
          setForm({
            name: p.name || '',
            sku: p.sku || '',
            category: p.category || '',
            price: p.price ?? '',
            stock: p.stock ?? '',
            status: p.status || 'active',
          });
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          if (err.response?.status === 404) {
            setNotFound(true);
          } else {
            setNotFound(true);
          }
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    // name: Bắt buộc, 3 đến 100 ký tự sau khi bỏ khoảng trắng ở đầu và cuối
    const trimmedName = (form.name || '').trim();
    if (!trimmedName) {
      newErrors.name = 'Tên sản phẩm không được để trống';
    } else if (trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    // sku: Bắt buộc, đúng dạng ABC-1234: 3 chữ in hoa, dấu gạch ngang, 4 chữ số
    const trimmedSku = (form.sku || '').trim();
    const SKU_RE = /^[A-Z]{3}-\d{4}$/;
    if (!trimmedSku) {
      newErrors.sku = 'SKU không được để trống';
    } else if (!SKU_RE.test(trimmedSku)) {
      newErrors.sku = 'SKU phải đúng dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';
    }

    // category: Bắt buộc chọn
    if (!form.category || form.category.trim() === '') {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    // price: Số lớn hơn 0
    if (form.price === '' || form.price === null || form.price === undefined) {
      newErrors.price = 'Giá không được để trống';
    } else {
      const numPrice = Number(form.price);
      if (isNaN(numPrice) || numPrice <= 0) {
        newErrors.price = 'Giá phải lớn hơn 0';
      }
    }

    // stock: Số nguyên, không âm
    if (form.stock === '' || form.stock === null || form.stock === undefined) {
      newErrors.stock = 'Tồn kho không được để trống';
    } else {
      const numStock = Number(form.stock);
      if (isNaN(numStock) || !Number.isInteger(numStock) || numStock < 0) {
        newErrors.stock = 'Tồn kho là số nguyên, không âm';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return; // Khoá gửi nhiều lần liên tiếp
    if (!validate()) return; // Form không hợp lệ, không gọi API

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status || 'active',
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Cập nhật sản phẩm thành công');
        navigate('/products', { state: { toast: 'Cập nhật sản phẩm thành công' } });
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
        navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
      }
    } catch (err) {
      if (err.response?.status === 409) {
        // SKU trùng
        setErrors((prev) => ({
          ...prev,
          sku: err.response.data?.message || 'SKU đã tồn tại',
        }));
      } else if (err.response?.status === 400 && err.response.data?.field) {
        setErrors((prev) => ({
          ...prev,
          [err.response.data.field]: err.response.data.message,
        }));
      } else {
        alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-state" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container">
        <div className="not-found-state">
          <h2>Không tìm thấy sản phẩm</h2>
          <p>Sản phẩm có mã #{id} không tồn tại hoặc đã bị xoá.</p>
          <Link to="/products" className="btn-secondary">
            Quay lại danh sách
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="top-bar">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="btn-secondary">
          Quay lại danh sách
        </Link>
      </div>

      <div className="form-wrapper">
        <form
          className="product-form"
          data-testid="product-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {/* Tên sản phẩm */}
          <div className="form-group">
            <label htmlFor="name">
              Tên sản phẩm <span className="required">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Nhập tên sản phẩm (3-100 ký tự)"
            />
            {errors.name && (
              <div className="field-error" data-testid="field-error-name">
                {errors.name}
              </div>
            )}
          </div>

          {/* SKU */}
          <div className="form-group">
            <label htmlFor="sku">
              Mã SKU <span className="required">*</span>
            </label>
            <input
              id="sku"
              name="sku"
              type="text"
              value={form.sku}
              onChange={handleChange}
              placeholder="Ví dụ: ABC-1234"
            />
            {errors.sku && (
              <div className="field-error" data-testid="field-error-sku">
                {errors.sku}
              </div>
            )}
          </div>

          {/* Danh mục */}
          <div className="form-group">
            <label htmlFor="category">
              Danh mục <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <div className="field-error" data-testid="field-error-category">
                {errors.category}
              </div>
            )}
          </div>

          {/* Giá */}
          <div className="form-group">
            <label htmlFor="price">
              Giá (VNĐ) <span className="required">*</span>
            </label>
            <input
              id="price"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              placeholder="Nhập giá lớn hơn 0"
            />
            {errors.price && (
              <div className="field-error" data-testid="field-error-price">
                {errors.price}
              </div>
            )}
          </div>

          {/* Tồn kho */}
          <div className="form-group">
            <label htmlFor="stock">
              Tồn kho <span className="required">*</span>
            </label>
            <input
              id="stock"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              placeholder="Nhập số nguyên không âm"
            />
            {errors.stock && (
              <div className="field-error" data-testid="field-error-stock">
                {errors.stock}
              </div>
            )}
          </div>

          {/* Trạng thái */}
          <div className="form-group">
            <label htmlFor="status">
              Trạng thái <span className="required">*</span>
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
            {errors.status && (
              <div className="field-error" data-testid="field-error-status">
                {errors.status}
              </div>
            )}
          </div>

          {/* Nút hành động */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn-submit"
              data-testid="submit-button"
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/products')}
            >
              Huỷ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
