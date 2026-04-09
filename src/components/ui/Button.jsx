'use client';
import React from 'react';

const variantClasses = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
};

/**
 * Button — Shared button component with consistent variants.
 * @param {Object} props
 * @param {'primary'|'secondary'|'danger'|'ghost'} [props.variant='primary']
 * @param {string} [props.type='button']
 * @param {boolean} [props.disabled]
 * @param {string} [props.className] - Additional Tailwind classes.
 * @param {Function} [props.onClick]
 * @param {React.ReactNode} props.children
 */
const Button = ({
  variant = 'primary',
  type = 'button',
  disabled = false,
  className = '',
  onClick,
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
