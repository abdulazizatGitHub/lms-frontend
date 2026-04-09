import * as yup from 'yup';

export const loginSchema = yup.object({
  username: yup.string().required('Email or Employee ID is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});
