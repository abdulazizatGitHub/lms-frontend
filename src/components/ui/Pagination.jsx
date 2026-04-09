'use client';
import React from 'react';

/**
 * Pagination — Smart pagination with prev/next and numbered buttons.
 * Hides when there's only one page.
 *
 * @param {Object} props
 * @param {number} props.currentPage
 * @param {number} props.totalPages
 * @param {Function} props.onPageChange - Called with the new page number.
 */
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  // Build visible page range (max 5 around current)
  const buildPages = () => {
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  const pages = buildPages();

  const btnBase =
    'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors duration-150 cursor-pointer';
  const btnActive = 'border-transparent text-white';
  const btnInactive = 'border-slate-200 text-slate-600 hover:bg-slate-50';
  const btnDisabled = 'border-slate-100 text-slate-300 cursor-not-allowed';

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1 py-4">
      {/* First */}
      <button
        className={`${btnBase} ${currentPage === 1 ? btnDisabled : btnInactive}`}
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
      >
        «
      </button>

      {/* Previous */}
      <button
        className={`${btnBase} ${currentPage === 1 ? btnDisabled : btnInactive}`}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        ‹ Prev
      </button>

      {/* Page numbers */}
      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          style={
            currentPage === page
              ? { backgroundColor: 'var(--color-primary)', borderColor: 'var(--color-primary)' }
              : {}
          }
          className={`${btnBase} ${currentPage === page ? btnActive : btnInactive}`}
        >
          {page}
        </button>
      ))}

      {/* Next */}
      <button
        className={`${btnBase} ${currentPage === totalPages ? btnDisabled : btnInactive}`}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next ›
      </button>

      {/* Last */}
      <button
        className={`${btnBase} ${currentPage === totalPages ? btnDisabled : btnInactive}`}
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
      >
        »
      </button>
    </nav>
  );
};

export default Pagination;
