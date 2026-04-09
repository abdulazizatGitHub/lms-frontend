'use client';
import React from 'react';

/**
 * SelectField — Dropdown select with label and error display.
 * @param {Object} props
 * @param {string} props.label
 * @param {string} props.name
 * @param {string} [props.id]
 * @param {Array<{value: string, label: string}>} props.options
 * @param {string} [props.placeholder] - First empty option text.
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 * @param {string} [props.className]
 * @param {Object} [props.registration] - react-hook-form register() result.
 */
const SelectField = ({
  label,
  name,
  id,
  options = [],
  placeholder,
  error,
  required,
  className = '',
  registration,
  ...rest
}) => {
  const fieldId = id || name;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="form-label">
          {label}
          {required && <span className="text-[var(--color-danger)] ml-[2px]">*</span>}
        </label>
      )}
      <select
        id={fieldId}
        name={name}
        className={`input-field ${error ? 'border-red-400' : ''}`}
        {...registration}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs mt-0.5 text-[var(--color-danger)]">{error}</p>}
    </div>
  );
};

export default SelectField;
