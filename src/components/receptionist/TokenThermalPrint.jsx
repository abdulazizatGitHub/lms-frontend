'use client';
import React from 'react';

const TokenThermalPrint = ({
  tokenData,
  patientName,
  patientAge,
  patientGender,
  patientMobile,
  patientRef,
  tests,
  total,
  dateTime,
}) => {
  return (
    <div
      id="printable-token"
      style={{
        width: '80mm',
        padding: '5mm',
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#000',
        backgroundColor: '#fff',
        margin: '0 auto',
        lineHeight: '1.4',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '4mm' }}>
        <h2 style={{ margin: '0', fontSize: '18px', fontWeight: 'bold' }}>Siraj Shaheed</h2>
        <p style={{ margin: '0', fontSize: '14px' }}>Diagnostic Center</p>
        <p style={{ margin: '0', fontSize: '11px' }}>24/7 Service - Batkhela</p>
      </div>

      <div
        style={{
          borderTop: '1px dashed #000',
          borderBottom: '1px dashed #000',
          padding: '2mm 0',
          margin: '3mm 0',
        }}
      >
        <table style={{ width: '100%', fontSize: '12px' }}>
          <tbody>
            <tr>
              <td style={{ fontWeight: 'bold' }}>PIN:</td>
              <td style={{ textAlign: 'right' }}>{tokenData.patientId}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>Token #:</td>
              <td style={{ textAlign: 'right', fontSize: '14px' }}>{tokenData.tokenNumber}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style={{ marginBottom: '4mm' }}>
        <p style={{ margin: '0' }}>
          <span style={{ fontWeight: 'bold' }}>Name:</span> {patientName}
        </p>
        <p style={{ margin: '0' }}>
          <span style={{ fontWeight: 'bold' }}>Age/Sex:</span> {patientAge} / {patientGender}
        </p>
        <p style={{ margin: '0' }}>
          <span style={{ fontWeight: 'bold' }}>Contact:</span> {patientMobile}
        </p>
        <p style={{ margin: '0' }}>
          <span style={{ fontWeight: 'bold' }}>Ref by:</span> {patientRef || 'Self'}
        </p>
        <p style={{ margin: '0' }}>
          <span style={{ fontWeight: 'bold' }}>Date:</span> {dateTime}
        </p>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
        <thead style={{ borderBottom: '1px solid #000' }}>
          <tr>
            <th style={{ textAlign: 'left', padding: '1mm 0' }}>Test</th>
            <th style={{ textAlign: 'right', padding: '1mm 0' }}>Price</th>
          </tr>
        </thead>
        <tbody>
          {tests.map((test, i) => (
            <tr key={i}>
              <td style={{ padding: '1mm 0' }}>{test.name}</td>
              <td style={{ textAlign: 'right', padding: '1mm 0' }}>{Number(test.price || 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div
        style={{
          borderTop: '1px dashed #000',
          marginTop: '3mm',
          paddingTop: '2mm',
          textAlign: 'right',
        }}
      >
        <p style={{ margin: '0', fontSize: '14px', fontWeight: 'bold' }}>
          Total: Rs. {Number(total || 0)}
        </p>
      </div>

      <div style={{ textAlign: 'center', marginTop: '8mm', fontSize: '10px' }}>
        <p style={{ marginBottom: '2mm' }}>*** Thank You ***</p>
        <p>Software by LabSystem Core</p>
      </div>
    </div>
  );
};

export default TokenThermalPrint;
