import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import { ToastProvider } from './context/ToastContext';
import './App.css';

export default function App() {
  return (
    <ToastProvider>
      <div className="app">
        <header className="header">
          <div className="header-title">OfficeMart Admin</div>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}
