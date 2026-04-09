'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getPatientDetails } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';

const SEARCH_FIELDS = [
  { value: 'PIN', label: 'Search By PIN' },
  { value: 'CONTACT', label: 'Search By Contact #' },
  { value: 'CNIC', label: 'Search By CNIC' },
];

export default function SearchPatientPage() {
  const router = useRouter();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedField, setSelectedField] = useState('PIN');
  const [queries, setQueries] = useState({ PIN: '', CONTACT: '', CNIC: '' });
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getPatientDetails(1, 500);
        setPatients(res.patientDetails || []);
      } catch {
        console.error('Failed to load patients');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleQueryChange = (field, value) => setQueries((prev) => ({ ...prev, [field]: value }));

  const hasQuery =
    (selectedField === 'PIN' && queries.PIN.length >= 4) ||
    (selectedField === 'CONTACT' && queries.CONTACT.length >= 6) ||
    (selectedField === 'CNIC' && queries.CNIC.length >= 10);

  const filteredData = !hasQuery
    ? []
    : patients.filter((p) => {
        if (selectedField === 'PIN')
          return p.pin?.toLowerCase().includes(queries.PIN.toLowerCase());
        if (selectedField === 'CONTACT')
          return p.mobileNumber?.replace(/\D/g, '').includes(queries.CONTACT);
        if (selectedField === 'CNIC')
          return p.cnic?.replace(/-/g, '').includes(queries.CNIC.replace(/-/g, ''));
        return true;
      });

  const handleProceed = () => {
    if (!selectedPatient) return;
    router.push(
      `/receptionist/tests/search?patientId=${selectedPatient._id}&pin=${selectedPatient.pin}&name=${encodeURIComponent(selectedPatient.name)}`
    );
  };

  const columns = [
    {
      key: 'select',
      label: '',
      render: (row) => (
        <input
          type="radio"
          name="selectedPatient"
          checked={selectedPatient?._id === row._id}
          onChange={() => setSelectedPatient(row)}
          className="accent-[var(--color-primary)] w-4 h-4"
        />
      ),
    },
    { key: 'pin', label: 'PIN' },
    { key: 'name', label: 'Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'age', label: 'Age' },
    { key: 'cnic', label: 'CNIC' },
    { key: 'mobileNumber', label: 'Mobile #' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <PageLoader show={loading} />

      <SearchFilter
        title="Search Here"
        fields={SEARCH_FIELDS}
        selectedField={selectedField}
        queries={queries}
        onFieldChange={setSelectedField}
        onQueryChange={handleQueryChange}
      />

      {hasQuery && (
        <>
          <div className="card p-0 overflow-hidden mb-4">
            <DataTable
              columns={columns}
              data={filteredData}
              emptyMessage="No patients found with that search."
            />
          </div>
          {selectedPatient && (
            <div className="flex justify-end">
              <Button onClick={handleProceed}>Proceed to Test Selection →</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
