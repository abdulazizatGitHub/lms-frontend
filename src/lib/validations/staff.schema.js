import * as yup from 'yup';

export const staffRegistrationSchema = yup.object({
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Name is required'),
  fatherName: yup
    .string()
    .min(2, 'Father name must be at least 2 characters')
    .required('Father name is required'),
  gender: yup
    .string()
    .oneOf(['male', 'female'], 'Please select a gender')
    .required('Gender is required'),
  dateOfBirth: yup
    .date()
    .typeError('Invalid date format')
    .max(
      new Date(new Date().setFullYear(new Date().getFullYear() - 18)),
      'Staff must be at least 18 years old'
    )
    .required('Date of birth is required'),
  role: yup
    .string()
    .oneOf(['Admin', 'Receptionist', 'Phlebotomy'], 'Please select a role')
    .required('Role is required'),
  shift: yup.string().required('Shift is required'),
  contactNumber: yup
    .string()
    .matches(/^[0-9+\-\s]{10,15}$/, 'Enter a valid contact number')
    .required('Contact number is required'),
  cnic: yup
    .string()
    .matches(/^\d{13}$/, 'CNIC must be exactly 13 digits')
    .required('CNIC is required'),
  address: yup
    .string()
    .min(5, 'Address must be at least 5 characters')
    .required('Address is required'),
  email: yup.string().email('Enter a valid email address').required('Email is required'),
});
