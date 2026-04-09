'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTestReportDetails } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';

const SEARCH_FIELDS = [
  { value: 'PIN', label: 'Search By PIN' },
  { value: 'CONTACT', label: 'Search By Contact #' },
  { value: 'CNIC', label: 'Search By CNIC' },
];

export default function ViewTestReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedField, setSelectedField] = useState('PIN');
  const [queries, setQueries] = useState({ PIN: '', CONTACT: '', CNIC: '' });

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getTestReportDetails();
        // The original code filters for today's reports
        const today = new Date().toISOString().split('T')[0];
        const todayReports = (res.data || []).filter((item) => {
          const itemDate = new Date(item.dateTime).toISOString().split('T')[0];
          return itemDate === today;
        });
        setReports(todayReports);
      } catch {
        console.error('Failed to load test reports');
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
    { key: 'dateTime', label: 'Date/Time', render: (val, row) => `${val} ${row.time || ''}` },
    {
      key: 'state',
      label: 'Status',
      render: (val) => (
        <span className={`badge ${val === 'Delivered' ? 'badge-success' : 'badge-warning'}`}>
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
            // Store data in session to be picked up by the details page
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

      <SearchFilter
        title="Search Reports"
        fields={SEARCH_FIELDS}
        selectedField={selectedField}
        queries={queries}
        onFieldChange={setSelectedField}
        onQueryChange={handleQueryChange}
      />

      <div className="card p-0 overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredData}
          emptyMessage="No reports found for today."
        />
      </div>
    </div>
  );
}
