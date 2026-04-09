'use client';
import React, { useEffect } from 'react';

/**
 * AlertModal — Dismissing toast/banner for success, error, info messages.
 * @param {Object} props
 * @param {string} props.message
 * @param {'success'|'error'|'info'|'warning'} props.type
 * @param {Function} [props.onClose]
 */
const AlertModal = ({ message, type = 'success', onClose }) => {
  const typeStyles = {
    success: {
      container: 'bg-emerald-50 border-emerald-500',
      icon: 'bg-emerald-500',
      text: 'text-emerald-900',
      char: '✓',
    },
    error: {
      container: 'bg-red-50 border-red-500',
      icon: 'bg-red-500',
      text: 'text-red-900',
      char: '✕',
    },
    warning: {
      container: 'bg-amber-50 border-amber-500',
      icon: 'bg-amber-500',
      text: 'text-amber-900',
      char: '⚠',
    },
    info: {
      container: 'bg-indigo-50 border-indigo-500',
      icon: 'bg-indigo-500',
      text: 'text-indigo-900',
      char: 'ℹ',
    },
  };

  const s = typeStyles[type] || typeStyles.info;

  useEffect(() => {
    if (onClose) {
      const t = setTimeout(onClose, 3000);
      return () => clearTimeout(t);
    }
  }, [onClose]);

  return (
    <div
      className={`fixed top-6 right-6 z-[10000] flex items-center gap-3 p-[0.875rem_1.25rem] rounded-xl border shadow-lg max-w-[360px] animate-slide-in-right no-print ${s.container}`}
    >
      <span
        className={`w-6 h-6 rounded-full text-white flex items-center justify-center text-[0.75rem] font-bold flex-shrink-0 ${s.icon}`}
      >
        {s.char}
      </span>
      <p className={`m-0 text-sm font-medium ${s.text}`}>{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className={`ml-auto bg-none border-none cursor-pointer text-base leading-none opacity-60 hover:opacity-100 transition-opacity ${s.text}`}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default AlertModal;
