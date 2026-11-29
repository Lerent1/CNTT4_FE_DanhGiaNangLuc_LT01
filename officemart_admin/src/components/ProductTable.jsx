import React from 'react';
import ProductRow from './ProductRow';

export default function ProductTable({ products = [], categories = [], onEdit, onDelete }) {
  const categoryMap = Array.isArray(categories)
    ? categories.reduce((acc, cat) => {
        acc[cat.id] = cat.name;
        return acc;
      }, {})
    : {};

  return (
    <div className="table-responsive">
      <table className="product-table" data-testid="product-table">
        <thead>
          <tr>
            <th>Tên</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              categoryName={categoryMap[product.category]}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
