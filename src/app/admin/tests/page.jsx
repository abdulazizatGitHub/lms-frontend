'use client';
import React, { useState } from 'react';
import { addTest } from '@/lib/api';
import InputField from '@/components/ui/InputField';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/ui/AlertModal';
import PageLoader from '@/components/ui/PageLoader';

const INITIAL_STATE = {
  code: '',
  name: '',
  type: '',
  price: '',
  section: '',
  sampleType: '',
  sampleQuantity: '',
  unit: '',
  normalRange: { male: { from: '', to: '' }, female: { from: '', to: '' } },
};

export default function AddTestPage() {
  const [test, setTest] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleChange = (e) => setTest({ ...test, [e.target.name]: e.target.value });

  const handleRangeChange = (gender, field, value) =>
    setTest({
      ...test,
      normalRange: {
        ...test.normalRange,
        [gender]: { ...test.normalRange[gender], [field]: value },
      },
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await addTest(test);
      if (res.status === 201) {
        showAlert('Test registered successfully!', 'success');
        setTest(INITIAL_STATE);
      } else if (res.status === 400) {
        showAlert('Test already exists.', 'warning');
      }
    } catch {
      showAlert('Error registering test. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageLoader show={loading} />
      {alert.show && (
        <AlertModal
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      )}

      <div className="card max-w-190">
        <form onSubmit={handleSubmit}>
          <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-text-muted mb-5">
            Test Details
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <InputField
              label="Code"
              name="code"
              value={test.code}
              onChange={handleChange}
              placeholder="Enter test code"
              required
            />
            <InputField
              label="Name"
              name="name"
              value={test.name}
              onChange={handleChange}
              placeholder="Enter test name"
              required
            />
            <InputField
              label="Price"
              name="price"
              value={test.price}
              onChange={handleChange}
              placeholder="Enter price"
              required
            />
            <InputField
              label="Type"
              name="type"
              value={test.type}
              onChange={handleChange}
              placeholder="Enter test type"
            />
            <InputField
              label="Section"
              name="section"
              value={test.section}
              onChange={handleChange}
              placeholder="Enter section"
            />
            <InputField
              label="Sample Type"
              name="sampleType"
              value={test.sampleType}
              onChange={handleChange}
              placeholder="Enter sample type"
            />
            <InputField
              label="Sample Quantity"
              name="sampleQuantity"
              value={test.sampleQuantity}
              onChange={handleChange}
              placeholder="Enter sample quantity"
            />
            <InputField
              label="Unit"
              name="unit"
              value={test.unit}
              onChange={handleChange}
              placeholder="Enter unit"
            />
          </div>

          <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-text-muted mb-5">
            Normal Range Values
          </h3>
          {['male', 'female'].map((gender) => (
            <div key={gender} className="mb-4">
              <label className="form-label mb-2">
                {gender.charAt(0).toUpperCase() + gender.slice(1)}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <InputField
                  label="From"
                  name={`${gender}From`}
                  value={test.normalRange[gender].from}
                  onChange={(e) => handleRangeChange(gender, 'from', e.target.value)}
                  placeholder="From"
                />
                <InputField
                  label="To"
                  name={`${gender}To`}
                  value={test.normalRange[gender].to}
                  onChange={(e) => handleRangeChange(gender, 'to', e.target.value)}
                  placeholder="To"
                />
              </div>
            </div>
          ))}

          <div className="flex justify-end mt-4">
            <Button type="submit" disabled={loading}>
              Add Test
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
