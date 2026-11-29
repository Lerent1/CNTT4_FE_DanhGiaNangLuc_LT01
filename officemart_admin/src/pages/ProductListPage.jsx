import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  // Hiển thị toast từ navigation state nếu có
  useEffect(() => {
    if (location.state?.toast) {
      showToast(location.state.toast);
      window.history.replaceState({}, document.title);
    }
  }, [location.state, showToast]);

  // Tải danh mục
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
        console.error('Lỗi khi tải danh mục:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Tải danh sách sản phẩm
  const fetchProducts = useCallback(() => {
    setLoading(true);
    setError(null);

    api
      .get('/products', { params: { page: 1, limit: 10 } })
      .then((res) => {
        const productList = res.data?.data || [];
        setProducts(productList);
        setLoading(false);
      })
      .catch((err) => {
        const message =
          err.response?.data?.message || 'Có lỗi xảy ra khi kết nối máy chủ';
        setError(message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Xử lý xác nhận xoá sản phẩm
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      showToast(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setProductToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setProductToDelete(null);
  };

  return (
    <div className="container">
      <div className="top-bar">
        <h1>Sản phẩm</h1>
        <button
          className="btn-add"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div className="loading-state" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      )}

      {!loading && error && (
        <div className="error-state" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            className="btn-retry"
            data-testid="retry-button"
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="empty-state" data-testid="empty-state">
          Chưa có sản phẩm nào
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categories={categories}
          onEdit={(product) => navigate(`/products/${product.id}/edit`)}
          onDelete={(product) => setProductToDelete(product)}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(productToDelete)}
        title="Xác nhận xoá"
        message={`Bạn có chắc chắn muốn xoá sản phẩm "${productToDelete?.name}" không?`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
