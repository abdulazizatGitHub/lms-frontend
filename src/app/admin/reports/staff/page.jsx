'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStaffByRole } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';

const SEARCH_FIELDS = [
  { value: 'Shift', label: 'Search By Shift' },
  { value: 'CNIC', label: 'Search By CNIC' },
];

const buildColumns = (onView) => [
  { key: 'name', label: 'Name' },
  { key: 'contactNumber', label: 'Contact #' },
  { key: 'cnic', label: 'CNIC' },
  { key: 'role', label: 'Role' },
  { key: 'shift', label: 'Shift' },
  {
    key: 'actions',
    label: 'Details',
    render: (row) => (
      <Button
        variant="secondary"
        onClick={() => onView(row)}
        className="p-[0.375rem_0.875rem] text-[0.8125rem]"
      >
        View
      </Button>
    ),
  },
];

export default function StaffReportPage() {
  const router = useRouter();
  const [staffData, setStaffData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedField, setSelectedField] = useState('Shift');
  const [queries, setQueries] = useState({ Shift: '', CNIC: '' });

  const currentUser =
    typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null;

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getStaffByRole();
        const data = res.data.filter((d) => d._id !== currentUser?._id);
        setStaffData(data);
      } catch {
        console.error('Failed to fetch staff report');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleView = (data) => router.push(`/admin/staff/${data._id}`);

  const handleQueryChange = (field, value) => setQueries((prev) => ({ ...prev, [field]: value }));

  const filteredData = (staffData || []).filter((d) => {
    if (selectedField === 'Shift')
      return d.shift?.toLowerCase().includes(queries.Shift.toLowerCase());
    if (selectedField === 'CNIC') return d.cnic?.includes(queries.CNIC);
    return true;
  });

  return (
    <div>
      <SearchFilter
        title="Staff Sales Report"
        fields={SEARCH_FIELDS}
        selectedField={selectedField}
        queries={queries}
        onFieldChange={setSelectedField}
        onQueryChange={handleQueryChange}
      />

      <div className="card p-0 overflow-hidden">
        <DataTable
          columns={buildColumns(handleView)}
          data={filteredData}
          loading={loading}
          emptyMessage="No staff found."
        />
      </div>
    </div>
  );
}
