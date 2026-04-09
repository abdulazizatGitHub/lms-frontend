'use client';
import React, { useState, useEffect, useRef } from 'react';
import { getSales, addSalesData } from '@/lib/api';
import { LAB_CONFIG } from '@/lib/config';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';
import { FaCalendarAlt, FaPrint, FaSave, FaCheckCircle } from 'react-icons/fa';

export default function CheckoutPage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [user, setUser] = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [closingNumber, setClosingNumber] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  const componentRef = useRef(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
  }, []);

  useEffect(() => {
    if (user?.userName && date) {
      fetchSalesOverview();
    }
  }, [user, date]);

  const fetchSalesOverview = async () => {
    setLoading(true);
    try {
      const formattedDateForAPI = new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const res = await getSales(user.userName, formattedDateForAPI);
      setSalesData(res.data);

      // Generate/Fetch closing number
      const day = date.split('-')[2];
      const storageKey = `closingNumber_${user.userName}_${day}`;
      let cNum = localStorage.getItem(storageKey);
      if (!cNum) {
        const counter = localStorage.getItem(`closingCounter_${user.userName}_${day}`) || 0;
        const nextCounter = (parseInt(counter) + 1).toString().padStart(3, '0');
        cNum = `${day}${nextCounter}`;
        localStorage.setItem(storageKey, cNum);
        localStorage.setItem(`closingCounter_${user.userName}_${day}`, nextCounter);
      }
      setClosingNumber(cNum);
    } catch (err) {
      setSalesData(null);
      if (err.response?.status === 404) {
        showAlert('No sales data found for this date.', 'info');
      }
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 4000);
  };

  const handleSave = async () => {
    if (!salesData) return;
    setSaving(true);
    try {
      const formattedDateForAPI = new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const payload = {
        user: user.userName,
        date: formattedDateForAPI,
        closingNumber,
        totalTokens: salesData.totalTokens,
        totalAmount: salesData.totalAmount,
        remarks,
      };
      const res = await addSalesData(payload);
      if (res.data.message === true) {
        setIsSaved(true);
        showAlert('Sales record saved successfully!', 'success');
      } else {
        showAlert('Sales for this date already saved.', 'warning');
        setIsSaved(true); // Treat as saved since it exists
      }
    } catch {
      showAlert('Failed to save sales data.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <PageLoader show={loading || saving} />
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}

      <div className="flex flex-col gap-8 no-print mb-8">
        <div className="card p-0 overflow-hidden border-primary-glow">
          <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Configuration
            </h3>
            <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-xl shadow-sm border border-slate-200">
              <FaCalendarAlt className="text-primary text-xs" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ colorScheme: 'light' }}
                className="border-none bg-transparent text-xs font-bold text-slate-700 focus:ring-0 cursor-pointer p-0"
              />
            </div>
          </div>
          <div className="p-6">
            <p className="text-xs font-bold text-slate-400 uppercase mb-3">
              Remarks / Discrepancy Notes
            </p>
            {!isSaved ? (
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter any cash discrepancies or notes here..."
                className="w-full border-slate-200 rounded-xl text-sm focus:ring-primary focus:border-primary outline-none p-3 transition-all"
              />
            ) : (
              <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl min-h-[60px] border border-slate-100 italic">
                {remarks || 'No remarks provided for this session.'}
              </p>
            )}

            <div className="flex gap-4 justify-center mt-6">
              {!isSaved ? (
                <Button onClick={handleSave} size="lg" className="px-10" disabled={!salesData}>
                  <FaSave className="mr-2" /> Save Closing Data
                </Button>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-emerald-600 font-bold">
                    <FaCheckCircle /> Record Finalized
                  </div>
                  <Button variant="primary" onClick={handlePrint} size="lg" className="px-10">
                    <FaPrint className="mr-2" /> Print Deposit Slip
                  </Button>
                  <Button variant="secondary" onClick={() => setIsSaved(false)} size="lg">
                    Edit Remarks
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Printable Deposit Slip */}
      <div
        ref={componentRef}
        className="bg-white p-12 shadow-xl rounded-xl border border-slate-100 print:shadow-none print:border-0 print:p-0"
      >
        <div className="text-center mb-10 border-b-2 border-slate-900 pb-6">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            {LAB_CONFIG.name}
          </h1>
          <p className="text-slate-500 font-medium">{LAB_CONFIG.address}</p>
          <div className="mt-6 bg-slate-900 text-white inline-block px-6 py-1 rounded-full text-sm font-bold tracking-widest uppercase">
            Daily Sales Deposit Slip
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-10 text-[12px]">
          <div className="space-y-3">
            <div className="flex justify-between border-b border-slate-100 pb-1">
              <span className="font-bold text-slate-400 uppercase">Cashier</span>
              <span className="font-bold text-slate-800">{user?.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-1">
              <span className="font-bold text-slate-400 uppercase">Closing #</span>
              <span className="font-bold text-primary font-mono">{closingNumber}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between border-b border-slate-100 pb-1">
              <span className="font-bold text-slate-400 uppercase">Sales Date</span>
              <span className="font-bold text-slate-800">
                {new Date(date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-1">
              <span className="font-bold text-slate-400 uppercase">Generated On</span>
              <span className="font-bold text-slate-800">{new Date().toLocaleString()}</span>
            </div>
          </div>
        </div>

        <table className="w-full mb-10">
          <thead>
            <tr className="bg-slate-50">
              <th className="py-4 px-6 text-left text-xs font-black text-slate-900 uppercase tracking-wider">
                Sr.# Account
              </th>
              <th className="py-4 px-6 text-center text-xs font-black text-slate-900 uppercase tracking-wider">
                Total Tokens
              </th>
              <th className="py-4 px-6 text-right text-xs font-black text-slate-900 uppercase tracking-wider">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-5 px-6 text-sm font-bold text-slate-800">
                {LAB_CONFIG.name} Cash Sales
              </td>
              <td className="py-5 px-6 text-center text-sm font-mono text-slate-600">
                {salesData?.totalTokens || 0}
              </td>
              <td className="py-5 px-6 text-right text-base font-black text-slate-900 font-mono">
                Rs. {salesData?.totalAmount || 0}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan="2"
                className="py-6 px-6 text-right text-sm font-black text-slate-400 uppercase"
              >
                Net Total Amount
              </td>
              <td className="py-6 px-6 text-right text-2xl font-black text-primary font-mono">
                Rs. {salesData?.totalAmount || 0}
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="pt-10 border-t-2 border-dashed border-slate-200">
          <div className="mb-10 min-h-[80px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">
              Remarks / Discrepancies
            </p>
            <p className="text-xs text-slate-800 leading-relaxed font-medium">
              {remarks || 'No additional remarks for this closing session.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-20">
            <div className="text-center">
              <div className="border-b border-slate-900 h-10 mb-2"></div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Cashier Signature</p>
            </div>
            <div className="text-center">
              <div className="border-b border-slate-900 h-10 mb-2"></div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">
                Manager/Audit Signature
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
