import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: "✅",
    error: "❌",
    info: "ℹ️",
    warning: "⚠️"
  };

  const colors = {
    success: { background: "#10b981", border: "#059669" },
    error: { background: "#ef4444", border: "#dc2626" },
    info: { background: "#3b82f6", border: "#2563eb" },
    warning: { background: "#f59e0b", border: "#d97706" }
  };

  const color = colors[type] || colors.info;

  return (
    <AnimatePresence>
      <motion.div
        className="toast-notification"
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          background: color.background,
          borderLeft: `4px solid ${color.border}`,
          padding: "12px 20px",
          borderRadius: "8px",
          color: "white",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          zIndex: 9999,
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          fontFamily: "sans-serif"
        }}
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
      >
        <span style={{ fontSize: "18px" }}>{icons[type] || icons.info}</span>
        <span style={{ fontSize: "14px", fontWeight: "500" }}>{message}</span>
      </motion.div>
    </AnimatePresence>
  );
}

export default Toast;