'use client';
import React from 'react';

/**
 * PageLoader — Full-screen loading overlay with a modern CSS spinner.
 * Replaces react-loading for React 19 compatibility.
 * @param {Object} props
 * @param {boolean} props.show - Controls visibility.
 * @param {string} [props.color] - Optional color (uses primary by default).
 */
const PageLoader = ({ show }) => {
  if (!show) return null;

  return (
    <div className="loader-overlay no-print">
      <div className="custom-loader">
        <div className="loader-bar"></div>
        <div className="loader-bar"></div>
        <div className="loader-bar"></div>
        <div className="loader-bar"></div>
      </div>
    </div>
  );
};

export default PageLoader;
