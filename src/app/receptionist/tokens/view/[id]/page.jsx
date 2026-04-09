'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { updateReport, getTestReportDetails } from '@/lib/api';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import {
  FaPhone,
  FaEnvelope,
  FaPrint,
  FaArrowLeft,
  FaCheckCircle,
  FaMicroscope,
} from 'react-icons/fa';
import JsBarcode from 'jsbarcode';

export default function ReportDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const canvasRef = useRef(null);
  const [user, setUser] = useState({});

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    const stored = sessionStorage.getItem('currentReport');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed._id === params.id) {
        setData(parsed);
        setLoading(false);
      } else {
        fetchReport();
      }
    } else {
      fetchReport();
    }
  }, [params.id]);

  const fetchReport = async () => {
    try {
      const res = await getTestReportDetails();
      const report = res.data?.find((r) => r._id === params.id);
      setData(report);
    } catch {
      console.error('Failed to fetch report details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (data?.patientDetails?.pin && canvasRef.current) {
      JsBarcode(canvasRef.current, data.patientDetails.pin, {
        format: 'CODE128',
        displayValue: true,
        width: 1,
        height: 40,
        margin: 10,
        fontSize: 12,
      });
    }
  }, [data]);

  const handlePrint = async () => {
    if (data.state !== 'Delivered') {
      await markAsDelivered();
    }
    window.print();
  };

  const markAsDelivered = async () => {
    setUpdating(true);
    try {
      const updated = { ...data, state: 'Delivered' };
      await updateReport(data._id, updated);
      setData(updated);
    } catch {
      console.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <PageLoader show />;
  if (!data) return <div className="p-10 text-center">Report not found.</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <header className="mb-6 flex justify-between items-center no-print">
        <Button variant="secondary" onClick={() => router.back()}>
          <FaArrowLeft className="mr-2" /> Back
        </Button>
        <div className="flex gap-4">
          {data.state === 'Delivered' ? (
            <div className="flex items-center gap-2 text-primary font-bold px-4 py-2 bg-primary-soft rounded-lg">
              <FaCheckCircle /> Status: Delivered
            </div>
          ) : (
            <Button onClick={markAsDelivered} disabled={updating} variant="secondary">
              {updating ? 'Updating...' : 'Mark as Delivered'}
            </Button>
          )}
          <Button onClick={handlePrint}>
            <FaPrint className="mr-2" /> Print Receipt
          </Button>
        </div>
      </header>

      {/* Report Canvas */}
      <div className="bg-white p-12 shadow-2xl rounded-sm border border-slate-200 print:shadow-none print:border-0 print:p-0">
        {/* Header */}
        <div className="flex justify-between items-start border-b-4 border-primary pb-6 mb-8">
          <div className="flex gap-6">
            <div className="w-16 h-16 bg-primary-soft rounded-2xl flex items-center justify-center">
              <FaMicroscope size={32} className="text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                Siraj Shaheed Medical Lab
              </h1>
              <h3 className="text-primary font-bold text-sm tracking-widest uppercase mb-1">
                Accurate • Caring • Instant
              </h3>
              <p className="text-xs text-slate-500 max-w-75">
                Opposite Cat A Hospital DHQ Batkhela, Distt Malakand 21010
              </p>
            </div>
          </div>
          <div className="text-right text-xs space-y-1 text-slate-600 font-medium">
            <p className="flex items-center justify-end gap-2">
              <FaPhone className="text-primary" /> 0300-9854565 / 0303-0094836
            </p>
            <p className="flex items-center justify-end gap-2">
              <FaEnvelope className="text-primary" /> doctorkhan123@gmail.com
            </p>
          </div>
        </div>

        {/* Patient Details */}
        <div className="grid grid-cols-3 gap-8 mb-8 bg-slate-50 px-6 py-6 rounded-xl border border-slate-100">
          <div className="space-y-2">
            <h3 className="text-base font-black text-slate-900 border-b border-slate-200 pb-1 mb-2">
              {data.patientDetails.name}
            </h3>
            <p className="text-xs font-bold text-slate-400 uppercase">
              PID:{' '}
              <span className="text-slate-900 font-mono tracking-wider">
                {data.patientDetails.pin}
              </span>
            </p>
            <p className="text-xs font-bold text-slate-400 uppercase">
              Age/Sex:{' '}
              <span className="text-slate-900">
                {data.patientDetails.age} / {data.patientDetails.gender}
              </span>
            </p>
            <p className="text-xs font-bold text-slate-400 uppercase">
              Contact: <span className="text-slate-900">{data.patientDetails.mobileNumber}</span>
            </p>
          </div>
          <div className="border-l border-slate-200 pl-8 space-y-2">
            <p className="text-xs font-bold text-primary uppercase mb-2">Sample Collection</p>
            <p className="text-sm font-bold text-slate-800 leading-tight">
              Siraj Shaheed Medical Laboratory, Batkhela
            </p>
            <div className="pt-2">
              <p className="text-xs font-bold text-slate-400 uppercase">Referred By</p>
              <p className="text-sm font-black text-slate-800 italic">
                {data.patientDetails.refDoctor || 'Self'}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            <canvas ref={canvasRef} />
          </div>
        </div>

        {/* Test Findings */}
        <div className="mb-12">
          <h2 className="text-center text-xl font-black text-slate-900 underline decoration-slate-900 decoration-1 underline-offset-8 mb-8 uppercase tracking-tight">
            Detailed Test Report
          </h2>

          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white border-b-2 border-slate-900">
                <th className="py-3 px-4 text-left text-xs font-black uppercase tracking-wider">
                  Investigation
                </th>
                <th className="py-3 px-4 text-center text-xs font-black uppercase tracking-wider">
                  Result
                </th>
                <th className="py-3 px-4 text-center text-xs font-black uppercase tracking-wider">
                  Reference Value
                </th>
                <th className="py-3 px-4 text-right text-xs font-black uppercase tracking-wider">
                  Unit
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.report?.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-slate-800">{r.name}</td>
                  <td className="py-4 px-4 text-center text-sm font-black text-primary">
                    {r.result}
                  </td>
                  <td className="py-4 px-4 text-center text-sm font-medium text-slate-500">
                    {r.referenceValue}
                  </td>
                  <td className="py-4 px-4 text-right text-sm font-bold text-slate-700">
                    {r.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-slate-100 pt-8 mt-auto">
          <p className="text-[10px] font-black text-center text-slate-400 uppercase tracking-widest mb-10 italic">
            This Report is For Intended Medical Professional Reference Only
          </p>

          <div className="grid grid-cols-2 gap-20 mb-8 px-10">
            <div className="text-center">
              <div className="h-12 flex items-end justify-center font-bold text-slate-900 text-sm pb-2 border-b border-slate-900 uppercase">
                {data.generatedBy}
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase mt-2">Pathologist</p>
            </div>
            <div className="text-center">
              <div className="h-12 flex items-end justify-center font-bold text-slate-900 text-sm pb-2 border-b border-slate-900 uppercase">
                {user.name}
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase mt-2">Receptionist</p>
            </div>
          </div>

          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            <p>
              Prepared On: {data.dateTime} {data.time}
            </p>
            <p>System Generated by LabSystem Core v2.0</p>
          </div>
        </div>
      </div>
    </div>
  );
}
