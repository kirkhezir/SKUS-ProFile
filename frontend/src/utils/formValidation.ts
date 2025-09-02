import { RegisterOptions } from 'react-hook-form';

/**
 * Common validation patterns for forms
 */
export const validationRules = {
  required: (fieldName: string = 'This field'): RegisterOptions => ({
    required: `${fieldName} is required`,
  }),

  email: (): RegisterOptions => ({
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Please enter a valid email address',
    },
  }),

  phone: (): RegisterOptions => ({
    pattern: {
      value: /^[+]?[1-9][\d]{0,15}$/,
      message: 'Please enter a valid phone number',
    },
  }),

  minLength: (
    min: number,
    fieldName: string = 'This field'
  ): RegisterOptions => ({
    minLength: {
      value: min,
      message: `${fieldName} must be at least ${min} characters`,
    },
  }),

  maxLength: (
    max: number,
    fieldName: string = 'This field'
  ): RegisterOptions => ({
    maxLength: {
      value: max,
      message: `${fieldName} must not exceed ${max} characters`,
    },
  }),

  password: (): RegisterOptions => ({
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters',
    },
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    },
  }),

  confirmPassword: (passwordValue: string): RegisterOptions => ({
    validate: (value: string) =>
      value === passwordValue || 'Passwords do not match',
  }),

  positiveNumber: (): RegisterOptions => ({
    pattern: {
      value: /^[1-9]\d*$/,
      message: 'Must be a positive number',
    },
  }),

  decimal: (decimalPlaces: number = 2): RegisterOptions => ({
    pattern: {
      value: new RegExp(`^\\d+(\\.\\d{1,${decimalPlaces}})?$`),
      message: `Must be a valid number with up to ${decimalPlaces} decimal places`,
    },
  }),

  url: (): RegisterOptions => ({
    pattern: {
      value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
      message: 'Please enter a valid URL',
    },
  }),

  zipCode: (): RegisterOptions => ({
    pattern: {
      value: /^\d{5}(-\d{4})?$/,
      message: 'Please enter a valid ZIP code (12345 or 12345-6789)',
    },
  }),

  alphanumeric: (): RegisterOptions => ({
    pattern: {
      value: /^[a-zA-Z0-9]+$/,
      message: 'Only letters and numbers are allowed',
    },
  }),

  noWhitespace: (): RegisterOptions => ({
    pattern: {
      value: /^\S+$/,
      message: 'Whitespace is not allowed',
    },
  }),
};

/**
 * Real-time validation schemas for common forms
 */
export const memberFormValidation = {
  firstName: {
    required: 'First name is required',
    minLength: {
      value: 2,
      message: 'First name must be at least 2 characters',
    },
    maxLength: {
      value: 50,
      message: 'First name must not exceed 50 characters',
    },
  },
  lastName: {
    required: 'Last name is required',
    minLength: { value: 2, message: 'Last name must be at least 2 characters' },
    maxLength: {
      value: 50,
      message: 'Last name must not exceed 50 characters',
    },
  },
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Please enter a valid email address',
    },
  },
  phone: {
    pattern: {
      value: /^[+]?[1-9][\d]{0,15}$/,
      message: 'Please enter a valid phone number',
    },
  },
  dateOfBirth: {
    required: 'Date of birth is required',
  },
  address: {
    maxLength: {
      value: 200,
      message: 'Address must not exceed 200 characters',
    },
  },
  zipCode: {
    pattern: {
      value: /^\d{5}(-\d{4})?$/,
      message: 'Please enter a valid ZIP code (12345 or 12345-6789)',
    },
  },
};

export const churchFormValidation = {
  name: {
    required: 'Church name is required',
    minLength: {
      value: 3,
      message: 'Church name must be at least 3 characters',
    },
    maxLength: {
      value: 100,
      message: 'Church name must not exceed 100 characters',
    },
  },
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Please enter a valid email address',
    },
  },
  phone: {
    pattern: {
      value: /^[+]?[1-9][\d]{0,15}$/,
      message: 'Please enter a valid phone number',
    },
  },
  website: {
    pattern: {
      value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
      message: 'Please enter a valid URL',
    },
  },
  address: {
    required: 'Address is required',
    maxLength: {
      value: 200,
      message: 'Address must not exceed 200 characters',
    },
  },
  description: {
    maxLength: {
      value: 500,
      message: 'Description must not exceed 500 characters',
    },
  },
};

export const eventFormValidation = {
  title: {
    required: 'Event title is required',
    minLength: {
      value: 3,
      message: 'Event title must be at least 3 characters',
    },
    maxLength: {
      value: 100,
      message: 'Event title must not exceed 100 characters',
    },
  },
  description: {
    maxLength: {
      value: 1000,
      message: 'Description must not exceed 1000 characters',
    },
  },
  startDate: {
    required: 'Start date is required',
  },
  endDate: {
    required: 'End date is required',
  },
  location: {
    maxLength: {
      value: 200,
      message: 'Location must not exceed 200 characters',
    },
  },
  maxAttendees: {
    pattern: {
      value: /^[1-9]\d*$/,
      message: 'Must be a positive number',
    },
  },
};

export const userFormValidation = {
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Please enter a valid email address',
    },
  },
  password: {
    required: 'Password is required',
    minLength: { value: 8, message: 'Password must be at least 8 characters' },
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    },
  },
  confirmPassword: (passwordValue: string) => ({
    required: 'Confirm password is required',
    validate: (value: string) =>
      value === passwordValue || 'Passwords do not match',
  }),
  firstName: {
    required: 'First name is required',
    minLength: {
      value: 2,
      message: 'First name must be at least 2 characters',
    },
    maxLength: {
      value: 50,
      message: 'First name must not exceed 50 characters',
    },
  },
  lastName: {
    required: 'Last name is required',
    minLength: { value: 2, message: 'Last name must be at least 2 characters' },
    maxLength: {
      value: 50,
      message: 'Last name must not exceed 50 characters',
    },
  },
};

/**
 * Custom validation functions
 */
export const customValidations = {
  /**
   * Validate that end date is after start date
   */
  endDateAfterStart: (startDate: string) => (endDate: string) => {
    if (!startDate || !endDate) return true;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return end >= start || 'End date must be after start date';
  },

  /**
   * Validate that date is not in the past
   */
  futureDate: (date: string) => {
    if (!date) return true;
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today || 'Date cannot be in the past';
  },

  /**
   * Validate age range
   */
  ageRange: (min: number, max: number) => (birthDate: string) => {
    if (!birthDate) return true;
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    const actualAge =
      monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())
        ? age - 1
        : age;

    if (actualAge < min) return `Age must be at least ${min} years`;
    if (actualAge > max) return `Age must not exceed ${max} years`;
    return true;
  },

  /**
   * Validate file size
   */
  fileSize: (maxSizeMB: number) => (files: FileList | null) => {
    if (!files || files.length === 0) return true;
    const file = files[0];
    const maxBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxBytes || `File size must not exceed ${maxSizeMB}MB`;
  },

  /**
   * Validate file type
   */
  fileType: (allowedTypes: string[]) => (files: FileList | null) => {
    if (!files || files.length === 0) return true;
    const file = files[0];
    const fileType = file.type.toLowerCase();
    return (
      allowedTypes.some(type => fileType.includes(type.toLowerCase())) ||
      `File type must be one of: ${allowedTypes.join(', ')}`
    );
  },
};
