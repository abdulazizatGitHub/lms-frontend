'use client';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  getPatientDetails,
  registerPatient,
  fetchTests,
  getGeneratedToken,
  saveToken,
} from '@/lib/api';
import { patientRegistrationSchema } from '@/lib/validations/patient.schema';

// UI Components
import Button from '@/components/ui/Button';
import InputField from '@/components/ui/InputField';
import SelectField from '@/components/ui/SelectField';
import DataTable from '@/components/ui/DataTable';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';
import TokenThermalPrint from '@/components/receptionist/TokenThermalPrint';

// Icons
import {
  FaUserPlus,
  FaSearch,
  FaFlask,
  FaFileInvoiceDollar,
  FaTrash,
  FaPrint,
  FaArrowRight,
  FaCheckCircle,
  FaUserInjured,
  FaIdCard,
} from 'react-icons/fa';

const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
];

export default function ReceptionDeskPage() {
  // -- Logic States --
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  // -- Data States --
  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);
  const [pin, setPin] = useState(''); // For registration

  // -- Selection States --
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedTests, setSelectedTests] = useState([]);
  const [isRegistering, setIsRegistering] = useState(false);

  // -- Search States --
  const [patientSearchField, setPatientSearchField] = useState('PIN'); // PIN, CONTACT, CNIC
  const [patientQuery, setPatientQuery] = useState('');
  const [testQuery, setTestQuery] = useState('');

  // -- Token States --
  const [tokenInfo, setTokenInfo] = useState(null); // { tokenNumber, isSaved }

  const testSearchRef = useRef(null);

  // -- React Hook Form for Registration --
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(patientRegistrationSchema),
  });

  // -- Initial Fetch --
  useEffect(() => {
    const initFetch = async () => {
      try {
        const [patData, testData] = await Promise.all([getPatientDetails(1, 1000), fetchTests()]);
        setPatients(patData.patientDetails || []);
        setTests(testData.data || []);
        generateNewPin(patData.patientDetails?.length || 0);
      } catch (err) {
        console.error('Failed to load initial data', err);
        showAlert('Could not load patient/test data. Refresh required.', 'error');
      } finally {
        setLoading(false);
      }
    };
    initFetch();
  }, []);

  // -- Helpers --
  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 4000);
  };

  const generateNewPin = (count) => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = ('0' + (now.getMonth() + 1)).slice(-2);
    const counter = ('000' + (count + 1)).slice(-3);
    setPin(`LMS-${year}${month}-${counter}`);
  };

  const resetFlow = () => {
    setSelectedPatient(null);
    setSelectedTests([]);
    setTokenInfo(null);
    setPatientQuery('');
    setTestQuery('');
    setIsRegistering(false);
    reset(); // Clear registration form
    // Regenerate PIN based on current patients count
    generateNewPin(patients.length);
  };

  // -- Handlers --
  const onRegisterPatient = async (data) => {
    try {
      const payload = { ...data, pin };
      const res = await registerPatient(payload);
      if (res.status === 200 || res.status === 201) {
        const newPatient = { ...payload, _id: res.data._id || pin }; // Fallback id
        setPatients((prev) => [newPatient, ...prev]);
        setSelectedPatient(newPatient);
        setIsRegistering(false);
        showAlert('Patient registered successfully!');
        // Focus test search after short delay
        setTimeout(() => testSearchRef.current?.focus(), 100);
      }
    } catch {
      showAlert('Patient registration failed. Check CNIC/Mobile.', 'error');
    }
  };

  // -- Input Masking Helpers --
  const formatCNIC = (val) => {
    const cleaned = val.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 5) formatted = cleaned.slice(0, 5) + '-' + cleaned.slice(5);
    if (cleaned.length > 12) formatted = formatted.slice(0, 13) + '-' + cleaned.slice(12, 13);
    return formatted.slice(0, 15);
  };

  const handleNumericOnly = (e) => {
    if (['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key)) return;
    if (!/^\d$/.test(e.key)) e.preventDefault();
  };

  const toggleTest = (test) => {
    if (tokenInfo?.isSaved) return; // Prevent edits after saving token
    setSelectedTests((prev) =>
      prev.some((t) => t.id === test.id) ? prev.filter((t) => t.id !== test.id) : [...prev, test]
    );
  };

  const handleGenerateToken = async () => {
    if (!selectedPatient || selectedTests.length === 0) return;
    setSaving(true);

    try {
      // 1. Generate Token Number
      const tokens = await getGeneratedToken(1, 1000);
      const day = new Date().getDate().toString().padStart(2, '0');
      const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
      const counter = (tokens?.length || 0) + 1;
      const formattedCounter = counter.toString().padStart(3, '0');
      const generatedTokenNumber = `BTK-${month}${day}-${formattedCounter}`;

      // 2. Save Token
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const now = new Date();
      const payload = {
        tokenNumber: generatedTokenNumber,
        patientId: selectedPatient?._id,
        tests: selectedTests.map((t) => ({
          testId: t._id || t.id,
          priceAtSale: Number(t.price),
        })),
        grandTotal: selectedTests.reduce((sum, t) => sum + Number(t.price), 0),
        date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: now.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: true,
        }),
        generatedBy: user.userName || user.name || 'system',
        state: 'generated',
        remark: '',
      };

      await saveToken(payload);
      setTokenInfo({ tokenNumber: generatedTokenNumber, isSaved: true });
      showAlert('Token generated and saved!');
    } catch {
      showAlert('Checkout failed. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // -- Filtering Logic --
  const filteredPatients = useMemo(() => {
    if (patientQuery.length < 3) return [];
    const q = patientQuery.toLowerCase();
    return patients
      .filter((p) => {
        if (patientSearchField === 'PIN') return p.pin?.toLowerCase().includes(q);
        if (patientSearchField === 'CONTACT') return p.mobileNumber?.includes(q);
        if (patientSearchField === 'CNIC') return p.cnic?.includes(q.replace(/-/g, ''));
        return false;
      })
      .slice(0, 5); // Limit for performance/UI
  }, [patients, patientQuery, patientSearchField]);

  const filteredTests = useMemo(() => {
    const q = testQuery.toLowerCase();
    if (!q) return tests.slice(0, 50); // Show some initially
    return tests.filter(
      (t) => t.name?.toLowerCase().includes(q) || t.code?.toLowerCase().includes(q)
    );
  }, [tests, testQuery]);

  const grandTotal = useMemo(
    () => selectedTests.reduce((sum, t) => sum + Number(t.price || 0), 0),
    [selectedTests]
  );

  if (loading) return <PageLoader show />;

  return (
    <div className="max-w-400 mx-auto p-4">
      <header className="mb-8 flex justify-between items-center no-print">
        <div>
          <h1 className="page-title text-3xl mb-1">Reception Desk</h1>
          <p className="page-subtitle">
            Centralized hub for patient entry, test selection, and billing.
          </p>
        </div>
        <div className="flex gap-4">
          {selectedPatient && (
            <Button variant="secondary" onClick={resetFlow} className="flex items-center gap-2">
              Next Patient <FaArrowRight />
            </Button>
          )}
        </div>
      </header>

      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}
      <PageLoader show={saving || isSubmitting} />

      <div className="grid grid-cols-12 gap-6 items-start">
        {/* --- SECTION 1: PATIENT MANAGEMENT (Left: 3/12) --- */}
        <div className="col-span-12 lg:col-span-3 space-y-6 no-print">
          <div className="card border-primary-glow">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
                Patient
              </h3>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setIsRegistering(false)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${!isRegistering ? 'bg-white shadow-sm text-primary' : 'text-slate-500'}`}
                >
                  <FaSearch className="inline mr-1" /> Search
                </button>
                <button
                  onClick={() => setIsRegistering(true)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${isRegistering ? 'bg-white shadow-sm text-primary' : 'text-slate-500'}`}
                >
                  <FaUserPlus className="inline mr-1" /> New
                </button>
              </div>
            </div>

            {!isRegistering ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    {['PIN', 'CONTACT', 'CNIC'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setPatientSearchField(f)}
                        className={`flex-1 py-1 text-[10px] font-black uppercase rounded border ${patientSearchField === f ? 'bg-primary text-white border-primary' : 'bg-white text-slate-400 border-slate-200'}`}
                      >
                        {f === 'CONTACT' ? 'Phone' : f}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder={`Search by ${patientSearchField}...`}
                      value={patientQuery}
                      onChange={(e) => setPatientQuery(e.target.value)}
                      autoFocus
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary-soft outline-none text-sm font-medium transition-all"
                    />
                  </div>
                </div>

                {filteredPatients.length > 0 && (
                  <div className="divide-y divide-slate-50 border border-slate-100 rounded-xl overflow-hidden animate-fade-in">
                    {filteredPatients.map((p) => (
                      <div
                        key={p.pin}
                        onClick={() => {
                          setSelectedPatient(p);
                          setPatientQuery('');
                          setTimeout(() => testSearchRef.current?.focus(), 50);
                        }}
                        className={`p-3 cursor-pointer transition-colors group ${selectedPatient?.pin === p.pin ? 'bg-primary-soft' : 'hover:bg-slate-50'}`}
                      >
                        <p className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">
                          {p.name}
                        </p>
                        <div className="flex justify-between mt-1">
                          <span className="text-[10px] font-mono text-slate-500">{p.pin}</span>
                          <span className="text-[10px] text-slate-400">
                            {p.gender} | {p.age}y
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedPatient && !isRegistering && (
                  <div className="mt-4 p-4 bg-primary-soft border border-primary/20 rounded-xl animate-scale-in">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs">
                        <FaUserInjured />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 leading-tight">
                          {selectedPatient.name}
                        </p>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-tight">
                          {selectedPatient.pin}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-primary/20">
                      <div>
                        <p className="text-[9px] font-bold text-primary uppercase">CNIC</p>
                        <p className="text-[11px] font-medium text-slate-700">
                          {selectedPatient.cnic || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-primary uppercase">Phone</p>
                        <p className="text-[11px] font-medium text-slate-700">
                          {selectedPatient.mobileNumber}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onRegisterPatient)}
                className="space-y-4 animate-slide-up"
              >
                <div className="bg-primary-soft p-3 rounded-xl border border-primary/20 flex justify-between items-center mb-2">
                  <div>
                    <p className="text-[10px] font-bold text-primary-dark uppercase">
                      Assigning PIN
                    </p>
                    <p className="text-sm font-black text-primary font-mono">{pin}</p>
                  </div>
                  <FaIdCard className="text-primary opacity-30 text-xl" />
                </div>

                <InputField
                  label="Patient Name"
                  registration={register('name')}
                  error={errors.name?.message}
                />
                <div className="grid grid-cols-2 gap-3">
                  <InputField
                    label="Age"
                    type="number"
                    onKeyDown={handleNumericOnly}
                    registration={register('age')}
                    error={errors.age?.message}
                  />
                  <SelectField
                    label="Gender"
                    options={GENDER_OPTIONS}
                    registration={register('gender')}
                    error={errors.gender?.message}
                  />
                </div>
                <InputField
                  label="Phone (03xxxxxxxxx)"
                  onKeyDown={handleNumericOnly}
                  maxLength={11}
                  registration={register('mobileNumber')}
                  error={errors.mobileNumber?.message}
                />
                <InputField
                  label="CNIC (13 digits)"
                  placeholder="11111-1111111-1"
                  onChange={(e) => {
                    const formatted = formatCNIC(e.target.value);
                    e.target.value = formatted;
                    register('cnic').onChange(e);
                  }}
                  registration={register('cnic')}
                  error={errors.cnic?.message}
                />
                <InputField
                  label="Address"
                  registration={register('address')}
                  error={errors.address?.message}
                />

                <div className="flex gap-2 pt-2">
                  <Button type="submit" size="sm" className="flex-1">
                    Register & Select
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsRegistering(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* --- SECTION 2: TEST CATALOGUE (Center: 5/12) --- */}
        <div className="col-span-12 lg:col-span-5 space-y-6 no-print">
          <div className="card h-full flex flex-col min-h-150">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
                Catalogue
              </h3>
              <div className="relative w-1/2">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  ref={testSearchRef}
                  type="text"
                  placeholder="Filter name or code..."
                  value={testQuery}
                  onChange={(e) => setTestQuery(e.target.value)}
                  className="w-full pl-8 pr-4 py-1.5 rounded-lg border border-slate-100 bg-slate-50 focus:bg-white focus:border-primary outline-none text-xs font-bold transition-all"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <DataTable
                columns={[
                  {
                    key: 'select',
                    label: '',
                    render: (row) => (
                      <input
                        type="checkbox"
                        checked={selectedTests.some((t) => t.id === row.id)}
                        onChange={() => toggleTest(row)}
                        disabled={tokenInfo?.isSaved}
                        className="accent-primary cursor-pointer w-4 h-4"
                      />
                    ),
                  },
                  { key: 'code', label: 'Code', className: 'text-[10px] font-mono' },
                  {
                    key: 'name',
                    label: 'Test Name',
                    className: 'text-xs font-bold text-slate-800',
                  },
                  { key: 'price', label: 'Price', render: (row) => `Rs. ${row.price || 0}` },
                ]}
                data={filteredTests}
                emptyMessage="No matching tests found."
                className="data-table-compact"
              />
            </div>
          </div>
        </div>

        {/* --- SECTION 3: BILLING & TOKENS (Right: 4/12) --- */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Checkout Card */}
          <div className="card no-print">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">
              Billing Summary
            </h3>

            {selectedTests.length === 0 ? (
              <div className="py-12 text-center">
                <FaFlask className="mx-auto text-4xl text-slate-100 mb-4" />
                <p className="text-sm font-bold text-slate-300 italic">No tests selected yet.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                {/* Basket List */}
                <div className="space-y-3 max-h-62.5 overflow-y-auto pr-2">
                  {selectedTests.map((t) => (
                    <div
                      key={t.id}
                      className="flex justify-between items-center p-3 bg-slate-50 border border-slate-100 rounded-xl group transition-all hover:border-primary/30"
                    >
                      <div>
                        <p className="text-xs font-black text-slate-800">{t.name}</p>
                        <p className="text-[10px] font-mono text-slate-400">{t.code}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-sm font-mono font-semibold text-primary">
                          Rs.{t.price || 0}
                        </p>
                        {!tokenInfo?.isSaved && (
                          <button
                            onClick={() => toggleTest(t)}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total & Action */}
                <div className="pt-6 border-t-2 border-dashed border-slate-200">
                  <div className="flex justify-between items-baseline mb-6">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-tight">
                      Grand Total
                    </span>
                    <span className="text-3xl font-black text-primary tabular-nums">
                      Rs.{grandTotal}
                    </span>
                  </div>

                  {!tokenInfo?.isSaved ? (
                    <Button
                      onClick={handleGenerateToken}
                      className="w-full py-4 text-base font-black flex items-center justify-center gap-3"
                      disabled={!selectedPatient || selectedTests.length === 0}
                    >
                      <FaFileInvoiceDollar /> Generate Token
                    </Button>
                  ) : (
                    <div className="space-y-3 no-print">
                      <div className="bg-[#F0FDF4] p-4 rounded-xl border border-[#86EFAC] flex items-center gap-3 text-[#166534]">
                        <FaCheckCircle className="text-xl" />
                        <div>
                          <p className="text-xs font-black uppercase">Token Generated</p>
                          <p className="text-sm font-bold">{tokenInfo.tokenNumber}</p>
                        </div>
                      </div>
                      <Button
                        variant="primary"
                        onClick={handlePrint}
                        className="w-full py-4 flex items-center justify-center gap-3"
                      >
                        <FaPrint /> Print Thermal Receipt
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Thermal Preview (Only visible after save OR during print) */}
          {tokenInfo?.isSaved && (
            <div className="animate-scale-in">
              <p className="text-[10px] font-black text-center text-slate-400 uppercase mb-3 no-print">
                Receipt Preview
              </p>
              <div className="bg-white p-4 shadow-2xl rounded-sm border border-slate-200 overflow-hidden mx-auto h-fit w-fit">
                <div id="printable-token">
                  <TokenThermalPrint
                    tokenData={{
                      patientId: selectedPatient?.pin,
                      tokenNumber: tokenInfo.tokenNumber,
                    }}
                    patientName={selectedPatient?.name}
                    patientAge={selectedPatient?.age}
                    patientGender={selectedPatient?.gender}
                    patientMobile={selectedPatient?.mobileNumber}
                    tests={selectedTests}
                    total={grandTotal}
                    dateTime={new Date().toLocaleString()}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
