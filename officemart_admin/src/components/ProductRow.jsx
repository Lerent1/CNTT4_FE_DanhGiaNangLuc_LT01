import React from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample';

export default function ProductRow({ product, onEdit, onDelete, categoryName }) {
  const navigate = useNavigate();
  const formattedPrice = (product.price || 0).toLocaleString('vi-VN') + ' ₫';
  const categoryLabel = categoryName || categoryNames[product.category] || product.category;

  const handleEdit = () => {
    if (onEdit) {
      onEdit(product);
    } else {
      navigate(`/products/${product.id}/edit`);
    }
  };

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formattedPrice}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="het-hang">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`product-status status-${product.status}`}
        >
          {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="actions-cell">
        <button
          type="button"
          className="btn-action btn-edit"
          data-testid="edit-button"
          onClick={handleEdit}
        >
          Sửa
        </button>
        <button
          type="button"
          className="btn-action btn-delete"
          data-testid="delete-button"
          onClick={() => onDelete && onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
