'use client';
import React, { useState } from 'react';
import { HiOutlineCamera } from 'react-icons/hi2';
import { IoClose } from 'react-icons/io5';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { staffRegistrationSchema } from '@/lib/validations/staff.schema';
import { staffRegistration } from '@/lib/api';
import InputField from '@/components/ui/InputField';
import SelectField from '@/components/ui/SelectField';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/PageLoader';
import AlertModal from '@/components/ui/AlertModal';

const ROLE_OPTIONS = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Receptionist', label: 'Receptionist' },
  { value: 'Phlebotomy', label: 'Phlebotomy' },
];

export default function StaffRegistrationPage() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [registeredCreds, setRegisteredCreds] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(staffRegistrationSchema),
  });

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3500);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    // eslint-disable-next-line no-undef
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data) => {
    // eslint-disable-next-line no-undef
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => formData.append(k, v));
    if (imageFile) formData.append('image', imageFile);

    try {
      const response = await staffRegistration(formData);
      if (response.data.empId && response.data.temporaryPassword) {
        setRegisteredCreds({
          empId: response.data.empId,
          password: response.data.temporaryPassword,
        });
      } else {
        showAlert(response.data.message || 'Staff registered successfully!', 'success');
      }
      reset();
      setImageFile(null);
      setImagePreview(null);
    } catch {
      showAlert('Registration failed. Please try again.', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <PageLoader show={isSubmitting} />
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}

      <div className="grid grid-cols-[1fr_280px] gap-6 items-start">
        {/* Form Card */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Personal Details */}
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
              Personal Details
            </h3>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
              <InputField
                label="Name"
                name="name"
                placeholder="Enter Name"
                required
                error={errors.name?.message}
                registration={register('name')}
              />
              <InputField
                label="Father Name"
                name="fatherName"
                placeholder="Enter Father Name"
                required
                error={errors.fatherName?.message}
                registration={register('fatherName')}
              />
              <div className="flex flex-col gap-1">
                <label className="form-label">
                  Gender <span className="text-danger">*</span>
                </label>
                <div className="flex gap-4 mt-1">
                  {['male', 'female'].map((g) => (
                    <label key={g} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="radio"
                        value={g}
                        {...register('gender')}
                        className="accent-primary"
                      />
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </label>
                  ))}
                </div>
                {errors.gender && (
                  <p className="text-xs text-danger">{errors.gender.message}</p>
                )}
              </div>
              <InputField
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                required
                error={errors.dateOfBirth?.message}
                registration={register('dateOfBirth')}
              />
              <SelectField
                label="Role"
                name="role"
                options={ROLE_OPTIONS}
                placeholder="Select Role"
                required
                error={errors.role?.message}
                registration={register('role')}
              />
              <InputField
                label="Shift"
                name="shift"
                placeholder="e.g. Morning"
                required
                error={errors.shift?.message}
                registration={register('shift')}
              />
            </div>

            {/* Contact Details */}
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-5">
              Contact Details
            </h3>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
              <InputField
                label="Contact #"
                name="contactNumber"
                placeholder="Enter Contact Number"
                required
                error={errors.contactNumber?.message}
                registration={register('contactNumber')}
              />
              <InputField
                label="CNIC"
                name="cnic"
                placeholder="13-digit CNIC"
                required
                error={errors.cnic?.message}
                registration={register('cnic')}
              />
              <InputField
                label="Address"
                name="address"
                placeholder="Enter Address"
                required
                error={errors.address?.message}
                registration={register('address')}
              />
              <InputField
                label="Email"
                name="email"
                type="email"
                placeholder="Enter Email"
                required
                error={errors.email?.message}
                registration={register('email')}
              />
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="secondary">
                Add Documents
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Registering…' : 'Register Staff'}
              </Button>
            </div>
          </form>
        </div>

        {/* Image Panel */}
        <div className="card flex flex-col items-center text-center gap-4">
          <div>
            <h4 className="text-sm font-bold m-0">Staff Image</h4>
            <p className="page-subtitle mt-1">Upload staff photo</p>
          </div>
          <label
            htmlFor="imageUpload"
            className="w-40 h-40 rounded-2xl border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden relative"
          >
            {imagePreview ? (
              <>
                <img src={imagePreview} alt="Staff" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setImageFile(null);
                    setImagePreview(null);
                  }}
                  className="absolute top-1.5 right-1.5 bg-black/50 rounded-full border-none w-6 h-6 flex items-center justify-center cursor-pointer"
                >
                  <IoClose size={14} color="white" />
                </button>
              </>
            ) : (
              <HiOutlineCamera size={40} color="var(--color-primary)" />
            )}
          </label>
          <input
            id="imageUpload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Credentials Modal */}
      {registeredCreds && (
        <div className="loader-overlay flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl text-center shadow-2xl max-w-105">
            <div className="w-14 h-14 bg-emerald-50 rounded-[14px] flex items-center justify-center mx-auto mb-4">
              <i className="fa fa-check text-primary text-2xl" />
            </div>
            <h2 className="text-primary mb-3 text-xl font-bold">
              Registration Successful!
            </h2>
            <p className="text-text-muted mb-4 text-sm">
              Please copy these credentials and provide them to the employee.
            </p>
            <div className="bg-slate-50 p-4 rounded-lg mb-6 select-all text-left border border-slate-200">
              <p className="m-0 mb-2 text-sm">
                <strong>Employee ID:</strong> {registeredCreds.empId}
              </p>
              <p className="m-0 text-sm">
                <strong>Temporary Password:</strong>{' '}
                <span className="font-mono text-lg text-red-500 font-bold">
                  {registeredCreds.password}
                </span>
              </p>
            </div>
            <Button onClick={() => setRegisteredCreds(null)} className="w-full justify-center">
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
