import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info", title = "") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={18} className="text-success flex-shrink-0" />;
      case "danger":
      case "error":
        return <XCircle size={18} className="text-danger flex-shrink-0" />;
      case "warning":
        return <AlertTriangle size={18} className="text-warning flex-shrink-0" />;
      default:
        return <Info size={18} className="text-primary flex-shrink-0" />;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="toast-container position-fixed bottom-0 end-0 p-3"
        style={{ zIndex: 1080 }}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="toast show align-items-center bg-white border shadow-sm mb-2"
            role="alert"
          >
            <div className="d-flex align-items-start p-3 gap-2">
              {getIcon(toast.type)}
              <div className="flex-grow-1 small">
                {toast.title && <div className="fw-bold mb-1">{toast.title}</div>}
                <div className="text-secondary">{toast.message}</div>
              </div>
              <button
                type="button"
                className="btn btn-sm p-0 border-0 text-muted"
                onClick={() => removeToast(toast.id)}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
