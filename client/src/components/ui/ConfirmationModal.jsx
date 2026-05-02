import React from 'react';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Confirm Action", 
  message = "Are you sure you want to proceed?", 
  confirmLabel = "Confirm", 
  cancelLabel = "Cancel",
  isLoading = false,
  type = "info"
}) => {
  if (!isOpen) return null;

  const isDanger = type === 'danger';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={isLoading ? null : onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-background border border-outline/20 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-full ${isDanger ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'}`}>
              <span className="material-symbols-outlined text-2xl">
                {isDanger ? 'warning' : 'info'}
              </span>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-medium text-on-background mb-2">
                {title}
              </h3>
              <p className="text-on-surface-variant leading-relaxed">
                {message}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-4 bg-surface-variant/30 border-t border-outline/10">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-5 py-2.5 text-sm font-medium text-on-surface-variant hover:text-on-background hover:bg-surface-variant rounded-xl transition-all duration-200 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-6 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2
              ${isDanger 
                ? 'bg-error text-on-error hover:bg-error/90 ring-error/20 focus:ring-4' 
                : 'bg-primary text-on-primary hover:bg-primary/90 ring-primary/20 focus:ring-4'
              } disabled:opacity-70 disabled:cursor-not-allowed`}
          >
            {isLoading && <span className="material-symbols-outlined animate-spin text-sm">refresh</span>}
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
