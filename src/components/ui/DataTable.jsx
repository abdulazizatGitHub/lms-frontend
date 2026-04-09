'use client';
import React from 'react';
import PageLoader from './PageLoader';

/**
 * DataTable — Adaptive, reusable table component.
 *
 * @param {Object} props
 * @param {Array<{key: string, label: string, render?: Function}>} props.columns
 *   - key: data field key
 *   - label: header display text
 *   - render: optional custom cell renderer (row) => ReactNode
 * @param {Array<Object>} props.data - Array of row data objects.
 * @param {boolean} [props.loading] - Shows loading state.
 * @param {string} [props.emptyMessage='No records found.']
 * @param {string} [props.className] - Additional wrapper classes.
 */
const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found.',
  className = '',
}) => {
  return (
    <div className={`relative overflow-x-auto rounded-xl border border-slate-100 ${className}`}>
      {loading && (
        <div className="flex justify-center items-center py-16">
          <PageLoader show={true} />
        </div>
      )}
      {!loading && (
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-[var(--color-text-muted)]">
                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 40 40"
                      fill="none"
                      className="opacity-50"
                    >
                      <rect
                        x="4"
                        y="8"
                        width="32"
                        height="24"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                      />
                      <line
                        x1="4"
                        y1="15"
                        x2="36"
                        y2="15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <line
                        x1="13"
                        y1="8"
                        x2="13"
                        y2="32"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                    <p className="text-sm font-medium">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr key={row._id || rowIndex}>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DataTable;
