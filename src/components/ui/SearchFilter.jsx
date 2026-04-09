'use client';
import React from 'react';

/**
 * SearchFilter — Reusable radio + text input filter widget.
 * Used on ViewStaffRecord, ViewPatientDetail, etc.
 *
 * @param {Object} props
 * @param {string} props.title - Section title (e.g. "Search Here")
 * @param {Array<{value: string, label: string}>} props.fields - Filter options.
 * @param {string} props.selectedField - Currently selected radio value.
 * @param {Object} props.queries - Map of field value → current query string.
 * @param {Function} props.onFieldChange - Called with new field value.
 * @param {Function} props.onQueryChange - Called with (fieldValue, queryString).
 */
const SearchFilter = ({
  title = 'Search Here',
  fields = [],
  selectedField,
  queries = {},
  onFieldChange,
  onQueryChange,
}) => {
  return (
    <div className="card mb-6">
      <p className="text-xs font-bold uppercase tracking-widest mb-4 text-[var(--color-text-muted)]">
        {title}
      </p>
      <div className="flex flex-wrap gap-6">
        {fields.map((field) => (
          <div key={field.value} className="flex flex-col gap-2 min-w-[200px]">
            <label className="form-label">{field.label}</label>
            <div className="flex items-center gap-2">
              <input
                type="radio"
                value={field.value}
                checked={selectedField === field.value}
                onChange={() => onFieldChange(field.value)}
                className="accent-primary w-4 h-4 cursor-pointer"
              />
              <input
                type="text"
                placeholder="Search..."
                disabled={selectedField !== field.value}
                value={queries[field.value] || ''}
                onChange={(e) => onQueryChange(field.value, e.target.value)}
                className={`input-field flex-1 p-[0.5rem_0.75rem] ${selectedField !== field.value ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchFilter;
