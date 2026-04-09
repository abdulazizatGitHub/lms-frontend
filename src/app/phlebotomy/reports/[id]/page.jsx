'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { addPhlebotomyReport, updateToken } from '@/lib/api';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';
import { FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import JsBarcode from 'jsbarcode';

export default function PhlebotomyReportEntryPage() {
  const params = useParams();
  const router = useRouter();
  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testResults, setTestResults] = useState({});
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });
  const [user, setUser] = useState({});

  const canvasRef = useRef(null);

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    const stored = sessionStorage.getItem('selectedVisit');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed._id === params.id) {
        setVisit(parsed);
        setLoading(false);
      } else {
        showAlert('Visit context mismatch. Returning to tests.', 'error');
        router.push('/phlebotomy/tests');
      }
    } else {
      showAlert('No visit selected. Returning to tests.', 'error');
      router.push('/phlebotomy/tests');
    }
  }, [params.id, router]);

  useEffect(() => {
    if (visit?.patientData?.pin && canvasRef.current) {
      JsBarcode(canvasRef.current, visit.patientData.pin, {
        format: 'CODE128',
        displayValue: true,
        width: 1,
        height: 40,
        margin: 10,
        fontSize: 12,
      });
    }
  }, [visit]);

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 4000);
  };

  const handleInputChange = (testName, value) => {
    setTestResults((prev) => ({ ...prev, [testName]: value }));
  };

  const handleFinalize = async (e) => {
    e.preventDefault();
    setSaving(true);

    const now = new Date();
    const formattedDate = now.toISOString().split('T')[0];
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const reportPayload = {
      tokenNumber: visit.tokenNumber,
      state: 'Finalized',
      patientDetails: visit.patientData,
      report: visit.tests.map((t) => ({
        name: t.name,
        result: testResults[t.name] || '',
        referenceValue:
          visit.patientData.gender?.toLowerCase() === 'male'
            ? `${t.normalRange.male.from} - ${t.normalRange.male.to}`
            : `${t.normalRange.female.from} - ${t.normalRange.female.to}`,
        unit: t.unit,
      })),
      remarks: visit.remark,
      generatedBy: user.name,
      dateTime: formattedDate,
      time: formattedTime,
    };

    try {
      // 1. Save Phlebotomy Report
      const res = await addPhlebotomyReport(reportPayload);

      // 2. Update Token status to Finalized
      await updateToken(visit._id, { ...visit, state: 'Finalized' });

      if (res.data.message === true) {
        showAlert('Report finalized successfully!');
        setTimeout(() => router.push('/phlebotomy/tests'), 1500);
      }
    } catch {
      showAlert('Failed to finalize report. Check network connectivity.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader show />;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <header className="mb-8 flex justify-between items-center no-print">
        <Button variant="secondary" onClick={() => router.back()}>
          <FaArrowLeft className="mr-2" /> Back to Tests
        </Button>
        <h1 className="text-xl font-black text-slate-800 uppercase tracking-widest">
          Entry Results
        </h1>
      </header>

      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}
      <PageLoader show={saving} />

      <div className="bg-white p-10 shadow-2xl rounded-sm border border-slate-200">
        {/* Report Header for reference */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-2xl">
              🔬
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 leading-tight">SIRAJ SHAHEED LAB</h2>
              <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">
                Diagnostic Center
              </p>
            </div>
          </div>
          <canvas ref={canvasRef} />
        </div>

        {/* Patient Summary */}
        <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-10 bg-slate-50 p-6 rounded-xl border border-slate-100">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">Patient Name</p>
            <p className="text-base font-black text-slate-900">{visit.patientData.name}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase">Token / PIN</p>
            <p className="text-base font-black text-slate-900">
              {visit.tokenNumber} / {visit.patientData.pin}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">Age / Gender</p>
            <p className="text-sm font-bold text-slate-700">
              {visit.patientData.age} / {visit.patientData.gender}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase">Registered Date</p>
            <p className="text-sm font-bold text-slate-700">{visit.dateTime}</p>
          </div>
        </div>

        {/* Result Entry Form */}
        <form onSubmit={handleFinalize}>
          <div className="mb-10 text-center">
            <h3 className="inline-block px-8 py-2 bg-slate-900 text-white rounded-full text-xs font-black uppercase tracking-widest">
              Entering Test Findings
            </h3>
          </div>

          <table className="w-full mb-10">
            <thead>
              <tr className="border-b-2 border-slate-900 text-left">
                <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Investigation
                </th>
                <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                  Result Input
                </th>
                <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                  Reference Range
                </th>
                <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">
                  Unit
                </th>
              </tr>
            </thead>
            <tbody>
              {visit.tests.map((test) => (
                <tr
                  key={test._id}
                  className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="py-5 px-4">
                    <p className="text-sm font-black text-slate-800">{test.name}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase">
                      {test.sampleType}
                    </p>
                  </td>
                  <td className="py-5 px-4 flex justify-center">
                    <input
                      type="text"
                      required
                      placeholder="Val..."
                      value={testResults[test.name] || ''}
                      onChange={(e) => handleInputChange(test.name, e.target.value)}
                      className="w-24 text-center py-2 px-3 bg-white border border-slate-200 rounded-lg text-sm font-black text-primary focus:ring-primary focus:border-primary"
                    />
                  </td>
                  <td className="py-5 px-4 text-center">
                    <span className="text-xs font-bold text-slate-500">
                      {visit.patientData.gender?.toLowerCase() === 'male'
                        ? `${test.normalRange.male.from} - ${test.normalRange.male.to}`
                        : `${test.normalRange.female.from} - ${test.normalRange.female.to}`}
                    </span>
                  </td>
                  <td className="py-5 px-4 text-right">
                    <span className="text-xs font-black text-slate-400 uppercase">{test.unit}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-col gap-6 items-center">
            <div className="w-full p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-4">
              <div className="p-2 bg-white rounded-lg text-amber-500 shadow-sm">
                <FaCheckCircle />
              </div>
              <div>
                <p className="text-xs font-black text-amber-800 uppercase">Verification Step</p>
                <p className="text-[11px] text-amber-700 leading-tight">
                  Please ensure all values are verified by a qualified pathologist before
                  finalization. Once finalized, the report status will change to "Finalized" and
                  become available for delivery.
                </p>
              </div>
            </div>

            <div className="flex gap-4 w-full justify-center">
              <Button variant="secondary" onClick={() => router.back()} type="button">
                Discard
              </Button>
              <Button type="submit" disabled={saving} className="px-16 h-14 text-lg">
                Finalize & Save Report →
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
