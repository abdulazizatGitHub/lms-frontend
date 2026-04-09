'use client';
import React from 'react';

/**
 * InputField — Form field with label, error display, and icon support.
 * @param {Object} props
 * @param {string} props.label - Field label text.
 * @param {string} [props.id] - Input id (defaults to name).
 * @param {string} props.name - Input name.
 * @param {string} [props.type='text'] - Input type.
 * @param {string} [props.placeholder]
 * @param {string} [props.error] - Error message to display.
 * @param {boolean} [props.required]
 * @param {string} [props.className] - Wrapper div class.
 * @param {string} [props.inputClassName] - Class applied directly to the input element.
 * @param {Object} [props.registration] - react-hook-form register() result.
 */
const InputField = ({
  label,
  id,
  name,
  type = 'text',
  placeholder,
  error,
  required,
  className = '',
  inputClassName = '',
  registration,
  ...rest
}) => {
  const fieldId = id || name;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="form-label">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <input
        id={fieldId}
        name={name}
        type={type}
        placeholder={placeholder}
        style={type === 'date' ? { colorScheme: 'light' } : undefined}
        className={`input-field ${error ? 'border-red-400' : ''} ${inputClassName}`}
        {...registration}
        {...rest}
      />
      {error && <p className="text-xs mt-0.5 text-danger">{error}</p>}
    </div>
  );
};

export default InputField;
