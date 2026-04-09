'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAllTestReportDetails } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import { FaCalendarCheck } from 'react-icons/fa';

const SEARCH_FIELDS = [
  { value: 'PIN', label: 'Search By PIN' },
  { value: 'CONTACT', label: 'Search By Contact #' },
  { value: 'CNIC', label: 'Search By CNIC' },
];

export default function SearchTestReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedField, setSelectedField] = useState('PIN');
  const [queries, setQueries] = useState({ PIN: '', CONTACT: '', CNIC: '' });

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getAllTestReportDetails();
        setReports(res.data || []); // Show all for search
      } catch {
        console.error('Failed to load all test reports');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleQueryChange = (field, value) => setQueries((prev) => ({ ...prev, [field]: value }));

  const filteredData = reports.filter((r) => {
    const q = queries[selectedField].toLowerCase();
    if (!q) return true;
    const p = r.patientDetails || {};
    if (selectedField === 'PIN') return p.pin?.toLowerCase().includes(q);
    if (selectedField === 'CONTACT') return p.mobileNumber?.includes(q);
    if (selectedField === 'CNIC') return p.cnic?.replace(/-/g, '').includes(q.replace(/-/g, ''));
    return true;
  });

  const columns = [
    { key: 'pin', label: 'PIN', render: (_, row) => row.patientDetails?.pin },
    {
      key: 'tokenNumber',
      label: 'Token No',
      render: (val) => <span className="font-mono font-bold text-primary">{val}</span>,
    },
    { key: 'name', label: 'Name', render: (_, row) => row.patientDetails?.name },
    { key: 'cnic', label: 'CNIC', render: (_, row) => row.patientDetails?.cnic },
    { key: 'mobile', label: 'Mobile', render: (_, row) => row.patientDetails?.mobileNumber },
    { key: 'dateTime', label: 'Date', render: (val) => val },
    {
      key: 'state',
      label: 'Status',
      render: (val) => (
        <span
          className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
            val === 'Delivered'
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-amber-100 text-amber-700 shadow-amber-50 shadow-sm'
          }`}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Receipt',
      render: (_, row) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            sessionStorage.setItem('currentReport', JSON.stringify(row));
            router.push(`/receptionist/tokens/view/${row._id}`);
          }}
        >
          Receipt
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageLoader show={loading} />

      <div className="flex px-4 items-center justify-between mb-6">
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border border-emerald-100 no-print">
          <FaCalendarCheck />{' '}
          {new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })} Logs
        </div>
      </div>

      <div className="mb-6">
        <SearchFilter
          title="Search Records"
          fields={SEARCH_FIELDS}
          selectedField={selectedField}
          queries={queries}
          onFieldChange={setSelectedField}
          onQueryChange={handleQueryChange}
        />
      </div>

      <div className="card p-0 overflow-hidden shadow-2xl border-slate-100">
        <DataTable
          columns={columns}
          data={filteredData}
          emptyMessage="No historical reports found matching your search."
        />
      </div>
    </div>
  );
}
