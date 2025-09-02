import { Controller, FieldPath, FieldValues, Control } from 'react-hook-form';
import { cn } from '../../utils';

export interface FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label?: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  validate?: (value: unknown) => string | boolean;
}

/**
 * Enhanced Form Field Component with React Hook Form integration
 * Provides built-in validation, error handling, and accessibility
 */
export const FormField = <TFieldValues extends FieldValues = FieldValues>({
  name,
  control,
  label,
  placeholder,
  type = 'text',
  required = false,
  disabled = false,
  helpText,
  className,
  validate,
}: FormFieldProps<TFieldValues>) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label
          htmlFor={String(name)}
          className={cn(
            'block text-sm font-medium text-gray-700',
            required && "after:content-['*'] after:ml-0.5 after:text-red-500"
          )}
        >
          {label}
        </label>
      )}

      <Controller
        name={name}
        control={control}
        rules={{
          required: required ? `${label || 'This field'} is required` : false,
          validate: validate,
        }}
        render={({ field, fieldState }) => (
          <>
            <input
              {...field}
              id={String(name)}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(
                'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm',
                'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
                fieldState.error
                  ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
              )}
              aria-invalid={fieldState.error ? 'true' : 'false'}
              aria-describedby={
                fieldState.error
                  ? `${String(name)}-error`
                  : helpText
                    ? `${String(name)}-help`
                    : undefined
              }
            />

            {fieldState.error && (
              <div
                id={`${String(name)}-error`}
                className="text-sm text-red-600"
                role="alert"
              >
                {fieldState.error.message}
              </div>
            )}
          </>
        )}
      />

      {helpText && !control._formState.errors[name] && (
        <div id={`${String(name)}-help`} className="text-sm text-gray-500">
          {helpText}
        </div>
      )}
    </div>
  );
};

export interface FormSelectProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  options: Array<{ value: string | number; label: string; disabled?: boolean }>;
}

/**
 * Enhanced Select Field Component with React Hook Form integration
 */
export const FormSelect = <TFieldValues extends FieldValues = FieldValues>({
  name,
  control,
  label,
  placeholder = 'Select an option...',
  required = false,
  disabled = false,
  helpText,
  className,
  options,
}: FormSelectProps<TFieldValues>) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label
          htmlFor={String(name)}
          className={cn(
            'block text-sm font-medium text-gray-700',
            required && "after:content-['*'] after:ml-0.5 after:text-red-500"
          )}
        >
          {label}
        </label>
      )}

      <Controller
        name={name}
        control={control}
        rules={{
          required: required ? `${label || 'This field'} is required` : false,
        }}
        render={({ field, fieldState }) => (
          <>
            <select
              {...field}
              id={String(name)}
              disabled={disabled}
              className={cn(
                'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
                fieldState.error
                  ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
              )}
              aria-invalid={fieldState.error ? 'true' : 'false'}
              aria-describedby={
                fieldState.error
                  ? `${String(name)}-error`
                  : helpText
                    ? `${String(name)}-help`
                    : undefined
              }
            >
              {placeholder && (
                <option value="" disabled>
                  {placeholder}
                </option>
              )}
              {options.map(option => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </option>
              ))}
            </select>

            {fieldState.error && (
              <div
                id={`${String(name)}-error`}
                className="text-sm text-red-600"
                role="alert"
              >
                {fieldState.error.message}
              </div>
            )}
          </>
        )}
      />

      {helpText && !control._formState.errors[name] && (
        <div id={`${String(name)}-help`} className="text-sm text-gray-500">
          {helpText}
        </div>
      )}
    </div>
  );
};

export interface FormTextareaProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  rows?: number;
  maxLength?: number;
}

/**
 * Enhanced Textarea Field Component with React Hook Form integration
 */
export const FormTextarea = <TFieldValues extends FieldValues = FieldValues>({
  name,
  control,
  label,
  placeholder,
  required = false,
  disabled = false,
  helpText,
  className,
  rows = 3,
  maxLength,
}: FormTextareaProps<TFieldValues>) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label
          htmlFor={String(name)}
          className={cn(
            'block text-sm font-medium text-gray-700',
            required && "after:content-['*'] after:ml-0.5 after:text-red-500"
          )}
        >
          {label}
        </label>
      )}

      <Controller
        name={name}
        control={control}
        rules={{
          required: required ? `${label || 'This field'} is required` : false,
          maxLength: maxLength
            ? {
                value: maxLength,
                message: `Maximum ${maxLength} characters allowed`,
              }
            : undefined,
        }}
        render={({ field, fieldState }) => (
          <>
            <div className="relative">
              <textarea
                {...field}
                id={String(name)}
                placeholder={placeholder}
                disabled={disabled}
                rows={rows}
                maxLength={maxLength}
                className={cn(
                  'block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm',
                  'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                  'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
                  'resize-vertical',
                  fieldState.error
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                )}
                aria-invalid={fieldState.error ? 'true' : 'false'}
                aria-describedby={
                  fieldState.error
                    ? `${String(name)}-error`
                    : helpText
                      ? `${String(name)}-help`
                      : undefined
                }
              />

              {maxLength && (
                <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                  {field.value?.length || 0}/{maxLength}
                </div>
              )}
            </div>

            {fieldState.error && (
              <div
                id={`${String(name)}-error`}
                className="text-sm text-red-600"
                role="alert"
              >
                {fieldState.error.message}
              </div>
            )}
          </>
        )}
      />

      {helpText && !control._formState.errors[name] && (
        <div id={`${String(name)}-help`} className="text-sm text-gray-500">
          {helpText}
        </div>
      )}
    </div>
  );
};

export interface FormCheckboxProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label: string;
  helpText?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Enhanced Checkbox Field Component with React Hook Form integration
 */
export const FormCheckbox = <TFieldValues extends FieldValues = FieldValues>({
  name,
  control,
  label,
  helpText,
  className,
  disabled = false,
}: FormCheckboxProps<TFieldValues>) => {
  return (
    <div className={cn('space-y-2', className)}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                {...field}
                id={String(name)}
                type="checkbox"
                checked={field.value || false}
                disabled={disabled}
                className={cn(
                  'w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded',
                  'focus:ring-blue-500 focus:ring-2',
                  'disabled:bg-gray-50 disabled:cursor-not-allowed'
                )}
              />
            </div>
            <div className="ml-3 text-sm">
              <label
                htmlFor={String(name)}
                className={cn(
                  'font-medium text-gray-700',
                  disabled && 'text-gray-500 cursor-not-allowed'
                )}
              >
                {label}
              </label>
              {helpText && <p className="text-gray-500">{helpText}</p>}
            </div>
          </div>
        )}
      />
    </div>
  );
};
