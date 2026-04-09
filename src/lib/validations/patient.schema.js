import * as yup from 'yup';

export const patientRegistrationSchema = yup.object({
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Name is required'),
  age: yup
    .number()
    .typeError('Age must be a number')
    .min(0, 'Age cannot be negative')
    .max(120, 'Age cannot exceed 120')
    .required('Age is required'),
  gender: yup
    .string()
    .oneOf(['Male', 'Female', 'Other'], 'Please select a gender')
    .required('Gender is required'),
  cnic: yup
    .string()
    .required('CNIC is required')
    .test('len', 'CNIC must be 13 digits', (val) => val?.replace(/-/g, '').length === 13),
  mobileNumber: yup
    .string()
    .matches(/^03\d{9}$/, 'Format: 03xxxxxxxxx (11 digits)')
    .required('Mobile number is required'),
  email: yup.string().email('Enter a valid email address').nullable(),
  address: yup
    .string()
    .min(5, 'Address must be at least 5 characters')
    .required('Address is required'),
  refDoctor: yup.string().nullable(),
  internalRemarks: yup.string().nullable(),
  patientRemarks: yup.string().nullable(),
});
