'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getGeneratedToken, updateToken } from '@/lib/api';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';
import DataTable from '@/components/ui/DataTable';
import {
  FaVial,
  FaBarcode,
  FaNotesMedical,
  FaClock,
} from 'react-icons/fa';
import JsBarcode from 'jsbarcode';

export default function PhlebotomyTestsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'all';

  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedToken, setSelectedToken] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });
  const [activeTab, setActiveTab] = useState(initialTab === 'pending' ? 'Pending' : 'All');

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTokens();
  }, []);

  const fetchTokens = async () => {
    setLoading(true);
    try {
      const res = await getGeneratedToken(1, 1000);
      setTokens(res || []);
    } catch {
      showAlert('Failed to fetch visits.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const filteredTokens = useMemo(() => {
    return tokens.filter((t) => {
      const statusMatch = activeTab === 'Pending' ? t.state === 'pending' : t.state === 'generated';
      const queryMatch =
        !searchQuery ||
        t.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.patientData.pin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.patientData.name.toLowerCase().includes(searchQuery.toLowerCase());

      let dateMatch = true;
      if (fromDate || toDate) {
        const d = new Date(t.dateTime);
        if (fromDate && d < new Date(fromDate)) dateMatch = false;
        if (toDate && d > new Date(toDate)) dateMatch = false;
      }

      return statusMatch && queryMatch && dateMatch;
    });
  }, [tokens, activeTab, searchQuery, fromDate, toDate]);

  const handleSetPending = async () => {
    if (!remarks && !selectedToken.remark) {
      showAlert('Remarks are required to set as pending.', 'warning');
      return;
    }
    if (selectedToken.state === 'pending') {
      showAlert('Already in pending state.', 'info');
      return;
    }

    setUpdating(true);
    try {
      const updated = {
        ...selectedToken,
        state: 'pending',
        remark: remarks || selectedToken.remark,
      };
      await updateToken(selectedToken._id, updated);
      setTokens(tokens.map((t) => (t._id === updated._id ? updated : t)));
      setSelectedToken(updated);
      showAlert('Visit set to pending successfully.');
    } catch {
      showAlert('Failed to update status.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveRemarks = async () => {
    if (!remarks) return;
    setUpdating(true);
    try {
      const updated = { ...selectedToken, remark: remarks };
      await updateToken(selectedToken._id, updated);
      setTokens(tokens.map((t) => (t._id === updated._id ? updated : t)));
      setSelectedToken(updated);
      setRemarks('');
      showAlert('Remarks saved successfully.');
    } catch {
      showAlert('Failed to save remarks.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleTransfer = () => {
    if (!selectedToken.remark) {
      showAlert('Remarks are required before transferring to reports.', 'warning');
      return;
    }
    // Store in session storage for the report page
    sessionStorage.setItem('selectedVisit', JSON.stringify(selectedToken));
    router.push(`/phlebotomy/reports/${selectedToken._id}`);
  };

  const handlePrintBarcode = () => {
    if (!selectedToken) return;

    const canvas = document.createElement('canvas');
    JsBarcode(canvas, selectedToken.patientData.pin, {
      format: 'CODE128',
      displayValue: true,
      width: 1.5,
      height: 60,
      fontSize: 20,
    });

    const imgData = canvas.toDataURL();
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <body style="margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;">
          <h2 style="font-family:sans-serif;margin-bottom:10px;">${selectedToken.patientData.name}</h2>
          <img src="${imgData}" />
          <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
      </html>
    `);
  };

  const columns = [
    { key: 'pin', label: 'PIN', render: (_, row) => row.patientData?.pin },
    {
      key: 'token',
      label: 'Token',
      render: (val) => <span className="font-mono font-bold text-primary">{val}</span>,
      keyPath: ['tokenNumber'],
    },
    { key: 'name', label: 'Patient Name', render: (_, row) => row.patientData?.name },
    { key: 'date', label: 'Date', render: (val) => val, keyPath: ['dateTime'] },
    {
      key: 'action',
      label: '',
      render: (_, row) => (
        <Button
          size="sm"
          variant={selectedToken?._id === row._id ? 'primary' : 'secondary'}
          onClick={() => setSelectedToken(row)}
        >
          Select
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-end mb-6">
        <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-slate-100">
          {['All', 'Pending'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === tab
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab === 'All' ? 'Recent Arrivals' : 'Pending Samples'}
            </button>
          ))}
        </div>
      </div>

      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}
      <PageLoader show={loading || updating} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Visit List */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="card space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-3">
              Search & Filter
            </h3>
            <div className="space-y-4">
              <div className="relative">
                <i className="fa fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  placeholder="PIN, Token or Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border-0 rounded-xl text-sm focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase pl-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    style={{ colorScheme: 'light' }}
                    className="w-full p-2 bg-slate-50 border-0 rounded-lg text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase pl-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    style={{ colorScheme: 'light' }}
                    className="w-full p-2 bg-slate-50 border-0 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card p-0 overflow-hidden flex-1 min-h-125">
            <DataTable
              columns={columns}
              data={filteredTokens}
              emptyMessage={`No ${activeTab.toLowerCase()} records found.`}
              hideHeader
            />
          </div>
        </div>

        {/* Right Side: Details & Actions */}
        <div className="lg:col-span-8">
          {selectedToken ? (
            <div className="flex flex-col gap-6">
              <div className="card bg-slate-900 border-0 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <FaVial size={120} />
                </div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
                        Visit Information
                      </p>
                      <h2 className="text-3xl font-black">{selectedToken.patientData.name}</h2>
                      <p className="text-slate-400 font-mono text-sm tracking-widest">
                        {selectedToken.patientData.pin} · {selectedToken.tokenNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">
                        Report Status
                      </p>
                      <span
                        className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          selectedToken.state === 'pending'
                            ? 'bg-amber-500 text-white'
                            : 'bg-emerald-500 text-white'
                        }`}
                      >
                        {selectedToken.state}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-8 py-6 border-t border-white/5">
                    <div>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                        Age/Gender
                      </p>
                      <p className="font-bold">
                        {selectedToken.patientData.age} / {selectedToken.patientData.gender}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                        Contact
                      </p>
                      <p className="font-bold">{selectedToken.patientData.mobileNumber}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                        Referral
                      </p>
                      <p className="font-bold italic">
                        {selectedToken.patientData.refDoctor || 'Self'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <FaVial className="text-primary" /> Required Tests
                  </h3>
                  <div className="space-y-4">
                    {selectedToken.tests.map((test) => (
                      <div
                        key={test._id}
                        className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-800">{test.name}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase">
                            {test.sampleType}
                          </p>
                        </div>
                        <span className="text-[10px] font-black bg-white px-2 py-1 rounded-md shadow-sm text-slate-500">
                          {test.sampleQuantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <FaNotesMedical className="text-primary" /> Phlebotomy Remarks
                  </h3>
                  <textarea
                    rows={4}
                    value={remarks || selectedToken.remark}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter visit remarks (required for report transfer)..."
                    className="w-full p-4 bg-slate-50 border-0 rounded-xl text-sm focus:ring-primary/20 mb-4"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="secondary" onClick={handleSaveRemarks} disabled={!remarks}>
                      Save Remarks
                    </Button>
                    <Button variant="secondary" onClick={handlePrintBarcode}>
                      <FaBarcode className="mr-2" /> Print Barcode
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleSetPending}
                  disabled={selectedToken.state === 'pending'}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 border-amber-600"
                >
                  <FaClock className="mr-2" /> Mark as Pending
                </Button>
                <Button onClick={handleTransfer} className="flex-1">
                  Transfer to Reporting →
                </Button>
              </div>
            </div>
          ) : (
            <div className="card h-full flex flex-col items-center justify-center text-center p-20">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <FaVial className="text-slate-200 text-4xl" />
              </div>
              <h3 className="text-xl font-black text-slate-800">No Visit Selected</h3>
              <p className="text-sm text-slate-400 max-w-75 mt-2">
                Select a patient visit from the left menu to manage their samples and remarks.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
