'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStaffDetails } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';

const SEARCH_FIELDS = [
  { value: 'Shift', label: 'Search By Shift' },
  { value: 'CNIC', label: 'Search By CNIC' },
  { value: 'CONTACT', label: 'Search By Contact #' },
];

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'contactNumber', label: 'Contact #' },
  { key: 'cnic', label: 'CNIC' },
  { key: 'shift', label: 'Shift' },
  {
    key: 'actions',
    label: 'Detail',
    render: (row, onView) => (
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

export default function ViewStaffPage() {
  const router = useRouter();
  const [staffData, setStaffData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedField, setSelectedField] = useState('Shift');
  const [queries, setQueries] = useState({ Shift: '', CNIC: '', CONTACT: '' });

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await getStaffDetails(currentPage, 10);
        const data = res.staffDetails.filter((d) => d._id !== currentUser?._id);
        setStaffData(data);
        setTotalPages(res.totalPages);
      } catch {
        console.error('Failed to fetch staff data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentPage]);

  const handleView = (data) => {
    router.push(`/admin/staff/${data._id}`);
  };

  const handleQueryChange = (field, value) => {
    setQueries((prev) => ({ ...prev, [field]: value }));
  };

  const filteredData = staffData.filter((d) => {
    if (selectedField === 'Shift')
      return d.shift?.toLowerCase().includes(queries.Shift.toLowerCase());
    if (selectedField === 'CONTACT') return d.contactNumber?.includes(queries.CONTACT);
    if (selectedField === 'CNIC') return d.cnic?.includes(queries.CNIC);
    return true;
  });

  const columns = COLUMNS.map((col) =>
    col.key === 'actions' ? { ...col, render: (row) => col.render(row, handleView) } : col
  );

  return (
    <div>
      <SearchFilter
        title="Search Here"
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
          loading={loading}
          emptyMessage="No staff records found."
        />
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}
