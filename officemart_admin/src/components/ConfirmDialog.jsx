import React from 'react';

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="confirm-dialog" data-testid="confirm-dialog">
        <h3 className="confirm-dialog-title">{title || 'Xác nhận xoá'}</h3>
        <p className="confirm-dialog-message">
          {message || 'Bạn có chắc chắn muốn xoá sản phẩm này không?'}
        </p>
        <div className="confirm-dialog-actions">
          <button
            type="button"
            className="btn-confirm-no"
            data-testid="confirm-no"
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn-confirm-yes"
            data-testid="confirm-yes"
            onClick={onConfirm}
          >
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  );
}
