'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getStaffDetails, deleteStaffData, updateStaffData, resetStaffPassword } from '@/lib/api';
import Button from '@/components/ui/Button';
import InputField from '@/components/ui/InputField';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';

export default function StaffDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [staff, setStaff] = useState(null);
  const [editedData, setEditedData] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [resetCreds, setResetCreds] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    const fetch = async () => {
      try {
        // Fetch all staff and find by ID
        const res = await getStaffDetails(1, 100);
        const found = res.staffDetails.find((s) => s._id === id);
        setStaff(found);
        setEditedData(found);
      } catch {
        console.error('Failed to load staff');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleDelete = async () => {
    if (typeof window === 'undefined') return;
    if (!window.confirm('Are you sure you want to delete this staff member?')) return;
    setLoading(true);
    try {
      await deleteStaffData(id);
      router.push('/admin/staff');
    } catch {
      showAlert('Failed to delete staff.', 'error');
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateStaffData(editedData);
      setStaff(editedData);
      setShowEdit(false);
      showAlert('Staff details updated successfully!', 'success');
    } catch {
      showAlert('Failed to update staff.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (typeof window === 'undefined') return;
    if (
      !window.confirm(
        "Are you sure you want to reset this staff member's password? A new temporary password will be generated."
      )
    )
      return;
    setLoading(true);
    try {
      const res = await resetStaffPassword(id);
      if (res.data.temporaryPassword) {
        setResetCreds({ empId: staff.empId, password: res.data.temporaryPassword });
        showAlert('Password reset successfully!', 'success');
      }
    } catch {
      showAlert('Failed to reset password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setEditedData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (loading) return <PageLoader show />;
  if (!staff)
    return (
      <div className="card text-center py-12 text-text-muted">
        Staff member not found.
      </div>
    );

  const detailField = (label, value) => (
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

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="bg-none border-none cursor-pointer text-text-muted text-sm mb-2 flex items-center gap-2 hover:text-primary transition-colors"
          >
            ← Back
          </button>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleReset}
            className="bg-sky-50 text-sky-700 border-sky-200"
          >
            Reset Password
          </Button>
          <Button variant="secondary" onClick={() => setShowEdit(true)}>
            Edit
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-6 items-start">
        <div className="card">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
            Personal Details
          </h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-5 mb-8">
            {detailField('Name', staff.name)}
            {detailField('Father Name', staff.fatherName)}
            {detailField('Gender', staff.gender)}
            {detailField('CNIC', staff.cnic)}
            {detailField('Role', staff.role)}
            {detailField('Shift', staff.shift)}
          </div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
            Contact Details
          </h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-5">
            {detailField('Contact #', staff.contactNumber)}
            {detailField('Email', staff.email)}
            {detailField('Address', staff.address)}
          </div>
        </div>

        {/* Staff Image */}
        {staff.image?.url && (
          <div className="card flex flex-col items-center gap-3 min-w-45">
            <img
              src={staff.image.url}
              alt={staff.name}
              className="w-35 h-35 rounded-xl object-cover"
            />
            <p className="text-sm font-semibold m-0">{staff.name}</p>
            <p className="text-xs text-text-muted m-0">{staff.role}</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="loader-overlay flex items-center justify-center">
          <div className="card max-w-140 w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="m-0 text-lg font-bold">Edit Staff Details</h2>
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
                label="Father Name"
                name="fatherName"
                value={editedData?.fatherName || ''}
                onChange={handleChange}
              />
              <InputField
                label="Contact #"
                name="contactNumber"
                value={editedData?.contactNumber || ''}
                onChange={handleChange}
              />
              <InputField
                label="CNIC"
                name="cnic"
                value={editedData?.cnic || ''}
                onChange={handleChange}
              />
              <InputField
                label="Shift"
                name="shift"
                value={editedData?.shift || ''}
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
      {/* New Credentials Modal */}
      {resetCreds && (
        <div className="loader-overlay flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl text-center shadow-2xl max-w-105 w-full mx-4">
            <div className="w-14 h-14 bg-red-50 rounded-[14px] flex items-center justify-center mx-auto mb-4">
              <i className="fa fa-key text-red-500 text-2xl" />
            </div>
            <h2 className="text-slate-900 mb-3 text-xl font-bold">Password Reset Successful</h2>
            <p className="text-text-muted mb-4 text-sm">
              A new temporary password has been generated. Provide this to the staff member
              immediately.
            </p>
            <div className="bg-slate-50 p-4 rounded-lg mb-6 select-all text-left border border-slate-200">
              <p className="m-0 mb-2 text-sm">
                <strong>Employee ID:</strong> {resetCreds.empId}
              </p>
              <p className="m-0 text-sm">
                <strong>Temporary Password:</strong>{' '}
                <span className="font-mono text-lg text-red-500 font-bold">
                  {resetCreds.password}
                </span>
              </p>
            </div>
            <Button onClick={() => setResetCreds(null)} className="w-full justify-center">
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
