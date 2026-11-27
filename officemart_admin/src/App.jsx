import { Routes, Route, Navigate } from 'react-router-dom';
import sampleProducts from './data/sample';
import ProductTable from './components/ProductTable';
import './App.css';

function ProductList() {
  return (
    <div className="container">
      <div className="top-bar">
        <h1>Sản phẩm</h1>
        <button className="btn-add" data-testid="add-button">
          Thêm sản phẩm
        </button>
      </div>

      <ProductTable products={sampleProducts} />
    </div>
  );
}

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-title">OfficeMart Admin</div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductList />} />
        </Routes>
      </main>
    </div>
  );
}
