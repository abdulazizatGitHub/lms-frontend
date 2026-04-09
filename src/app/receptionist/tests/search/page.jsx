'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { fetchTests } from '@/lib/api';
import DataTable from '@/components/ui/DataTable';
import SearchFilter from '@/components/ui/SearchFilter';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';

const SEARCH_FIELDS = [
  { value: 'Name', label: 'Search By Name' },
  { value: 'Code', label: 'Search By Code' },
];

export default function SearchTestPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get('patientId');
  const patientName = searchParams.get('name');

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedField, setSelectedField] = useState('Name');
  const [queries, setQueries] = useState({ Name: '', Code: '' });
  const [selectedTests, setSelectedTests] = useState([]);

  useEffect(() => {
    const loadTests = async () => {
      try {
        const res = await fetchTests();
        const formattedTests = (res.data || []).map((t) => ({
          ...t,
          price:
            t.price && typeof t.price === 'object'
              ? Number(
                  t.price.d
                    ? t.price.d.join('') / Math.pow(10, t.price.e)
                    : t.price.value || t.price
                )
              : Number(t.price || 0),
        }));
        setTests(formattedTests);
      } catch {
        console.error('Failed to load tests');
      } finally {
        setLoading(false);
      }
    };
    loadTests();
  }, []);

  const handleQueryChange = (field, value) => setQueries((prev) => ({ ...prev, [field]: value }));

  const filteredData = useMemo(() => {
    const q = queries[selectedField].toLowerCase();
    if (!q) return [];
    return tests.filter((t) => {
      if (selectedField === 'Name') return t.name?.toLowerCase().includes(q);
      if (selectedField === 'Code') return t.code?.toLowerCase().includes(q);
      return true;
    });
  }, [tests, selectedField, queries]);

  const toggleTest = (test) => {
    setSelectedTests((prev) =>
      prev.some((t) => t.id === test.id) ? prev.filter((t) => t.id !== test.id) : [...prev, test]
    );
  };

  const handleProceed = () => {
    if (selectedTests.length === 0) return;

    // Store selected tests in session storage to pass to token generation
    sessionStorage.setItem('selectedTests', JSON.stringify(selectedTests));
    router.push(
      `/receptionist/tokens?patientId=${patientId}&name=${encodeURIComponent(patientName)}`
    );
  };

  const columns = [
    {
      key: 'select',
      label: '',
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedTests.some((t) => t.id === row.id)}
          onChange={() => toggleTest(row)}
          className="accent-primary w-4 h-4"
        />
      ),
    },
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Test Name' },
    { key: 'type', label: 'Type' },
    { key: 'sampleType', label: 'Sample' },
    { key: 'price', label: 'Price', render: (row) => `Rs. ${row.price || 0}` },
    { key: 'sampleQuantity', label: 'Qty' },
  ];

  return (
    <div>
      <div className="card border-primary-glow mb-8 animate-fade-in no-print">
        <div className="flex justify-between items-center px-4 py-2">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
              Session Context
            </p>
            <p className="text-sm font-bold text-slate-700">
              Patient: <span className="text-primary">{patientName}</span> ({patientId})
            </p>
          </div>
          {selectedTests.length > 0 && (
            <div className="flex items-center gap-6">
              <p className="text-[11px] font-black text-slate-400 uppercase">
                {selectedTests.length} tests selected
              </p>
              <Button onClick={handleProceed} size="sm" className="shadow-lg shadow-primary/25">
                Generate Token →
              </Button>
            </div>
          )}
        </div>
      </div>

      <PageLoader show={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SearchFilter
            title="Search Catalogue"
            fields={SEARCH_FIELDS}
            selectedField={selectedField}
            queries={queries}
            onFieldChange={setSelectedField}
            onQueryChange={handleQueryChange}
          />

          <div className="card p-0 overflow-hidden min-h-100">
            <DataTable
              columns={columns}
              data={filteredData}
              emptyMessage={
                queries[selectedField]
                  ? 'No matching tests found.'
                  : 'Start typing to search tests...'
              }
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card sticky top-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">
              Selection Summary
            </h3>
            {selectedTests.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No tests selected yet.</p>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="max-h-75 overflow-y-auto pr-2">
                  {selectedTests.map((t) => (
                    <div
                      key={t.id}
                      className="flex justify-between items-center py-2 border-bottom border-slate-100 last:border-0"
                    >
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-slate-800 truncate">{t.name}</p>
                        <p className="text-xs text-slate-500">{t.code}</p>
                      </div>
                      <p className="text-sm font-mono font-semibold text-primary">
                        Rs.{Number(t.price)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-top-2 border-dashed border-slate-200 mt-2">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-base font-bold text-slate-900">Total Amount</span>
                    <span className="text-lg font-black text-primary">
                      Rs. {selectedTests.reduce((sum, t) => sum + t.price, 0)}
                    </span>
                  </div>
                  <Button onClick={handleProceed} className="w-full">
                    Complete Selection
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
