'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getPatientDetails } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';

const SEARCH_FIELDS = [
  { value: 'PIN', label: 'Search By PIN' },
  { value: 'CONTACT', label: 'Search By Contact #' },
  { value: 'CNIC', label: 'Search By CNIC' },
];

const buildColumns = (onView) => [
  { key: 'pin', label: 'PIN' },
  { key: 'name', label: 'Name' },
  { key: 'mobileNumber', label: 'Contact #' },
  { key: 'cnic', label: 'CNIC' },
  {
    key: 'actions',
    label: 'Detail',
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

export default function ViewPatientsPage() {
  const router = useRouter();
  const [patientData, setPatientData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedField, setSelectedField] = useState('PIN');
  const [queries, setQueries] = useState({ PIN: '', CONTACT: '', CNIC: '' });

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await getPatientDetails(currentPage, 10);
        setPatientData(res.patientDetails);
        setTotalPages(res.totalPages);
      } catch {
        console.error('Failed to fetch patients');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [currentPage]);

  const handleView = (data) => {
    router.push(`/admin/patients/${data._id}`);
  };

  const handleQueryChange = (field, value) => {
    setQueries((prev) => ({ ...prev, [field]: value }));
  };

  const filteredData = patientData.filter((d) => {
    if (selectedField === 'PIN') return d.pin?.includes(queries.PIN);
    if (selectedField === 'CONTACT') return d.mobileNumber?.includes(queries.CONTACT);
    if (selectedField === 'CNIC') return d.cnic?.includes(queries.CNIC);
    return true;
  });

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
          columns={buildColumns(handleView)}
          data={filteredData}
          loading={loading}
          emptyMessage="No patient records found."
        />
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}
