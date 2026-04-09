'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getPatientDetails, deletePatData, updatePatData, getGeneratedToken } from '@/lib/api';
import Button from '@/components/ui/Button';
import InputField from '@/components/ui/InputField';
import SelectField from '@/components/ui/SelectField';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';

export default function PatientDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [patient, setPatient] = useState(null);
  const [editedData, setEditedData] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [visit, setVisit] = useState(0);
  const [lastVisit, setLastVisit] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const res = await getPatientDetails(1, 500);
        const found = res.patientDetails?.find((p) => p._id === id);
        setPatient(found);
        setEditedData(found);

        if (found) {
          const tokens = await getGeneratedToken(1, 500);
          const patTokens = tokens.filter?.((t) => t.patientData?.pin === found.pin) || [];
          setVisit(patTokens.length);
          if (patTokens.length > 0) setLastVisit(patTokens[patTokens.length - 1].dateTime);
        }
      } catch {
        console.error('Failed to load patient');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleDelete = async () => {
    if (typeof window === 'undefined') return;
    if (!window.confirm('Are you sure you want to delete this patient?')) return;
    setLoading(true);
    try {
      await deletePatData(id);
      router.push('/admin/patients');
    } catch {
      showAlert('Failed to delete patient.', 'error');
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updatePatData(editedData);
      setPatient(editedData);
      setShowEdit(false);
      showAlert('Patient updated successfully!', 'success');
    } catch {
      showAlert('Failed to update patient.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setEditedData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (loading) return <PageLoader show />;
  if (!patient)
    return (
      <div className="card text-center py-12 text-text-muted">
        Patient not found.
      </div>
    );

  const field = (label, value) => (
    <div className="border-b border-border pb-3">
      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-[0.9375rem] text-text-main m-0 font-medium">
        {value || '—'}
      </p>
    </div>
  );

  return (
    <div>
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}

      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-text-muted hover:text-primary hover:bg-primary/5 transition-all text-sm font-medium border border-transparent hover:border-primary/20"
          >
            <span className="text-lg">←</span> Back
          </button>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShowEdit(true)}>
            Edit
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
          Personal Detail
        </h3>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-5 mb-8">
          {field('Name', patient.name)}
          {field('Age', patient.age)}
          {field('Gender', patient.gender)}
          {field('CNIC', patient.cnic)}
        </div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
          Contact Detail
        </h3>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-5 mb-8">
          {field('Contact #', patient.mobileNumber)}
          {field('Email', patient.email)}
          {field('Address', patient.address)}
        </div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
          Visiting Detail
        </h3>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-5">
          {field('PIN', patient.pin)}
          {field('Last Visit', lastVisit || 'N/A')}
          {field('Total Visits', visit)}
        </div>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="loader-overlay flex items-center justify-center">
          <div className="card max-w-140 w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="m-0 text-lg font-bold">Edit Patient Details</h2>
              <button
                onClick={() => setShowEdit(false)}
                className="bg-none border-none text-2xl cursor-pointer text-text-muted"
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Name"
                name="name"
                value={editedData?.name || ''}
                onChange={handleChange}
              />
              <InputField
                label="Age"
                name="age"
                type="number"
                value={editedData?.age || ''}
                onChange={handleChange}
              />
              <SelectField
                label="Gender"
                name="gender"
                value={editedData?.gender || ''}
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                ]}
                onChange={handleChange}
              />
              <InputField
                label="CNIC"
                name="cnic"
                value={editedData?.cnic || ''}
                onChange={handleChange}
              />
              <InputField
                label="Contact No"
                name="mobileNumber"
                value={editedData?.mobileNumber || ''}
                onChange={handleChange}
              />
              <InputField
                label="Address"
                name="address"
                value={editedData?.address || ''}
                onChange={handleChange}
              />
            </div>
            <div className="flex gap-3 mt-4">
              <Button variant="secondary" onClick={() => setShowEdit(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={loading}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
